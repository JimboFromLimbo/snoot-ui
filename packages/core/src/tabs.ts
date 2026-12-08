import { closest, on } from "./delegate.js";

/**
 * Next tab index for a key press, following the WAI-ARIA tabs pattern (wrapping, Home/End).
 * Pure, so framework adapters can reuse it with their own state. Returns null for other keys.
 */
export function nextTabIndex(
  key: string,
  current: number,
  count: number,
  orientation: "horizontal" | "vertical" = "horizontal",
): number | null {
  const prev = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp";
  const next = orientation === "horizontal" ? "ArrowRight" : "ArrowDown";
  if (key === prev) return (current - 1 + count) % count;
  if (key === next) return (current + 1) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return null;
}

const TAB = '[data-ui="tabs"] [role="tab"]';

function tabsOf(tab: HTMLElement): HTMLElement[] {
  const list = tab.closest('[role="tablist"]');
  return list ? [...list.querySelectorAll<HTMLElement>('[role="tab"]')] : [];
}

/**
 * Select `tab`: one batch of attribute writes, no reads in between, so it costs a single
 * style recalc. Fires a bubbling `ui:tabchange` event on the tabs root.
 */
export function selectTab(tab: HTMLElement, focus = false): void {
  const tabs = tabsOf(tab);
  for (const t of tabs) {
    const selected = t === tab;
    t.setAttribute("aria-selected", String(selected));
    t.tabIndex = selected ? 0 : -1;
    const panelId = t.getAttribute("aria-controls");
    const panel = panelId ? tab.ownerDocument.getElementById(panelId) : null;
    if (panel) panel.hidden = !selected;
  }
  if (focus) tab.focus();
  tab
    .closest('[data-ui="tabs"]')
    ?.dispatchEvent(
      new CustomEvent("ui:tabchange", { bubbles: true, detail: { tab, index: tabs.indexOf(tab) } }),
    );
}

/** Wire every `[data-ui="tabs"]` under `root`, now and later. Returns a disposer. */
export function tabs(root?: Document | ShadowRoot | Element): () => void {
  const offClick = on(
    "click",
    (event) => {
      const tab = closest(event, TAB);
      if (tab && tab.getAttribute("aria-selected") !== "true") selectTab(tab);
    },
    root,
  );
  const offKey = on(
    "keydown",
    (event) => {
      const tab = closest(event, TAB);
      if (!tab) return;
      const all = tabsOf(tab);
      const vertical =
        tab.closest('[role="tablist"]')?.getAttribute("aria-orientation") === "vertical";
      const index = nextTabIndex(
        event.key,
        all.indexOf(tab),
        all.length,
        vertical ? "vertical" : "horizontal",
      );
      const target = index === null ? undefined : all[index];
      if (!target) return;
      event.preventDefault();
      selectTab(target, true);
    },
    root,
  );
  return () => {
    offClick();
    offKey();
  };
}
