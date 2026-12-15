import { accordion } from "./accordion.js";
import { combobox } from "./combobox.js";
import { commands } from "./commands.js";
import { copy } from "./copy.js";
import { dropzone } from "./dropzone.js";
import { interest } from "./interest.js";
import { menu } from "./menu.js";
import { navmenu } from "./navmenu.js";
import { number } from "./number.js";
import { slider } from "./slider.js";
import { split } from "./split.js";
import { tabs } from "./tabs.js";
import { tags } from "./tags.js";
import { toggle } from "./toggle.js";
import { tree } from "./tree.js";

export { on, closest } from "./delegate.js";
export { tabs, selectTab, nextTabIndex } from "./tabs.js";
export { commands, supportsCommands } from "./commands.js";
export { toast, type ToastOptions, type ToastHandle } from "./toast.js";
export {
  getColorScheme,
  setColorScheme,
  getTheme,
  setTheme,
  themeScript,
  type ColorScheme,
} from "./theme.js";
export { setProgress } from "./progress.js";
export { slider, sliderPercent } from "./slider.js";
export { menu, menuItems, typeahead } from "./menu.js";
export { interest, supportsInterest } from "./interest.js";
export { toggle } from "./toggle.js";
export { accordion } from "./accordion.js";
export { number, stepNumber } from "./number.js";
export { copy, copySource } from "./copy.js";
export { dropzone, formatBytes } from "./dropzone.js";
export { tags, tagAction, splitTags } from "./tags.js";
export { combobox, filterOptions, matches, optionValue, visibleOptions } from "./combobox.js";
export { tree, visibleItems } from "./tree.js";
export { navmenu } from "./navmenu.js";
export { split, setSplit, clampSplit } from "./split.js";

const enhanced = new WeakSet<object>();

/**
 * Turn on every behaviour (tabs, invoker commands, slider fill, menus, hover cards, toggles,
 * expand-all, number steppers, copy buttons, drop zones, tag inputs, comboboxes and command
 * palettes, trees, navigation menus, resizable panes) for `root` (default: document). Idempotent: calling it again, e.g. on
 * every route change, does nothing. Call once at startup; new markup is picked up automatically
 * because handlers are delegated. Safe to import on the server: nothing touches the DOM until called.
 */
export function enhance(root?: Document | ShadowRoot | Element): () => void {
  const target = root ?? document;
  if (enhanced.has(target)) return () => {};
  enhanced.add(target);
  const offs = [
    tabs(target),
    commands(target),
    slider(target),
    menu(target),
    interest(target),
    toggle(target),
    accordion(target),
    number(target),
    copy(target),
    dropzone(target),
    tags(target),
    combobox(target),
    tree(target),
    navmenu(target),
    split(target),
  ];
  return () => {
    enhanced.delete(target);
    offs.forEach((off) => off());
  };
}
