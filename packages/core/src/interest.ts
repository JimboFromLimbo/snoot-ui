import { on } from "./delegate.js";

/**
 * Polyfill for interest invokers (`<a interestfor="card">`): show the target popover after the
 * pointer or focus rests on the invoker, hide it once both invoker and popover are left. Where
 * the browser supports interestfor natively this installs nothing. Delays match Chrome's
 * defaults (interest-delay-start 0.5s, interest-delay-end 0.25s).
 */

export const supportsInterest = (): boolean =>
  typeof HTMLButtonElement !== "undefined" && "interestForElement" in HTMLButtonElement.prototype;

const SHOW_MS = 500;
const HIDE_MS = 250;

export function interest(root?: Document | ShadowRoot | Element): () => void {
  if (supportsInterest()) return () => {};
  let invoker: Element | null = null;
  let card: HTMLElement | null = null;
  let showTimer = 0;
  let hideTimer = 0;
  const within = (node: EventTarget | null) =>
    node instanceof Node && (!!invoker?.contains(node) || !!card?.contains(node));

  const enter = (event: Event) => {
    const t = event.target;
    if (!(t instanceof Element)) return;
    if (within(t)) {
      clearTimeout(hideTimer);
      return;
    }
    const inv = t.closest("[interestfor]");
    const target = inv?.ownerDocument.getElementById(inv.getAttribute("interestfor")!);
    if (!inv || !target || typeof target.showPopover !== "function") return;
    if (card && card !== target && card.matches(":popover-open")) card.hidePopover();
    invoker = inv;
    card = target;
    clearTimeout(hideTimer);
    clearTimeout(showTimer);
    showTimer = window.setTimeout(() => {
      if (target.matches(":popover-open")) return;
      // source sets the implicit anchor, so CSS anchor positioning places it by the invoker.
      // Older engines ignore the argument, so no fallback is needed.
      (target as { showPopover(options?: { source: Element }): void }).showPopover({ source: inv });
    }, SHOW_MS);
  };

  const leave = (event: Event) => {
    if (!card || within((event as MouseEvent | FocusEvent).relatedTarget)) return;
    if (!within(event.target)) return;
    clearTimeout(showTimer);
    const c = card;
    hideTimer = window.setTimeout(() => c.matches(":popover-open") && c.hidePopover(), HIDE_MS);
  };

  const offs = [
    on("pointerover", enter, root),
    on("focusin", enter, root),
    on("pointerout", leave, root),
    on("focusout", leave, root),
  ];
  return () => {
    clearTimeout(showTimer);
    clearTimeout(hideTimer);
    offs.forEach((off) => off());
  };
}
