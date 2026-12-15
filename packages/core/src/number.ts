import { closest, on } from "./delegate.js";

/**
 * Step a number input by one `step`, as its arrow keys would, and fire input and change so
 * frameworks see it (React's onChange included: stepUp bypasses its value setter). Returns
 * whether the value changed; it stays put at min/max and on disabled or read-only inputs.
 */
export function stepNumber(input: HTMLInputElement, direction: 1 | -1): boolean {
  if (input.disabled || input.readOnly) return false;
  const before = input.value;
  if (direction > 0) input.stepUp();
  else input.stepDown();
  if (input.value === before) return false;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}

/** Wire `[data-step="1|-1"]` buttons inside `.sn-number` to the number input beside them. */
export function number(root?: Document | ShadowRoot | Element): () => void {
  return on(
    "click",
    (event) => {
      const button = closest<HTMLButtonElement>(event, ".sn-number [data-step]");
      const input = button
        ?.closest(".sn-number")
        ?.querySelector<HTMLInputElement>('input[type="number"]');
      if (button && input && !button.disabled)
        stepNumber(input, Number(button.dataset["step"]) < 0 ? -1 : 1);
    },
    root,
  );
}
