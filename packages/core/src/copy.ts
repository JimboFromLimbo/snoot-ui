import { closest, on } from "./delegate.js";

const timers = new WeakMap<Element, { timer: ReturnType<typeof setTimeout>; text: string }>();

/**
 * The text a copy button copies: its `data-copy`, else the value or text of the element its
 * `data-copy-from` selector names.
 */
export function copySource(button: HTMLElement): string {
  const literal = button.dataset["copy"];
  if (literal !== undefined) return literal;
  const selector = button.dataset["copyFrom"];
  const from = selector ? button.ownerDocument.querySelector(selector) : null;
  if (from instanceof HTMLInputElement || from instanceof HTMLTextAreaElement) return from.value;
  return from?.textContent ?? "";
}

/**
 * Show the outcome on the button for two seconds: data-state="copied" or "error", and the label
 * (`[data-copy-label]` inside it, else the button itself) reads `data-copied` (default "Copied")
 * or "Copy failed". Pair with aria-live="polite" on the button so it is announced.
 */
function show(button: HTMLElement, ok: boolean) {
  const label = button.querySelector("[data-copy-label]") ?? button;
  const prev = timers.get(button);
  if (prev) clearTimeout(prev.timer);
  const text = prev?.text ?? label.textContent ?? "";
  button.dataset["state"] = ok ? "copied" : "error";
  label.textContent = ok ? (button.dataset["copied"] ?? "Copied") : "Copy failed";
  const timer = setTimeout(() => {
    timers.delete(button);
    delete button.dataset["state"];
    label.textContent = text;
  }, 2000);
  timers.set(button, { timer, text });
}

/** Copy to the clipboard from any `[data-sn="copy"]` button. */
export function copy(root?: Document | ShadowRoot | Element): () => void {
  return on(
    "click",
    (event) => {
      const button = closest(event, '[data-sn="copy"]');
      if (!button || (button as HTMLButtonElement).disabled) return;
      // Missing outside secure contexts (plain http).
      if (!("clipboard" in navigator)) return show(button, false);
      navigator.clipboard.writeText(copySource(button)).then(
        () => show(button, true),
        () => show(button, false),
      );
    },
    root,
  );
}
