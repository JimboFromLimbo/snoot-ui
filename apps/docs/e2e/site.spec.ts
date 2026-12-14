import { expect, test } from "@playwright/test";
import { components, guides } from "../content/site.ts";

/** The docs site itself: every page exists, navigation works, code is copyable. */
const paths = [
  ...guides.map((g) => (g.slug === "index" ? "/" : `/guides/${g.slug}/`)),
  ...components.map((c) => `/components/${c.slug}/`),
];

test("every page loads without errors and is linked from the sidebar", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message}`));
  for (const path of paths) {
    // Pages load one after another so errors are attributed to the right URL.
    // oxlint-disable-next-line no-await-in-loop
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(200);
  }
  expect(errors).toEqual([]);
  const links = await page
    .locator(".docs-sidebar a")
    .evaluateAll((as) => as.map((a) => new URL((a as HTMLAnchorElement).href).pathname));
  expect(links.toSorted()).toEqual(paths.toSorted());
});

test("an unknown page is a real 404", async ({ request }) => {
  expect((await request.get("/components/nope/")).status()).toBe(404);
});

test("navigating between pages feels like one app, not a reload", async ({ page }) => {
  await page.goto("/components/button/");
  // Styled from the first frame: CSS is a <link>, never injected by script.
  await expect(page.locator('link[rel="stylesheet"]')).toHaveCount(1);
  await expect(page.locator("head style")).toHaveCount(0);
  await expect(page.locator('script[type="speculationrules"]')).toHaveCount(1);
  const sidebar = page.locator(".docs-sidebar");
  await sidebar.evaluate((el) => (el.scrollTop = 300));
  // A script click: Playwright's own click would first scroll the link into view.
  await sidebar.getByRole("link", { name: "Pagination" }).evaluate((a: HTMLElement) => a.click());
  await expect(page).toHaveURL(/\/components\/pagination\/$/);
  // The sidebar stays where it was, and it is the only part of the page that transitions.
  await expect.poll(() => sidebar.evaluate((el) => el.scrollTop)).toBe(300);
  const current = sidebar.locator('[aria-current="page"]');
  await expect(current).toHaveText("Pagination");
  expect(await sidebar.evaluate((el) => getComputedStyle(el).viewTransitionName)).toBe(
    "docs-sidebar",
  );
  expect(
    await page.locator(".docs-main").evaluate((el) => getComputedStyle(el).viewTransitionName),
  ).toBe("none");
});

test("the current page is marked in the sidebar", async ({ page }) => {
  await page.goto("/components/button/");
  await expect(page.locator('.docs-sidebar [aria-current="page"]')).toHaveText("Button");
});

test("copy puts the example's code, without demo hooks, on the clipboard", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/components/toast/");
  await page.locator('[data-example="basic"] .docs-code:visible [data-copy]').click();
  await expect(page.locator('[data-example="basic"] .docs-code:visible [data-copy]')).toHaveText(
    "Copied",
  );
  const text = await page.evaluate(() => navigator.clipboard.readText());
  expect(text).toContain('toast("Saved")');
  await page.goto("/components/checkbox-radio/");
  await page.locator('[data-example="checkboxes"] .docs-code:visible [data-copy]').click();
  const html = await page.evaluate(() => navigator.clipboard.readText());
  expect(html).toContain('class="sn-checkbox"');
  expect(html).not.toContain("data-demo");
});

test("theme and scheme pickers persist across pages", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("combobox", { name: "Theme" }).selectOption("midnight");
  await page.getByRole("combobox", { name: "Colour scheme" }).selectOption("dark");
  await page.goto("/components/button/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "midnight");
  await expect(page.locator("html")).toHaveAttribute("data-color-scheme", "dark");
  await expect(page.getByRole("combobox", { name: "Theme" })).toHaveValue("midnight");
});

test("the framework picker swaps usage code and persists across pages", async ({ page }) => {
  await page.goto("/components/toast/");
  const usage = (fw: string) => page.locator(`.docs-fw[data-fw="${fw}"]`);
  await expect(usage("vanilla")).toBeVisible();
  await expect(usage("react")).toBeHidden();
  await page.getByRole("combobox", { name: "Framework" }).selectOption("react");
  await expect(usage("react")).toBeVisible();
  await expect(usage("vanilla")).toBeHidden();
  await page.goto("/components/button/");
  await expect(page.locator("html")).toHaveAttribute("data-framework", "react");
  await expect(page.getByRole("combobox", { name: "Framework" })).toHaveValue("react");
  await expect(usage("react")).toContainText("<Button>Save</Button>");
  // Examples swap too: React code under the example, its HTML hidden.
  const code = page.locator('[data-example="variants"] .docs-code');
  await expect(code.filter({ visible: true })).toHaveCount(1);
  await expect(code.filter({ visible: true })).toContainText('<Button variant="secondary">');
  await page.getByRole("combobox", { name: "Framework" }).selectOption("vanilla");
  await expect(code.filter({ visible: true })).toContainText('class="sn-button"');
});

test("the custom theme from the studio applies on every page", async ({ page }) => {
  await page.goto("/guides/theming/");
  await page.locator('#studio [name="radius"]').fill("2");
  await page.getByRole("combobox", { name: "Theme" }).selectOption("custom");
  await page.goto("/components/button/");
  const radius = await page
    .locator('[data-example="variants"] .sn-button')
    .first()
    .evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
  expect(radius).toBe("2px");
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the sidebar becomes a sheet that closes when a link is followed", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".docs-sidebar")).toBeHidden();
    await page.getByRole("button", { name: "Open navigation" }).click();
    const sheet = page.getByRole("dialog", { name: "Navigation" });
    await expect(sheet).toBeVisible();
    await sheet.getByRole("link", { name: "Tabs" }).click();
    await expect(page).toHaveURL(/\/components\/tabs\/$/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      390,
    );
  });
});
