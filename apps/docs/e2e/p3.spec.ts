import { expect, test } from "@playwright/test";
import { example, open, style } from "./helpers";

/** P3: the bigger components, in a real browser. */

test("steps before the current one show as done", async ({ page }) => {
  await open(page, "steps");
  const items = example(page, "horizontal").locator("li");
  await expect(items.nth(2)).toHaveAttribute("aria-current", "step");
  expect(await style(items.nth(0), "content", "::before")).toContain("✓");
  expect(await style(items.nth(1), "content", "::before")).toContain("✓");
  expect(await style(items.nth(3), "content", "::before")).not.toContain("✓");
});

test("rating: arrows choose a star and the value is a native radio", async ({ page }) => {
  await open(page, "rating");
  const four = page.getByRole("radio", { name: "4 stars" });
  await expect(four).toBeChecked();
  const filled = await style(page.getByRole("radio", { name: "1 star" }), "background-color");
  expect(await style(page.getByRole("radio", { name: "5 stars" }), "background-color")).not.toBe(
    filled,
  );
  await four.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "5 stars" })).toBeChecked();
  await expect(page.getByRole("img", { name: "4.5 out of 5" })).toBeVisible();
});

test("rating: hover previews the score under the pointer", async ({ page }) => {
  await open(page, "rating");
  const one = page.getByRole("radio", { name: "1 star" });
  const three = page.getByRole("radio", { name: "3 stars" });
  const filled = await style(one, "background-color");
  await page.getByRole("radio", { name: "2 stars" }).hover();
  await expect.poll(() => style(three, "background-color")).not.toBe(filled);
  await expect.poll(() => style(one, "background-color")).toBe(filled);
});

test("one-time code: one input, digits stay in their boxes", async ({ page }) => {
  await open(page, "otp");
  const input = page.getByRole("textbox", { name: "Verification code" });
  await input.fill("");
  await input.pressSequentially("1234567");
  await expect(input).toHaveValue("123456"); // maxlength
  expect(await input.evaluate((el) => el.scrollLeft)).toBe(0);
  await expect(input).toHaveAttribute("autocomplete", "one-time-code");
});

test("date inputs post ISO values", async ({ page }) => {
  await open(page, "date-input");
  await expect(page.getByLabel("Payment date")).toHaveValue("2026-12-24");
  await expect(page.getByLabel("Statement month")).toHaveValue("2026-12");
});

test("carousel: the native next button scrolls one slide", async ({ page }) => {
  await open(page, "carousel");
  const carousel = page.getByRole("region", { name: "Offers" });
  const box = (await carousel.boundingBox())!;
  // ::scroll-button has no DOM node; click where it is drawn, inside the end edge.
  await page.mouse.click(box.x + box.width - 32, box.y + box.height / 2);
  await expect
    .poll(() => carousel.evaluate((el) => Math.round(el.scrollLeft / el.clientWidth)))
    .toBe(1);
  const width = await carousel.evaluate((el) => el.clientWidth);
  await expect
    .poll(() => carousel.evaluate((el) => el.scrollLeft % el.clientWidth))
    .toBeLessThan(
      width * 0.05 + 16, // snapped to a slide edge, give or take the gap
    );
});

test("scroll area: focusable and scrolls with the keyboard", async ({ page }) => {
  await open(page, "scroll-area");
  const area = page.getByRole("region", { name: "Recent activity" });
  await area.focus();
  await expect(area).toBeFocused();
  await page.keyboard.press("PageDown");
  await expect.poll(() => area.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
});

test.describe("sidebar", () => {
  test("sections collapse natively and the current page is marked", async ({ page }) => {
    await open(page, "sidebar");
    const nav = page.getByRole("navigation", { name: "Main" });
    await expect(nav.getByRole("link", { name: "Overview" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(nav.getByRole("link", { name: "Groceries" })).toBeVisible();
    await nav.getByText("Budgets").click();
    await expect(nav.getByRole("link", { name: "Groceries" })).toBeHidden();
  });

  test("stacks above the content on narrow screens", async ({ page }) => {
    await page.setViewportSize({ width: 600, height: 900 });
    await open(page, "sidebar");
    const nav = (await page.getByRole("navigation", { name: "Main" }).boundingBox())!;
    const main = (await example(page, "basic").getByRole("main").boundingBox())!;
    expect(main.y).toBeGreaterThanOrEqual(nav.y + nav.height - 1);
  });
});
