import { expect, test, type Locator, type Page } from "@playwright/test";
import { example, frames, open, style } from "./helpers";

/**
 * The motion contract, checked in a real browser: entries decelerate at base/slow, exits
 * accelerate at fast, presses scale by --sn-press-scale, and reduced motion removes it all.
 * Durations come from the tokens: fast 120ms, base 200ms, slow 320ms.
 */
const EASE_OUT = "cubic-bezier(0.2, 0.8, 0.2, 1)";
const EASE_IN = "cubic-bezier(0.4, 0, 1, 1)";
const EASE_IN_OUT = "cubic-bezier(0.65, 0, 0.35, 1)";

/** First entry of a computed transition list; commas inside cubic-bezier() do not split. */
const first = (list: string) => list.split(/,(?![^(]*\))/)[0]!.trim();

/**
 * Click `trigger` and, in the same task, seek the `prop` transitions the click starts on
 * `target` (or on its `pseudo` element) to their midpoint, then sample. No clock is involved,
 * so a slow frame cannot let a transition finish before the sample. Returns how many
 * transitions started (0 means the change was instant), the opacity of the element (or pseudo)
 * and the element's height there; the transitions then play on.
 */
async function midway(trigger: Locator, target: Locator, prop: string, pseudo?: string) {
  const button = await trigger.elementHandle();
  return target.evaluate(
    (el, [btn, p, ps]) => {
      (btn as HTMLElement).click();
      const started = el
        .getAnimations({ subtree: true })
        .filter(
          (a): a is CSSTransition =>
            a instanceof CSSTransition &&
            a.transitionProperty === p &&
            (a.effect as KeyframeEffect).target === el &&
            ((a.effect as KeyframeEffect).pseudoElement ?? undefined) === (ps ?? undefined),
        );
      for (const a of started) {
        a.pause();
        a.currentTime = Number(a.effect!.getComputedTiming().duration) / 2;
      }
      const opacity = Number(getComputedStyle(el, ps ?? null).opacity);
      const height = el.getBoundingClientRect().height;
      for (const a of started) a.play();
      return { started: started.length, opacity, height };
    },
    [button, prop, pseudo] as const,
  );
}

/**
 * Every CSS transition of `prop` the page starts from now on, as DevTools reports it (which, unlike
 * Web Animations, includes ::details-content). Read it, then splice(0) to start a new batch.
 */
async function transitionsOf(page: Page, prop: string) {
  const seen: Array<{ duration: number; easing: string }> = [];
  const cdp = await page.context().newCDPSession(page);
  cdp.on("Animation.animationStarted", ({ animation: a }) => {
    if (a.type === "CSSTransition" && a.name === prop && a.source)
      seen.push({ duration: a.source.duration, easing: a.source.easing });
  });
  await cdp.send("Animation.enable");
  return seen;
}

test.describe("with motion", () => {
  test.use({ reducedMotion: "no-preference" });

  test("popover enters slow-out and exits fast-in", async ({ page }) => {
    await open(page, "popover");
    const pop = page.locator("#pop");
    expect(first(await style(pop, "transition-duration"))).toBe("0.12s");
    expect(first(await style(pop, "transition-timing-function"))).toBe(EASE_IN);
    const mid = await midway(page.getByRole("button", { name: "Popover" }), pop, "opacity");
    expect(mid.started).toBe(1);
    expect(mid.opacity).toBeGreaterThan(0);
    expect(mid.opacity).toBeLessThan(1);
    expect(first(await style(pop, "transition-duration"))).toBe("0.2s");
    expect(first(await style(pop, "transition-timing-function"))).toBe(EASE_OUT);
    await expect.poll(() => style(pop, "opacity")).toBe("1");
  });

  test("dialog enters on the slow duration", async ({ page }) => {
    await open(page, "dialog");
    const dialog = page.locator("dialog#confirm");
    const mid = await midway(page.getByRole("button", { name: "Open dialog" }), dialog, "opacity");
    expect(mid.started).toBe(1);
    expect(mid.opacity).toBeGreaterThan(0);
    expect(mid.opacity).toBeLessThan(1);
    expect(first(await style(dialog, "transition-duration"))).toBe("0.32s");
    await expect.poll(() => style(dialog, "opacity")).toBe("1");
    await page.keyboard.press("Escape");
    expect(first(await style(dialog, "transition-duration"))).toBe("0.12s");
  });

  test("accordion height animates, symmetric both ways like Radix", async ({ page }) => {
    await open(page, "accordion");
    const heights = await transitionsOf(page, "height");
    const second = page.locator("details.sn-accordion").nth(1);
    const summary = second.locator("summary");
    const height = async () => (await second.boundingBox())!.height;
    const closed = await height();
    // Web Animations cannot see ::details-content transitions, so they are read through CDP:
    // whether one started and on what timing, with no sampling against the clock.
    await summary.click();
    await expect.poll(() => heights.length).toBeGreaterThan(0);
    await expect.poll(height).toBeGreaterThan(closed);
    const opening = heights.splice(0);
    await summary.click();
    await expect.poll(() => heights.length).toBeGreaterThan(0);
    await expect.poll(height).toBe(closed);
    const closing = heights.splice(0);
    // Height takes the same time and curve both ways (320ms in-out); only the fade differs.
    for (const t of [...opening, ...closing]) {
      expect(t.duration).toBe(320);
      expect(t.easing).toBe(EASE_IN_OUT);
    }
    const pseudo = "::details-content";
    expect(first(await style(second, "transition-timing-function", pseudo))).toBe(EASE_IN_OUT);
  });

  test("switching an exclusive accordion never dips the stack's height", async ({ page }) => {
    await open(page, "accordion");
    const stack = example(page, "exclusive");
    const start = (await stack.boundingBox())!.height;
    await page.getByText("Can I split a transaction?", { exact: true }).click();
    // One height per frame for 24 frames, sampled inside the page.
    const samples = await page.evaluate(
      () =>
        new Promise<number[]>((done) => {
          const el = document.querySelector('[data-example="exclusive"] .docs-preview')!;
          const out: number[] = [];
          const tick = () => {
            out.push(el.getBoundingClientRect().height);
            if (out.length < 24) requestAnimationFrame(tick);
            else done(out);
          };
          requestAnimationFrame(tick);
        }),
    );
    const end = samples.at(-1)!;
    // The stack moves from one height to the other without overshooting either end.
    const lo = Math.min(start, end) - 2;
    const hi = Math.max(start, end) + 2;
    for (const h of samples) {
      expect(h).toBeGreaterThanOrEqual(lo);
      expect(h).toBeLessThanOrEqual(hi);
    }
  });

  test("an alert added to the page slides in", async ({ page }) => {
    await open(page, "alert");
    const opacity = await page.evaluate(async () => {
      const el = Object.assign(document.createElement("div"), {
        className: "sn-alert",
        textContent: "New",
      });
      document.querySelector("main")!.prepend(el);
      await new Promise(requestAnimationFrame);
      return Number(getComputedStyle(el).opacity);
    });
    expect(opacity).toBeLessThan(1);
  });

  test("a pressed checkbox scales by --sn-press-scale", async ({ page }) => {
    await open(page, "checkbox-radio");
    const box = page.getByRole("checkbox", { name: "Large purchases" });
    await box.scrollIntoViewIfNeeded();
    const b = (await box.boundingBox())!;
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.mouse.down();
    await expect.poll(() => style(box, "transform")).toBe("matrix(0.94, 0, 0, 0.94, 0, 0)");
    await page.mouse.up();
    await expect.poll(() => style(box, "transform")).toBe("none");
  });

  test("hovering a grouped avatar lifts it by --sn-shift-s", async ({ page }) => {
    await open(page, "avatar");
    const avatar = page.locator(".sn-avatar-group .sn-avatar").first();
    await avatar.hover();
    await expect.poll(() => style(avatar, "transform")).toBe("matrix(1, 0, 0, 1, 0, -4)");
  });
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("every duration token is zero, so overlays appear at once", async ({ page }) => {
    await page.goto("/");
    const root = page.locator(":root");
    const durations = await Promise.all(
      ["fast", "base", "slow"].map((t) => style(root, `--sn-dur-${t}`)),
    );
    for (const d of durations) expect(d).toMatch(/^0m?s$/);
    await open(page, "popover");
    await page.getByRole("button", { name: "Popover" }).click();
    await frames(page, 1);
    expect(await style(page.locator("#pop"), "opacity")).toBe("1");
  });

  test("spinners slow down instead of stopping", async ({ page }) => {
    await open(page, "spinner");
    const spinner = example(page, "sizes").locator(".sn-spinner").first();
    expect(await style(spinner, "animation-duration")).toBe("3s");
  });
});
