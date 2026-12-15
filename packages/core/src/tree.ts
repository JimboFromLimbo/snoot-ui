import { closest, on } from "./delegate.js";
import { typeahead } from "./menu.js";

/**
 * Tree view (WAI-ARIA tree): <ul role="tree"> of <li role="treeitem">, parents carrying
 * aria-expanded and a nested <ul role="group">. One item is tabbable (roving tabindex).
 * Up/Down move through visible items, Right opens or steps in, Left closes or steps out,
 * Home/End jump, letters type ahead, Enter/Space select (and follow a link label), and a click
 * selects and toggles. Selection is single: aria-selected moves with it.
 */

const ITEM = '[role="treeitem"]';

const treeOf = (item: Element) => item.closest('[role="tree"]');
const isParent = (item: Element) => item.hasAttribute("aria-expanded");
const isExpanded = (item: Element) => item.getAttribute("aria-expanded") === "true";
const labelOf = (item: Element) => item.querySelector(":scope > .sn-tree-label") ?? item;

/** Items not hidden inside a collapsed parent, in document order. */
export function visibleItems(tree: Element): HTMLElement[] {
  return [...tree.querySelectorAll<HTMLElement>(ITEM)].filter((item) => {
    const collapsed = item.parentElement?.closest('[aria-expanded="false"]');
    return !collapsed || !tree.contains(collapsed);
  });
}

function focusItem(tree: Element, item: HTMLElement) {
  for (const i of tree.querySelectorAll(`${ITEM}[tabindex="0"]`)) i.setAttribute("tabindex", "-1");
  item.setAttribute("tabindex", "0");
  item.focus();
}

function select(tree: Element, item: HTMLElement) {
  if (tree.getAttribute("aria-multiselectable") !== "true")
    for (const i of tree.querySelectorAll(`${ITEM}[aria-selected="true"]`))
      i.setAttribute("aria-selected", "false");
  item.setAttribute("aria-selected", "true");
}

const toggle = (item: Element, open = !isExpanded(item)) =>
  isParent(item) && item.setAttribute("aria-expanded", String(open));

export function tree(root?: Document | ShadowRoot | Element): () => void {
  const offs = [
    on(
      "keydown",
      (event) => {
        const item = event.target;
        if (!(item instanceof HTMLElement) || !item.matches(ITEM)) return;
        const t = treeOf(item);
        if (!t) return;
        const all = visibleItems(t);
        const at = all.indexOf(item);
        let next: HTMLElement | undefined;
        switch (event.key) {
          case "ArrowDown":
            next = all[at + 1];
            break;
          case "ArrowUp":
            next = all[at - 1];
            break;
          case "Home":
            next = all[0];
            break;
          case "End":
            next = all.at(-1);
            break;
          case "ArrowRight":
            if (isParent(item) && !isExpanded(item)) toggle(item, true);
            else if (isExpanded(item)) next = item.querySelector<HTMLElement>(ITEM) ?? undefined;
            break;
          case "ArrowLeft":
            if (isExpanded(item)) toggle(item, false);
            else next = item.parentElement?.closest<HTMLElement>(ITEM) ?? undefined;
            break;
          case "Enter":
          case " ": {
            select(t, item);
            const link = labelOf(item);
            if (link instanceof HTMLAnchorElement) link.click();
            break;
          }
          default: {
            if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;
            const i = typeahead(
              all.map((el) => labelOf(el).textContent ?? ""),
              at,
              event.key,
            );
            next = all[i];
          }
        }
        event.preventDefault();
        if (next) focusItem(t, next);
      },
      root,
    ),
    on(
      "click",
      (event) => {
        const item = closest(event, ITEM);
        const t = item && treeOf(item);
        if (!item || !t) return;
        // Clicks inside a nested group belong to the innermost item only.
        focusItem(t, item);
        select(t, item);
        toggle(item);
      },
      root,
    ),
  ];
  return () => offs.forEach((off) => off());
}
