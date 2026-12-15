import { expect, test } from "@playwright/test";
import { components } from "../content/site.ts";
import { example, open } from "./helpers";

/**
 * One screenshot per docs example, light and dark, motion settled. These catch regressions the
 * unit tests cannot: spacing, colour, borders, alignment. Update on purpose with
 * `pnpm --filter @snootui/docs e2e --update-snapshots` and review the diff.
 */
for (const scheme of ["light", "dark"] as const) {
  test.describe(`${scheme} scheme`, () => {
    test.use({ colorScheme: scheme, reducedMotion: "reduce" });

    for (const doc of components) {
      test(doc.slug, async ({ page }) => {
        await open(page, doc.slug);
        await page.evaluate(() => document.fonts.ready);
        for (const e of doc.examples) {
          // Screenshots of one page run in order; each waits for the previous to settle.
          // oxlint-disable-next-line no-await-in-loop
          await expect(example(page, e.name)).toHaveScreenshot(
            `${doc.slug}-${e.name}-${scheme}.png`,
          );
        }
      });
    }

    test("every theme strip", async ({ page }) => {
      await page.goto("/guides/theming/");
      await expect(page.locator("#theme-strip")).toHaveScreenshot(`themes-${scheme}.png`);
    });
  });
}

test.describe("open states", () => {
  test.use({ reducedMotion: "reduce" });

  test("customizable select picker", async ({ page }) => {
    await open(page, "select");
    const preview = example(page, "basic");
    await preview.getByRole("combobox").first().click();
    await expect(preview.getByRole("option", { name: "Savings" })).toBeVisible();
    const box = (await preview.boundingBox())!;
    await expect(page).toHaveScreenshot("select-open.png", {
      clip: { ...box, height: box.height + 120 },
    });
  });

  test("dialog", async ({ page }) => {
    await open(page, "dialog");
    await page.getByRole("button", { name: "Open dialog" }).click();
    await expect(page.getByRole("dialog")).toHaveScreenshot("dialog-open.png");
  });

  test("dropdown menu", async ({ page }) => {
    await open(page, "menu");
    await page.getByRole("button", { name: "Actions" }).click();
    await page.mouse.move(0, 0);
    await expect(page.getByRole("menu", { name: "Actions" })).toHaveScreenshot("menu-open.png");
  });

  test("hover card", async ({ page }) => {
    await open(page, "hover-card");
    await page.getByRole("link", { name: "Ada Lovelace" }).hover();
    await expect(page.locator("#ada-card")).toHaveScreenshot("hovercard-open.png");
  });

  test("alert dialog", async ({ page }) => {
    await open(page, "alert-dialog");
    await page.getByRole("button", { name: "Close account…" }).click();
    await expect(page.getByRole("alertdialog")).toHaveScreenshot("alertdialog-open.png");
  });

  test("right sheet", async ({ page }) => {
    await open(page, "sheet");
    await page.getByRole("button", { name: "Filters (right sheet)" }).click();
    await expect(page).toHaveScreenshot("sheet-right-open.png");
  });

  test("popover", async ({ page }) => {
    await open(page, "popover");
    await page.getByRole("button", { name: "Popover" }).click();
    await expect(page.locator("#pop")).toHaveScreenshot("popover-open.png");
  });

  test("combobox", async ({ page }) => {
    await open(page, "combobox");
    const input = page.getByRole("combobox", { name: "Pay from" });
    await input.evaluate((el) => el.scrollIntoView({ block: "start" }));
    await input.focus();
    await page.keyboard.press("ArrowDown");
    await page.mouse.move(0, 0);
    await expect(page.getByRole("listbox", { name: "Accounts" })).toHaveScreenshot(
      "combobox-open.png",
    );
  });

  test("command palette", async ({ page }) => {
    await open(page, "command-palette");
    await page.keyboard.press("ControlOrMeta+k");
    await page.keyboard.type("ex");
    await expect(page.getByRole("dialog", { name: "Command palette" })).toHaveScreenshot(
      "command-palette-open.png",
    );
  });

  test("navigation menu", async ({ page }) => {
    await open(page, "navigation-menu");
    await page.getByRole("button", { name: "Features" }).click();
    await page.mouse.move(0, 0);
    await expect(page.locator("#nav-features")).toHaveScreenshot("navmenu-open.png");
  });
});
