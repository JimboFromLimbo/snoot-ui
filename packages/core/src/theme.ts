/**
 * Two independent axes, both plain attributes so CSS does all the work:
 * - colour scheme: `data-color-scheme="light|dark"` (absent = follow the OS). Tokens use
 *   light-dark(), so this flips every colour with one property.
 * - theme: `data-theme="name"` picks a named theme. Put it on any element to theme a subtree;
 *   themes nest.
 * Both persist when set on <html>, and `themeScript` restores them before first paint.
 */

export type ColorScheme = "light" | "dark" | "system";

const SCHEME_KEY = "sn-color-scheme";
const THEME_KEY = "sn-theme";

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Private mode or storage disabled: the choice lasts for this page only.
  }
}

const isDocRoot = (el: HTMLElement) => el === el.ownerDocument.documentElement;

export function getColorScheme(): ColorScheme {
  const stored = read(SCHEME_KEY);
  return stored === "light" || stored === "dark" ? stored : "system";
}

export function setColorScheme(
  scheme: ColorScheme,
  root: HTMLElement = document.documentElement,
): void {
  if (scheme === "system") root.removeAttribute("data-color-scheme");
  else root.dataset["colorScheme"] = scheme;
  if (isDocRoot(root)) write(SCHEME_KEY, scheme === "system" ? null : scheme);
}

/** The stored theme name, or null for the default. */
export function getTheme(): string | null {
  return read(THEME_KEY);
}

/** Apply a named theme to `root` (default <html>); null returns to the default theme. */
export function setTheme(name: string | null, root: HTMLElement = document.documentElement): void {
  if (name === null) root.removeAttribute("data-theme");
  else root.dataset["theme"] = name;
  if (isDocRoot(root)) write(THEME_KEY, name);
}

/**
 * Inline this in <head> before any stylesheet so stored choices apply before first paint (no
 * flash). It is a string so servers and static builds can embed it without bundling.
 */
export const themeScript = `try{var d=document.documentElement.dataset,s=localStorage.getItem("${SCHEME_KEY}"),t=localStorage.getItem("${THEME_KEY}");if(s==="light"||s==="dark")d.colorScheme=s;if(t)d.theme=t}catch(e){}`;
