import { closest, on } from "./delegate.js";
import { nextTabIndex } from "./tabs.js";

/**
 * Menus: a popover with role="menu" (dropdown) opened by popovertarget, or at the pointer by an
 * element with data-sn-contextmenu="<menu id>". The platform already gives top layer, Esc,
 * light dismiss and focus return; this adds the WAI-ARIA menu keyboard and item activation.
 */

const ITEM = '[role^="menuitem"]';
const TRIGGER = '[aria-haspopup="menu"][popovertarget]';

const menuOf = (el: Element) => el.closest<HTMLElement>('[role="menu"]');
const isOpen = (el: HTMLElement) => el.matches(":popover-open");
const hide = (m: HTMLElement) => isOpen(m) && m.hidePopover();

/** Enabled items of a menu, in order. */
export function menuItems(menu: Element): HTMLElement[] {
  return [...menu.querySelectorAll<HTMLElement>(ITEM)].filter(
    (i) => !(i as HTMLButtonElement).disabled && i.getAttribute("aria-disabled") !== "true",
  );
}

/** Index of the next item whose label starts with `char`, after `from`, wrapping. -1 if none. */
export function typeahead(labels: string[], from: number, char: string): number {
  const c = char.toLowerCase();
  for (let step = 1; step <= labels.length; step++) {
    const i = (from + step) % labels.length;
    if (labels[i]!.trim().toLowerCase().startsWith(c)) return i;
  }
  return -1;
}

export function menu(root?: Document | ShadowRoot | Element): () => void {
  // Opened with ArrowUp on the trigger: focus the last item instead of the first.
  let fromEnd = false;

  const offs = [
    // toggle does not bubble, so listen in the capture phase.
    on(
      "toggle",
      (event) => {
        const m = event.target;
        if (!(m instanceof HTMLElement) || m.getAttribute("role") !== "menu") return;
        if ((event as ToggleEvent).newState !== "open") return;
        const all = menuItems(m);
        (fromEnd ? all.at(-1) : all[0])?.focus();
        fromEnd = false;
      },
      root,
      true,
    ),
    on(
      "keydown",
      (event) => {
        const trigger = closest(event, TRIGGER);
        if (trigger && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
          event.preventDefault();
          fromEnd = event.key === "ArrowUp";
          const m = trigger.ownerDocument.getElementById(trigger.getAttribute("popovertarget")!);
          if (m && !isOpen(m)) trigger.click();
          return;
        }
        const item = closest(event, ITEM);
        const m = item && menuOf(item);
        if (!item || !m) return;
        if (event.key === "Tab") {
          hide(m);
          return;
        }
        const all = menuItems(m);
        const at = all.indexOf(item);
        let next = nextTabIndex(event.key, at, all.length, "vertical");
        if (next === null && event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
          const i = typeahead(
            all.map((el) => el.textContent ?? ""),
            at,
            event.key,
          );
          next = i < 0 ? null : i;
        }
        if (next === null) return;
        event.preventDefault();
        all[next]?.focus();
      },
      root,
    ),
    on(
      "click",
      (event) => {
        const item = closest(event, ITEM);
        const m = item && menuOf(item);
        if (!item || !m) return;
        const role = item.getAttribute("role");
        if (role === "menuitemcheckbox") {
          item.setAttribute("aria-checked", String(item.getAttribute("aria-checked") !== "true"));
        } else if (role === "menuitemradio") {
          const group = item.closest('[role="group"]') ?? m;
          for (const r of group.querySelectorAll('[role="menuitemradio"]'))
            r.setAttribute("aria-checked", String(r === item));
        }
        if (!item.hasAttribute("data-keep-open")) hide(m);
      },
      root,
    ),
    on(
      "contextmenu",
      (event) => {
        const area = closest(event, "[data-sn-contextmenu]");
        const m = area?.ownerDocument.getElementById(area.getAttribute("data-sn-contextmenu")!);
        if (!m || typeof m.showPopover !== "function") return;
        event.preventDefault();
        let { clientX: x, clientY: y } = event;
        // The keyboard (ContextMenu key, Shift+F10) reports 0,0: open at the focused element.
        if (!x && !y) {
          const r = (event.target as Element).getBoundingClientRect();
          x = r.left;
          y = r.bottom;
        }
        m.setAttribute("data-at-pointer", "");
        m.style.setProperty("--x", `${x}px`);
        m.style.setProperty("--y", `${y}px`);
        if (!isOpen(m)) m.showPopover();
        // Keep it on screen: one read, then at most one write.
        const r = m.getBoundingClientRect();
        const view = m.ownerDocument.documentElement;
        const nx = Math.max(0, Math.min(x, view.clientWidth - r.width - 8));
        const ny = Math.max(0, Math.min(y, view.clientHeight - r.height - 8));
        if (nx !== x) m.style.setProperty("--x", `${nx}px`);
        if (ny !== y) m.style.setProperty("--y", `${ny}px`);
      },
      root,
    ),
  ];
  return () => offs.forEach((off) => off());
}
