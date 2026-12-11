import { closest, on } from "./delegate.js";

/** Flip aria-pressed on `<button class="sn-toggle" aria-pressed>` when clicked. */
export function toggle(root?: Document | ShadowRoot | Element): () => void {
  return on(
    "click",
    (event) => {
      const b = closest<HTMLButtonElement>(event, "button.sn-toggle[aria-pressed]");
      if (b && !b.disabled)
        b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
    },
    root,
  );
}
