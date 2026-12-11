import { closest, on } from "./delegate.js";

/**
 * Expand all / collapse all for a group of <details class="sn-accordion">.
 * <button data-sn="accordion-all" aria-controls="faq" aria-expanded="false"
 *         data-expand="Expand all" data-collapse="Collapse all">Expand all</button>
 * <div id="faq"><details class="sn-accordion">…</details>…</div>
 * A click opens every section, or closes them all when all are open. The button's
 * aria-expanded (and its label, if data-expand/data-collapse are set) follows the sections,
 * including when one is toggled by hand. Not for exclusive groups: a shared `name` lets only one
 * section open, so give these no name.
 */
const BUTTON = '[data-sn="accordion-all"]';

function sections(button: Element): HTMLDetailsElement[] {
  const id = button.getAttribute("aria-controls");
  const group = id ? button.ownerDocument.getElementById(id) : null;
  return group ? [...group.querySelectorAll<HTMLDetailsElement>("details")] : [];
}

/** Set the button's state from its sections: expanded when every one is open. */
function sync(button: HTMLElement, all = sections(button)): void {
  const open = all.length > 0 && all.every((d) => d.open);
  const label = button.dataset[open ? "collapse" : "expand"];
  button.setAttribute("aria-expanded", String(open));
  if (label) button.textContent = label;
}

export function accordion(root?: Document | ShadowRoot | Element): () => void {
  const offClick = on(
    "click",
    (event) => {
      const button = closest(event, BUTTON);
      if (!button) return;
      const all = sections(button);
      const open = !all.every((d) => d.open);
      for (const d of all) d.open = open;
      sync(button, all);
    },
    root,
  );
  // `toggle` does not bubble, so listen in the capture phase.
  const offToggle = on(
    "toggle",
    (event) => {
      const details = event.target;
      if (!(details instanceof HTMLDetailsElement)) return;
      const doc = details.ownerDocument;
      for (const button of doc.querySelectorAll<HTMLElement>(BUTTON)) {
        const id = button.getAttribute("aria-controls");
        if (id && details.closest(`#${CSS.escape(id)}`)) sync(button);
      }
    },
    root,
    true,
  );
  return () => {
    offClick();
    offToggle();
  };
}
