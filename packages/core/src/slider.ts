import { on } from "./delegate.js";

/** The filled share of a range input, 0–100, from its min, max and value. */
export function sliderPercent(input: HTMLInputElement): number {
  const min = Number(input.min || 0);
  const max = Number(input.max || 100);
  return max > min ? ((input.valueAsNumber - min) / (max - min)) * 100 : 0;
}

/**
 * Keep --value on every .sn-slider in step with its value, for browsers without
 * ::-moz-range-progress. One delegated input listener; one style write per input event.
 */
export function slider(root?: Document | ShadowRoot | Element): () => void {
  return on(
    "input",
    (event) => {
      const t = event.target;
      if (t instanceof HTMLInputElement && t.classList.contains("sn-slider")) {
        t.style.setProperty("--value", String(sliderPercent(t)));
      }
    },
    root,
  );
}
