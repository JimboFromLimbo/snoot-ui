import { expect, test } from "@playwright/test";
import { example, open, style } from "./helpers";

/** P2: alert dialog, sheets, menus, hover card, groups and toggles in a real browser. */

test.describe("dropdown menu", () => {
  test.beforeEach(async ({ page }) => {
    await open(page, "menu");
  });

  test("opens on the first item, arrows skip disabled, choosing closes and refocuses", async ({
    page,
  }) => {
    const trigger = page.getByRole("button", { name: "Actions" });
    const menu = page.getByRole("menu", { name: "Actions" });
    await trigger.click();
    await expect(menu).toBeVisible();
    await expect(page.getByRole("menuitem", { name: /Rename/ })).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    // "Move to…" is disabled, so focus lands on the checkbox item.
    await expect(page.getByRole("menuitemcheckbox", { name: "Pinned" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("menuitemcheckbox", { name: "Pinned" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
    await expect(menu).toBeVisible(); // data-keep-open
    await page.keyboard.press("d");
    await expect(page.getByRole("menuitem", { name: "Delete" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(menu).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("ArrowUp on the trigger opens on the last item; Esc closes", async ({ page }) => {
    const trigger = page.getByRole("button", { name: "Actions" });
    await trigger.focus();
    await page.keyboard.press("ArrowUp");
    await expect(page.getByRole("menuitem", { name: "Delete" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu", { name: "Actions" })).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("Tab closes the menu", async ({ page }) => {
    await page.getByRole("button", { name: "Actions" }).click();
    await expect(page.getByRole("menuitem", { name: /Rename/ })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("menu", { name: "Actions" })).toBeHidden();
  });
});

test.describe("context menu", () => {
  test.beforeEach(async ({ page }) => {
    await open(page, "context-menu");
  });

  test("opens at the pointer and radios stay exclusive", async ({ page }) => {
    const area = page.locator("[data-sn-contextmenu]");
    await area.click({ button: "right", position: { x: 60, y: 12 } });
    const menu = page.getByRole("menu", { name: "Transaction" });
    await expect(menu).toBeVisible();
    await expect(page.getByRole("menuitem", { name: "Edit category" })).toBeFocused();
    // Measured after the click: Playwright scrolls the area into view first.
    const box = (await area.boundingBox())!;
    await expect
      .poll(async () => {
        const m = (await menu.boundingBox())!;
        return Math.abs(m.x - (box.x + 60)) + Math.abs(m.y - (box.y + 12));
      })
      .toBeLessThan(4);
    await page.getByRole("menuitemradio", { name: "Transfer" }).click();
    await expect(menu).toBeHidden();
    await expect(
      page.getByRole("menuitemradio", { name: "Transfer", includeHidden: true }),
    ).toHaveAttribute("aria-checked", "true");
    await expect(
      page.getByRole("menuitemradio", { name: "Expense", includeHidden: true }),
    ).toHaveAttribute("aria-checked", "false");
  });

  test("a keyboard contextmenu (no coordinates) opens below the focused element", async ({
    page,
  }) => {
    const area = page.locator("[data-sn-contextmenu]");
    // Mid-screen, so there is room below; near the bottom, core clamps the menu on screen instead.
    await area.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await area.focus();
    // The menu key and Shift+F10 fire contextmenu at 0,0; automation cannot press them natively.
    await area.dispatchEvent("contextmenu");
    const menu = page.getByRole("menu", { name: "Transaction" });
    await expect(menu).toBeVisible();
    const a = (await area.boundingBox())!;
    await expect
      .poll(async () => (await menu.boundingBox())!.y)
      .toBeGreaterThan(a.y + a.height - 6);
    await page.keyboard.press("Escape");
    await expect(area).toBeFocused();
  });
});

test.describe("hover card", () => {
  test.beforeEach(async ({ page }) => {
    await open(page, "hover-card");
  });

  test("shows after resting on the invoker and hides after leaving", async ({ page }) => {
    const link = page.getByRole("link", { name: "Ada Lovelace" });
    const cardEl = page.locator("#ada-card");
    await link.hover();
    await expect(cardEl).toBeVisible();
    const l = (await link.boundingBox())!;
    const c = (await cardEl.boundingBox())!;
    expect(c.y).toBeGreaterThanOrEqual(l.y + l.height - 1); // anchored below the link
    await page.mouse.move(0, 0);
    await expect(cardEl).toBeHidden();
  });

  test("shows on keyboard focus too", async ({ page }) => {
    await page.getByRole("link", { name: "Ada Lovelace" }).focus();
    await expect(page.locator("#ada-card")).toBeVisible();
  });
});

test.describe("alert dialog", () => {
  test.beforeEach(async ({ page }) => {
    await open(page, "alert-dialog");
  });

  test("ignores backdrop clicks, Esc cancels, focus starts on the safe action", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Close account…" }).click();
    const dialog = page.getByRole("alertdialog", { name: "Close your account?" });
    await expect(dialog).toBeVisible();
    await expect(page.getByRole("button", { name: "Keep account" })).toBeFocused();
    await page.mouse.click(5, 5);
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });
});

test.describe("sheets", () => {
  test.beforeEach(async ({ page }) => {
    await open(page, "sheet");
  });

  for (const [name, side] of [
    ["Filters (right sheet)", "right"],
    ["Menu (left sheet)", "left"],
    ["Details (bottom sheet)", "bottom"],
  ] as const) {
    test(`${side} sheet docks to its edge and light-dismisses`, async ({ page }) => {
      const viewport = page.viewportSize()!;
      await page.getByRole("button", { name }).click();
      const sheet = page.locator(`#sheet-${side}`);
      await expect(sheet).toBeVisible();
      await expect.poll(() => style(sheet, "transform")).toBe("none");
      const b = (await sheet.boundingBox())!;
      if (side === "right") expect(Math.round(b.x + b.width)).toBe(viewport.width);
      if (side === "left") expect(Math.round(b.x)).toBe(0);
      if (side === "bottom") expect(Math.round(b.y + b.height)).toBe(viewport.height);
      // Click the backdrop on the opposite side.
      await page.mouse.click(side === "right" ? 5 : viewport.width - 5, 5);
      await expect(sheet).toBeHidden();
    });
  }
});

test.describe("groups and toggles", () => {
  test("button group shares one shadow and joins borders", async ({ page }) => {
    await open(page, "button-group");
    const group = page.getByRole("group", { name: "Period" });
    const buttons = group.getByRole("button");
    await expect(buttons.first()).toHaveCSS("box-shadow", "none");
    expect(await style(group, "box-shadow")).not.toBe("none");
    const a = (await buttons.nth(0).boundingBox())!;
    const b = (await buttons.nth(1).boundingBox())!;
    expect(b.x).toBeLessThan(a.x + a.width); // borders overlap by one border width
    const g = (await group.boundingBox())!;
    expect(g.width).toBeLessThan(400); // sized to its buttons, not the card
  });

  test("input group draws one focus ring around input and adornments", async ({ page }) => {
    await open(page, "input-group");
    const input = page.getByRole("textbox", { name: "Amount" });
    await input.focus();
    await page.keyboard.type("12.50");
    const group = page.locator(".sn-input-group").first();
    expect(await style(group, "outline-style")).toBe("solid");
    await expect(input).toHaveValue("12.50");
  });

  test("toggle buttons flip aria-pressed; checkbox toggles stay native", async ({ page }) => {
    await open(page, "toggle");
    const italic = page.getByRole("button", { name: "Italic" });
    await italic.click();
    await expect(italic).toHaveAttribute("aria-pressed", "true");
    await italic.click();
    await expect(italic).toHaveAttribute("aria-pressed", "false");
    const cents = page.getByRole("checkbox", { name: "Show cents" });
    await page.getByText("Show cents", { exact: true }).click();
    await expect(cents).toBeChecked();
  });

  test("a segmented control with checkboxes allows several at once", async ({ page }) => {
    await open(page, "toggle");
    const group = example(page, "group").getByRole("group", { name: "Categories" });
    await group.getByText("Travel", { exact: true }).click();
    await expect(group.getByRole("checkbox", { checked: true })).toHaveCount(3);
  });
});

test("a tooltip hint opens on focus under its button and closes on blur", async ({ page }) => {
  await open(page, "popover");
  const button = page.getByRole("button", { name: "Export" });
  const tip = page.locator("#export-tip");
  await button.focus();
  await expect(tip).toBeVisible();
  const b = (await button.boundingBox())!;
  expect((await tip.boundingBox())!.y).toBeGreaterThanOrEqual(b.y + b.height - 1);
  await page.keyboard.press("Tab");
  await expect(tip).toBeHidden();
});
