/**
 * Theme preference. Tokens use light-dark(), so a theme is just `color-scheme`, set through
 * `data-theme` on <html>. "system" removes the attribute and follows the OS.
 */

export type Theme = "light" | "dark" | "system";
const KEY = "ui-theme";

export function getTheme(): Theme {
  try {
    const stored = localStorage.getItem(KEY);
    return stored === "light" || stored === "dark" ? stored : "system";
  } catch {
    return "system";
  }
}

export function setTheme(theme: Theme, root: HTMLElement = document.documentElement): void {
  if (theme === "system") root.removeAttribute("data-theme");
  else root.dataset["theme"] = theme;
  try {
    if (theme === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, theme);
  } catch {
    // Private mode or storage disabled: the choice lasts for this page only.
  }
}

/**
 * Inline this in <head> before any stylesheet so a stored theme applies before first paint
 * (no flash). It is a string so servers and static builds can embed it without bundling.
 */
export const themeScript = `try{var t=localStorage.getItem("${KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
