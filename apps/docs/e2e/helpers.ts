import type { Locator, Page } from "@playwright/test";

/** A component's docs page. */
export const open = (page: Page, slug: string) => page.goto(`/components/${slug}/`);

/** The live preview of one example on the current page (by the example's name). */
export const example = (page: Page, name: string): Locator =>
  page.locator(`[data-example="${name}"] .docs-preview`);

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
