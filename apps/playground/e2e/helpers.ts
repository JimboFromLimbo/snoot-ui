import type { Locator, Page } from "@playwright/test";

/** The playground card whose heading has this exact name. */
export const card = (page: Page, heading: string): Locator =>
  page
    .locator("section.sn-card")
    .filter({ has: page.getByRole("heading", { name: heading, exact: true }) });

/** Resolve after `frames` animation frames. */
export const frames = (page: Page, n = 2) =>
  page.evaluate(
    (count) =>
      new Promise<void>((done) => {
        const step = (left: number) =>
          left === 0 ? done() : requestAnimationFrame(() => step(left - 1));
        step(count);
      }),
    n,
  );

/** Computed style of an element (or one of its pseudo-elements) for one property. */
export const style = (target: Locator, prop: string, pseudo?: string) =>
  target.evaluate((el, [p, ps]) => getComputedStyle(el, ps ?? null).getPropertyValue(p!), [
    prop,
    pseudo,
  ] as const);
