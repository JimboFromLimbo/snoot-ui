import { closest, on } from "./delegate.js";

/**
 * Navigation menu: a <nav class="sn-navmenu"> whose top-level items are links or buttons with
 * popovertarget opening a panel of links. The platform already gives click/Enter to open,
 * Esc, light dismiss, focus return and aria-expanded. This adds: Left/Right between top-level
 * items, Down from a trigger into its panel, Up/Down between a panel's links, and moving the
 * pointer onto another trigger while a panel is open switches to that panel.
 */

const NAV = ".sn-navmenu";
const TOP = ":scope > ul > li > :is(a, button)";
const PANEL = ".sn-navmenu-panel";

const topItems = (nav: Element) => [...nav.querySelectorAll<HTMLElement>(TOP)];
const panelOf = (trigger: Element) =>
  trigger.ownerDocument.getElementById(trigger.getAttribute("popovertarget") ?? "");
const links = (panel: Element) => [...panel.querySelectorAll<HTMLElement>("a[href], button")];
const isOpen = (el: Element | null) => !!el?.matches(":popover-open");

function show(trigger: HTMLElement) {
  const panel = panelOf(trigger);
  if (panel && !isOpen(panel))
    (panel as unknown as { showPopover(o: { source: Element }): void }).showPopover({
      source: trigger,
    });
  return panel;
}

export function navmenu(root?: Document | ShadowRoot | Element): () => void {
  const offs = [
    on(
      "keydown",
      (event) => {
        const target = event.target;
        if (!(target instanceof HTMLElement)) return;
        const nav = target.closest(NAV);
        if (!nav) return;
        const top = topItems(nav);
        const at = top.indexOf(target);
        const { key } = event;
        if (at >= 0 && (key === "ArrowLeft" || key === "ArrowRight")) {
          event.preventDefault();
          top[(at + (key === "ArrowRight" ? 1 : -1) + top.length) % top.length]?.focus();
        } else if (at >= 0 && key === "ArrowDown" && target.hasAttribute("popovertarget")) {
          event.preventDefault();
          const panel = show(target);
          if (panel) links(panel)[0]?.focus();
        } else if (key === "ArrowDown" || key === "ArrowUp") {
          const panel = target.closest(PANEL);
          if (!panel) return;
          event.preventDefault();
          const all = links(panel);
          const i = all.indexOf(target) + (key === "ArrowDown" ? 1 : -1);
          all[(i + all.length) % all.length]?.focus();
        }
      },
      root,
    ),
    on(
      "pointerover",
      (event) => {
        const trigger = closest(event, `${NAV} [popovertarget]`);
        const nav = trigger?.closest(NAV);
        if (!trigger || !nav) return;
        const openOne = [...nav.querySelectorAll(PANEL)].some(isOpen);
        if (openOne && !isOpen(panelOf(trigger))) show(trigger);
      },
      root,
    ),
  ];
  return () => offs.forEach((off) => off());
}
