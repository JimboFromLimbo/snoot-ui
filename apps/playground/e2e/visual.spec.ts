import { expect, test } from "@playwright/test";
import { card } from "./helpers";

/**
 * One screenshot per playground card, light and dark, motion settled. These catch regressions
 * the unit tests cannot: spacing, colour, borders, alignment. Update on purpose with
 * `pnpm --filter @snootui/playground e2e --update-snapshots` and review the diff.
 */
const cards = [
  "Buttons",
  "Chips & switch",
  "Fields",
  "Segmented & progress",
  "Checkbox & radio",
  "Slider, select & meter",
  "Alerts",
  "Badges & avatars",
  "Text & status",
  "No transactions yet",
  "Table",
  "Accordion",
  "Tabs",
  "Overlays",
  "Alert dialog & sheets",
  "Menus",
  "Groups & toggles",
];

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z]+/g, "-")
    .replace(/^-|-$/g, "");

for (const scheme of ["light", "dark"] as const) {
  test.describe(`${scheme} scheme`, () => {
    test.use({ colorScheme: scheme, reducedMotion: "reduce" });

    for (const name of cards) {
      test(name, async ({ page }) => {
        await page.goto("/");
        await page.evaluate(() => document.fonts.ready);
        await expect(card(page, name)).toHaveScreenshot(`${slug(name)}-${scheme}.png`);
      });
    }

    test("every theme strip", async ({ page }) => {
      await page.goto("/");
      await expect(card(page, "Every theme at once")).toHaveScreenshot(`themes-${scheme}.png`);
    });
  });
}

test.describe("open states", () => {
  test.use({ reducedMotion: "reduce" });

  test("customizable select picker", async ({ page }) => {
    await page.goto("/");
    const section = card(page, "Slider, select & meter");
    await section.getByRole("combobox").click();
    await expect(section.getByRole("option", { name: "Savings" })).toBeVisible();
    await expect(page).toHaveScreenshot("select-open.png", {
      clip: (await section.boundingBox())!,
    });
  });

  test("dialog", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open dialog" }).click();
    await expect(page.getByRole("dialog")).toHaveScreenshot("dialog-open.png");
  });

  test("dropdown menu", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Actions" }).click();
    await page.mouse.move(0, 0);
    await expect(page.getByRole("menu", { name: "Actions" })).toHaveScreenshot("menu-open.png");
  });

  test("hover card", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Ada Lovelace" }).hover();
    await expect(page.locator("#ada-card")).toHaveScreenshot("hovercard-open.png");
  });

  test("alert dialog", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Close account…" }).click();
    await expect(page.getByRole("alertdialog")).toHaveScreenshot("alertdialog-open.png");
  });

  test("right sheet", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Filters (right sheet)" }).click();
    await expect(page).toHaveScreenshot("sheet-right-open.png");
  });

  test("popover", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Popover" }).click();
    await expect(page.locator("#menu")).toHaveScreenshot("popover-open.png");
  });
});
