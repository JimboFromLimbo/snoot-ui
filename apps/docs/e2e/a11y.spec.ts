import { type Locator, type Page, expect, test } from "@playwright/test";
import { example, open } from "./helpers";

/**
 * Windows High Contrast (forced colours) throws away backgrounds and box-shadows. Every state
 * drawn only with them must still be visible. getComputedStyle does not report forced colours,
 * so these tests read real pixels from a screenshot.
 */

/** The rendered colour at a point inside `target`, as fractions of its box. */
async function pixel(page: Page, target: Locator, fx: number, fy: number): Promise<string> {
  await target.scrollIntoViewIfNeeded();
  const box = (await target.boundingBox())!;
  const shot = (await page.screenshot()).toString("base64");
  return page.evaluate(
    async ([png, x, y]) => {
      const img = new Image();
      img.src = `data:image/png;base64,${png}`;
      await img.decode();
      const canvas = new OffscreenCanvas(img.width, img.height);
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      return ctx.getImageData(Math.round(x), Math.round(y), 1, 1).data.slice(0, 3).join(",");
    },
    [shot, box.x + box.width * fx, box.y + box.height * fy] as const,
  );
}

test.describe("forced colours", () => {
  test.beforeEach(({ page }) => page.emulateMedia({ forcedColors: "active" }));

  test("a checked radio still shows its fill", async ({ page }) => {
    await open(page, "checkbox-radio");
    const on = page.getByRole("radio", { checked: true }).first();
    const off = page.getByRole("radio", { checked: false }).first();
    // Between the border and the dot.
    expect(await pixel(page, on, 0.5, 0.2)).not.toBe(await pixel(page, off, 0.5, 0.2));
  });

  test("the selected segment differs from the rest", async ({ page }) => {
    await open(page, "segmented");
    const group = page.locator(".sn-segmented").first();
    const selected = group.locator("label:has(:checked)");
    const other = group.locator("label:not(:has(:checked))").first();
    expect(await pixel(page, selected, 0.5, 0.1)).not.toBe(await pixel(page, other, 0.5, 0.1));
  });

  test("the active tab keeps a visible indicator", async ({ page }) => {
    await open(page, "tabs");
    const tabs = example(page, "basic");
    const on = tabs.getByRole("tab", { selected: true });
    const off = tabs.getByRole("tab", { selected: false }).first();
    expect(await pixel(page, on, 0.5, 0.97)).not.toBe(await pixel(page, off, 0.5, 0.97));
  });

  test("the switch track changes when on", async ({ page }) => {
    await open(page, "switch");
    const on = page.getByRole("switch", { checked: true }).first();
    const off = page.getByRole("switch", { checked: false }).first();
    // Sample the track on the side the thumb is not on.
    expect(await pixel(page, on, 0.2, 0.5)).not.toBe(await pixel(page, off, 0.8, 0.5));
  });
});
