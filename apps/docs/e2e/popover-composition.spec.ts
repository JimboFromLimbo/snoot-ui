import { expect, test, type Locator, type Page } from "@playwright/test";
import { open, style } from "./helpers";

/**
 * Components built on .sn-popover (menu, hover card, listbox, navmenu panel) set their own box.
 * All rules share :where() specificity and one layer, so a base that wins by source order
 * silently re-pads every one of them: the menu grew 16px taller and its separator stopped short
 * of the edges. Each must keep the padding it declares.
 */

/** A --sn-* token resolved on the root, as a computed px length. */
const token = (page: Page, name: string) =>
  page.evaluate((n) => {
    const probe = document.createElement("div");
    probe.style.paddingTop = `var(${n})`;
    document.body.append(probe);
    const px = getComputedStyle(probe).paddingTop;
    probe.remove();
    return px;
  }, name);

const cases: {
  slug: string;
  panel: (page: Page) => Locator;
  show: (page: Page) => Promise<unknown>;
  pad: string;
}[] = [
  {
    slug: "menu",
    panel: (page) => page.locator("#actions-menu"),
    show: (page) => page.getByRole("button", { name: "Actions ▾" }).click(),
    pad: "--sn-space-1",
  },
  {
    slug: "hover-card",
    panel: (page) => page.locator("#ada-card"),
    show: (page) => page.getByRole("link", { name: "Ada Lovelace" }).focus(),
    pad: "--sn-space-4",
  },
  {
    slug: "combobox",
    panel: (page) => page.getByRole("listbox", { name: "Categories" }),
    show: (page) => page.getByRole("combobox", { name: "Category" }).fill("tr"),
    pad: "--sn-space-1",
  },
  {
    slug: "navigation-menu",
    panel: (page) => page.locator("#nav-features"),
    show: (page) => page.getByRole("button", { name: "Features" }).click(),
    pad: "--sn-space-2",
  },
];

for (const c of cases) {
  test(`${c.slug} keeps its own padding over the popover base`, async ({ page }) => {
    await open(page, c.slug);
    await c.show(page);
    const panel = c.panel(page);
    await expect(panel).toBeVisible();
    const want = await token(page, c.pad);
    const sides = ["top", "right", "bottom", "left"].map((side) => style(panel, `padding-${side}`));
    expect(await Promise.all(sides)).toEqual([want, want, want, want]);
  });
}

test("menu is exactly as tall as its items, and separators reach both edges", async ({ page }) => {
  await open(page, "menu");
  await page.getByRole("button", { name: "Actions ▾" }).click();
  const menu = page.locator("#actions-menu");
  await expect(menu).toBeVisible();
  const m = await menu.evaluate((el) => {
    const s = getComputedStyle(el);
    const px = (v: string) => parseFloat(v);
    const kids = Array.from(el.children).map((c) => {
      const cs = getComputedStyle(c);
      return c.getBoundingClientRect().height + px(cs.marginTop) + px(cs.marginBottom);
    });
    const box = el.getBoundingClientRect();
    const hr = el.querySelector("hr")!.getBoundingClientRect();
    return {
      content: el.clientHeight - px(s.paddingTop) - px(s.paddingBottom),
      items: kids.reduce((a, b) => a + b, 0),
      hrLeft: hr.left - (box.left + px(s.borderLeftWidth)),
      hrRight: box.right - px(s.borderRightWidth) - hr.right,
    };
  });
  expect(m.content).toBeCloseTo(m.items, 0);
  expect(m.hrLeft).toBeCloseTo(0, 0);
  expect(m.hrRight).toBeCloseTo(0, 0);
});

test("tooltip still overrides the popover base", async ({ page }) => {
  await open(page, "popover");
  const tip = page.locator(".sn-tooltip").first();
  const want = `${await token(page, "--sn-space-1")} ${await token(page, "--sn-space-2")}`;
  expect(await style(tip, "padding")).toBe(want);
});
