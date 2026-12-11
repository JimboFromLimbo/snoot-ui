import { expect, test, type Locator, type Page } from "@playwright/test";
import { card, frames, style } from "./helpers";

/**
 * The motion contract, checked in a real browser: entries decelerate at base/slow, exits
 * accelerate at fast, presses scale by --sn-press-scale, and reduced motion removes it all.
 * Durations come from the tokens: fast 120ms, base 200ms, slow 320ms.
 */
const EASE_OUT = "cubic-bezier(0.2, 0.8, 0.2, 1)";
const EASE_IN = "cubic-bezier(0.4, 0, 1, 1)";

/** First entry of a computed transition list; commas inside cubic-bezier() do not split. */
const first = (list: string) => list.split(/,(?![^(]*\))/)[0]!.trim();

/** Opacity a couple of frames into a transition: started (not instant), not yet done. */
async function midway(page: Page, target: Locator, pseudo?: string) {
  await frames(page, 2);
  return Number(await style(target, "opacity", pseudo));
}

test.describe("with motion", () => {
  test.use({ reducedMotion: "no-preference" });

  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("popover enters slow-out and exits fast-in", async ({ page }) => {
    const pop = page.locator("#menu");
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
    await page.getByRole("button", { name: "Open dialog" }).click();
    const dialog = page.getByRole("dialog");
    expect(first(await style(dialog, "transition-duration"))).toBe("0.32s");
    expect(await midway(page, dialog)).toBeLessThan(1);
    await expect.poll(() => style(dialog, "opacity")).toBe("1");
    await page.keyboard.press("Escape");
    expect(first(await style(dialog, "transition-duration"))).toBe("0.12s");
  });

  test("accordion content fades in on open and out on close", async ({ page }) => {
    const second = page.locator("details.sn-accordion").nth(1);
    await page.getByText("Can I split a transaction?").click();
    expect(await midway(page, second, "::details-content")).toBeLessThan(1);
    await expect.poll(() => style(second, "opacity", "::details-content")).toBe("1");
    expect(first(await style(second, "transition-timing-function", "::details-content"))).toBe(
      EASE_OUT,
    );
    await page.getByText("Can I split a transaction?").click();
    expect(first(await style(second, "transition-timing-function", "::details-content"))).toBe(
      EASE_IN,
    );
  });

  test("an alert added to the page slides in", async ({ page }) => {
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
    await page.getByRole("button", { name: "Popover" }).click();
    await frames(page, 1);
    expect(await style(page.locator("#menu"), "opacity")).toBe("1");
  });

  test("spinners slow down instead of stopping", async ({ page }) => {
    await page.goto("/");
    const spinner = card(page, "Text & status").locator(".sn-spinner").first();
    expect(await style(spinner, "animation-duration")).toBe("3s");
  });
});
