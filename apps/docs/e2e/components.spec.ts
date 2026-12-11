import { expect, test } from "@playwright/test";
import { example, open, style } from "./helpers";

/** What each component does in a real browser, beyond how it looks. */

test("checkbox toggles from its label and shows indeterminate", async ({ page }) => {
  await open(page, "checkbox-radio");
  const box = page.getByRole("checkbox", { name: "Large purchases" });
  await expect(box).toBeChecked();
  await page.getByText("Large purchases", { exact: true }).click();
  await expect(box).not.toBeChecked();
  const mixed = page.getByRole("checkbox", { name: "Some categories" });
  expect(await mixed.evaluate((el: HTMLInputElement) => el.indeterminate)).toBe(true);
  await expect(page.getByRole("checkbox", { name: "Weekly digest" })).toBeDisabled();
});

test("radios in a group are exclusive and arrow keys move the choice", async ({ page }) => {
  await open(page, "checkbox-radio");
  const monthly = page.getByRole("radio", { name: "Monthly" });
  const yearly = page.getByRole("radio", { name: "Yearly" });
  await monthly.focus();
  await page.keyboard.press("ArrowDown");
  await expect(yearly).toBeChecked();
  await expect(monthly).not.toBeChecked();
});

test("slider keeps --value in step with its value", async ({ page }) => {
  await open(page, "slider");
  const slider = example(page, "basic").getByRole("slider");
  await expect(slider).toHaveAttribute("style", /--value: ?40/);
  await slider.focus();
  for (let i = 0; i < 5; i++) {
    // Key presses are sequential by nature; they cannot run in parallel.
    // oxlint-disable-next-line no-await-in-loop
    await page.keyboard.press("ArrowRight");
  }
  // min 0, max 50, value 25 -> 50%
  await expect(slider).toHaveValue("25");
  expect(Number(await slider.evaluate((el) => el.style.getPropertyValue("--value")))).toBe(50);
});

test("select picks an option", async ({ page }) => {
  await open(page, "select");
  const select = example(page, "basic").getByRole("combobox").first();
  await select.selectOption("Savings");
  await expect(select).toHaveValue("Savings");
});

test("meters expose their value", async ({ page }) => {
  await open(page, "meter");
  const meters = example(page, "regions").locator("meter.sn-meter");
  await expect(meters).toHaveCount(3);
  await expect(meters.first()).toHaveJSProperty("value", 42);
});

test("alerts use status and alert roles by urgency", async ({ page }) => {
  await open(page, "alert");
  const section = example(page, "tones");
  await expect(section.getByRole("status")).toHaveCount(3);
  await expect(section.getByRole("alert")).toHaveText(/Could not reach your bank/);
});

test("a pinned badge sits on its control's top-end corner", async ({ page }) => {
  await open(page, "badge");
  const host = page.locator(".sn-badge-host").first();
  const button = (await host.getByRole("button").boundingBox())!;
  const badge = (await host.locator(".sn-badge").boundingBox())!;
  expect(badge.x + badge.width).toBeGreaterThan(button.x + button.width);
  expect(badge.y).toBeLessThan(button.y);
  await expect(host.locator(".sn-badge")).toHaveText("4 unread");
});

test("a broken avatar image falls back to the initials in alt", async ({ page }) => {
  await open(page, "avatar");
  const avatar = page.getByRole("img", { name: "Broken image falls back" });
  const img = avatar.locator("img");
  await expect
    .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth === 0))
    .toBe(true);
  expect(await style(img, "content", "::after")).toBe('"BI"');
});

test("avatars in a group overlap", async ({ page }) => {
  await open(page, "avatar");
  const avatars = page.locator(".sn-avatar-group .sn-avatar");
  const a = (await avatars.nth(0).boundingBox())!;
  const b = (await avatars.nth(1).boundingBox())!;
  expect(b.x).toBeLessThan(a.x + a.width);
});

test("external links announce that they open a new tab", async ({ page }) => {
  await open(page, "kbd-link");
  const link = example(page, "inline").getByRole("link", { name: /docs/ });
  expect(await style(link, "content", "::after")).toContain("opens in a new tab");
});

test("separators expose their orientation", async ({ page }) => {
  await open(page, "separator");
  const section = example(page, "kinds");
  await expect(section.getByRole("separator")).toHaveCount(4);
  await expect(section.locator('[aria-orientation="vertical"]')).toHaveCount(2);
});

test("breadcrumb marks the current page and hides separators from AT", async ({ page }) => {
  await open(page, "breadcrumb");
  const nav = page.getByRole("navigation", { name: "Breadcrumb" });
  await expect(nav.locator('[aria-current="page"]')).toHaveText("Groceries");
  expect(await style(nav.getByRole("listitem").nth(1), "content", "::before")).toMatch(
    /"\/" \/ ""/,
  );
});

test("pagination marks the current page and disables the edge", async ({ page }) => {
  await open(page, "pagination");
  const nav = example(page, "basic").getByRole("navigation", { name: "Pagination" });
  await expect(nav.locator('[aria-current="page"]')).toHaveText("1");
  await expect(nav.locator('[aria-disabled="true"]')).toHaveCSS("pointer-events", "none");
});

test("table header stays pinned while the body scrolls", async ({ page }) => {
  await open(page, "table");
  const wrap = example(page, "sticky").locator(".sn-table-wrap");
  const head = wrap.locator("thead th").first();
  const before = (await head.boundingBox())!.y;
  await wrap.evaluate((el) => (el.scrollTop = 120));
  await expect.poll(async () => (await head.boundingBox())!.y).toBeCloseTo(before, 0);
  await expect(wrap.locator("td[data-numeric]").first()).toHaveCSS("text-align", "end");
});

test("accordion items with one name are exclusive", async ({ page }) => {
  await open(page, "accordion");
  const items = page.locator("details.sn-accordion");
  await expect(items.nth(0)).toHaveAttribute("open", "");
  await page.getByText("Can I split a transaction?", { exact: true }).click();
  await expect(items.nth(1)).toHaveAttribute("open", "");
  await expect(items.nth(0)).not.toHaveAttribute("open");
  await page.getByText("Can I split a transaction?", { exact: true }).press("Enter");
  await expect(items.nth(1)).not.toHaveAttribute("open");
});

test("spinners announce loading", async ({ page }) => {
  await open(page, "spinner");
  await expect(example(page, "sizes").getByRole("status", { name: "Loading" })).toHaveCount(3);
});

test("expand all opens every section and follows manual toggles", async ({ page }) => {
  await open(page, "accordion");
  const preview = example(page, "expand-all");
  const all = preview.getByRole("button", { name: "Expand all" });
  await all.click();
  await expect(preview.locator("details[open]")).toHaveCount(3);
  const collapse = preview.getByRole("button", { name: "Collapse all" });
  await expect(collapse).toHaveAttribute("aria-expanded", "true");
  await preview.getByText("Can I export my data?").click();
  await expect(all).toHaveAttribute("aria-expanded", "false");
});
