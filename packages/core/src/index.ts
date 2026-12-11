import { commands } from "./commands.js";
import { slider } from "./slider.js";
import { tabs } from "./tabs.js";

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

const enhanced = new WeakSet<object>();

/**
 * Turn on every behaviour (tabs, invoker commands, slider fill) for `root` (default: document). Idempotent: calling it again, e.g. on
 * every route change, does nothing. Call once at startup; new markup is picked up automatically
 * because handlers are delegated. Safe to import on the server: nothing touches the DOM until called.
 */
export function enhance(root?: Document | ShadowRoot | Element): () => void {
  const target = root ?? document;
  if (enhanced.has(target)) return () => {};
  enhanced.add(target);
  const offs = [tabs(target), commands(target), slider(target)];
  return () => {
    enhanced.delete(target);
    offs.forEach((off) => off());
  };
}
