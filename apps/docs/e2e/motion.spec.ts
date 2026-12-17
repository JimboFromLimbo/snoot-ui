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

/** Wait until no CSS transition is running (looping animations never end) on the page. */
const settled = (page: Page) =>
  expect
    .poll(() =>
      page.evaluate(
        () => document.getAnimations().filter((a) => a instanceof CSSTransition).length,
      ),
    )
    .toBe(0);

/**
 * Play animations at a tenth of their speed (DevTools' animation speed control). Computed
 * durations are unchanged; it only stops a slow frame (CI, emulated amd64) from letting a
 * transition finish before the test samples it midway.
 */
async function slowMotion(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Animation.enable");
  await cdp.send("Animation.setPlaybackRate", { playbackRate: 0.1 });
}

/** Opacity a couple of frames into a transition: started (not instant), not yet done. */
async function midway(page: Page, target: Locator, pseudo?: string) {
  await frames(page, 2);
  return Number(await style(target, "opacity", pseudo));
}

test.describe("with motion", () => {
  test.use({ reducedMotion: "no-preference" });

  test("popover enters slow-out and exits fast-in", async ({ page }) => {
    await open(page, "popover");
    await slowMotion(page);
    const pop = page.locator("#pop");
    expect(first(await style(pop, "transition-duration"))).toBe("0.12s");
    expect(first(await style(pop, "transition-timing-function"))).toBe(EASE_IN);
    await page.getByRole("button", { name: "Popover" }).click();
    expect(first(await style(pop, "transition-duration"))).toBe("0.2s");
    expect(first(await style(pop, "transition-timing-function"))).toBe(EASE_OUT);
    const o = await midway(page, pop);
    expect(o).toBeGreaterThan(0);
    expect(o).toBeLessThan(1);
    await expect.poll(() => style(pop, "opacity")).toBe("1");
  });

  test("dialog enters on the slow duration", async ({ page }) => {
    await open(page, "dialog");
    await slowMotion(page);
    await page.getByRole("button", { name: "Open dialog" }).click();
    const dialog = page.getByRole("dialog");
    expect(first(await style(dialog, "transition-duration"))).toBe("0.32s");
    expect(await midway(page, dialog)).toBeLessThan(1);
    await expect.poll(() => style(dialog, "opacity")).toBe("1");
    await page.keyboard.press("Escape");
    expect(first(await style(dialog, "transition-duration"))).toBe("0.12s");
  });

  test("accordion height animates, symmetric both ways like Radix", async ({ page }) => {
    await open(page, "accordion");
    await slowMotion(page);
    const second = page.locator("details.sn-accordion").nth(1);
    const height = async () => (await second.boundingBox())!.height;
    const closed = await height();
    await page.getByText("Can I split a transaction?", { exact: true }).click();
    await frames(page, 4);
    const opening = await height();
    expect(opening).toBeGreaterThan(closed);
    await settled(page);
    const opened = await height();
    expect(opened).toBeGreaterThan(opening);
    const pseudo = "::details-content";
    const openDur = await style(second, "transition-duration", pseudo);
    await page.getByText("Can I split a transaction?", { exact: true }).click();
    await frames(page, 4);
    const closing = await height();
    expect(closing).toBeLessThan(opened);
    expect(closing).toBeGreaterThan(closed);
    // Height (first entry) takes the same time both ways; only the fade differs.
    expect(first(await style(second, "transition-duration", pseudo))).toBe(first(openDur));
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
