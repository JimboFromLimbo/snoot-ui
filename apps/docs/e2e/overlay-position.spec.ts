import { expect, test, type Locator, type Page } from "@playwright/test";
import { open, style } from "./helpers";

/**
 * Where modal overlays land once open. A top-layer <dialog> centres itself with margin: auto, so
 * any page CSS that trims its margins (the docs preview once zeroed its last child's
 * margin-block-end) pins it to an edge without failing a behaviour or snapshot-of-the-element test.
 */

const modals = [
  { slug: "dialog", trigger: "Open dialog", role: "dialog", name: "Delete this budget?" },
  {
    slug: "alert-dialog",
    trigger: "Close account…",
    role: "alertdialog",
    name: "Close your account?",
  },
  { slug: "command-palette", trigger: "Search…", role: "dialog", name: "Command palette" },
] as const;

/** Open a modal and wait for its entry transition to settle, so its box is final. */
const openModal = async (page: Page, m: (typeof modals)[number]): Promise<Locator> => {
  await open(page, m.slug);
  await page.getByRole("button", { name: m.trigger }).click();
  const dialog = page.getByRole(m.role, { name: m.name });
  await expect(dialog).toBeVisible();
  await expect.poll(() => style(dialog, "transform")).toBe("none");
  return dialog;
};

/** Gaps between the dialog's border box and each viewport edge. */
const gaps = (dialog: Locator) =>
  dialog.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = innerHeight;
    return { top: r.top, right: vw - r.right, bottom: vh - r.bottom, left: r.left };
  });

test.describe("centred on desktop", () => {
  test.use({ viewport: { width: 1280, height: 720 } });

  for (const m of modals.slice(0, 2)) {
    test(`${m.slug} is centred in the viewport`, async ({ page }) => {
      const g = await gaps(await openModal(page, m));
      expect(Math.abs(g.left - g.right), JSON.stringify(g)).toBeLessThanOrEqual(1);
      expect(Math.abs(g.top - g.bottom), JSON.stringify(g)).toBeLessThanOrEqual(1);
      expect(g.top).toBeGreaterThan(0);
      expect(g.left).toBeGreaterThan(0);
    });
  }

  test("command palette is centred horizontally and hangs at --sn-command-top", async ({
    page,
  }) => {
    const g = await gaps(await openModal(page, modals[2]));
    expect(Math.abs(g.left - g.right), JSON.stringify(g)).toBeLessThanOrEqual(1);
    expect(g.top).toBeCloseTo(720 * 0.12, 0);
  });

  test("dialog stays centred in a short viewport", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 400 });
    const g = await gaps(await openModal(page, modals[0]));
    expect(Math.abs(g.top - g.bottom), JSON.stringify(g)).toBeLessThanOrEqual(1);
    expect(g.top).toBeGreaterThanOrEqual(0);
  });

  test("dialog re-centres when the viewport resizes while open", async ({ page }) => {
    const dialog = await openModal(page, modals[0]);
    await page.setViewportSize({ width: 1000, height: 900 });
    const g = await gaps(dialog);
    expect(Math.abs(g.left - g.right), JSON.stringify(g)).toBeLessThanOrEqual(1);
    expect(Math.abs(g.top - g.bottom), JSON.stringify(g)).toBeLessThanOrEqual(1);
  });

  test("dialog width follows --sn-dialog-width", async ({ page }) => {
    const dialog = await openModal(page, modals[0]);
    expect((await dialog.boundingBox())!.width).toBe(560);
  });
});

test.describe("bottom sheet on phones", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("dialog docks full width to the bottom edge", async ({ page }) => {
    const g = await gaps(await openModal(page, modals[0]));
    expect(g).toMatchObject({ left: 0, right: 0, bottom: 0 });
    expect(g.top).toBeGreaterThan(0);
  });

  test("alert dialog stays inset and horizontally centred", async ({ page }) => {
    const g = await gaps(await openModal(page, modals[1]));
    expect(Math.abs(g.left - g.right), JSON.stringify(g)).toBeLessThanOrEqual(1);
    expect(g.left).toBeGreaterThan(0);
  });
});
