import { closest, on } from "./delegate.js";

/**
 * Polyfill for invoker commands (`<button commandfor="id" command="show-modal">`), which open
 * dialogs and popovers with no JavaScript in browsers that support them. Where native support
 * exists this installs nothing. Also adds light dismiss to `<dialog data-light-dismiss>` for
 * browsers without `closedby="any"`.
 */

export const supportsCommands = (): boolean =>
  typeof HTMLButtonElement !== "undefined" && "command" in HTMLButtonElement.prototype;

const supportsClosedBy = (): boolean =>
  typeof HTMLDialogElement !== "undefined" && "closedBy" in HTMLDialogElement.prototype;

type Run = (el: HTMLElement) => void;
const dialog =
  (fn: (d: HTMLDialogElement) => void): Run =>
  (el) => {
    if (el instanceof HTMLDialogElement) fn(el);
  };
const popover =
  (fn: (p: HTMLElement) => void): Run =>
  (el) => {
    if (el.hasAttribute("popover")) fn(el);
  };

const COMMANDS: Record<string, Run> = {
  "show-modal": dialog((d) => !d.open && d.showModal()),
  close: dialog((d) => d.open && d.close()),
  // requestClose() fires a cancelable "cancel" event first; close() is the fallback.
  "request-close": dialog((d) => (d.requestClose ? d.requestClose() : d.close())),
  "toggle-popover": popover((p) => p.togglePopover()),
  "show-popover": popover((p) => p.matches(":popover-open") || p.showPopover()),
  "hide-popover": popover((p) => p.matches(":popover-open") && p.hidePopover()),
};

export function commands(root?: Document | ShadowRoot | Element): () => void {
  const offs: Array<() => void> = [];
  if (!supportsCommands()) {
    offs.push(
      on(
        "click",
        (event) => {
          const button = closest(event, "button[commandfor][command]");
          if (!button || (button as HTMLButtonElement).disabled) return;
          const id = button.getAttribute("commandfor")!;
          const target = button.ownerDocument.getElementById(id);
          const run = COMMANDS[button.getAttribute("command")!];
          if (target && run) run(target);
        },
        root,
      ),
    );
  }
  if (!supportsClosedBy()) {
    // A click whose target is the dialog itself landed on the ::backdrop (content sits in children).
    offs.push(
      on(
        "click",
        (event) => {
          const d = event.target;
          if (d instanceof HTMLDialogElement && d.open && d.hasAttribute("data-light-dismiss")) {
            const r = d.getBoundingClientRect();
            const inside =
              event.clientX >= r.left &&
              event.clientX <= r.right &&
              event.clientY >= r.top &&
              event.clientY <= r.bottom;
            if (!inside) d.close();
          }
        },
        root,
      ),
    );
  }
  return () => offs.forEach((off) => off());
}
