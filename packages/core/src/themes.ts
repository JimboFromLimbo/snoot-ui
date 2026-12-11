/**
 * Runtime themes: build a theme from an object in the browser (user-chosen brand colour, a
 * tenant's palette, a theme editor) with the same emitter the build uses.
 *
 * All registered themes share one constructable stylesheet adopted by the document: no <style>
 * churn, one style recalc per change, and nothing to clean up in the DOM.
 * Kept off the main entry because it carries the token data (~2 KB brotli).
 */
import {
  type BuiltInTheme,
  builtInThemes,
  type LooseThemeInput,
  type ThemeInput,
  themeCss,
  type Tokens,
  tokens,
} from "@snootui/tokens";

// The typed ThemeInput is strict about names; the emitter takes the structural shape.
const loose = (t: ThemeInput) => t as LooseThemeInput;
const builtIns = builtInThemes as unknown as Record<string, LooseThemeInput>;

const registered = new Map<string, LooseThemeInput>();
const css = new Map<string, string>();
let sheet: CSSStyleSheet | null = null;
let fallback: HTMLStyleElement | null = null;

/**
 * The CSS of every registered theme. Server-render it into a <style> so runtime themes paint on
 * first load too; registerTheme on the client then takes over.
 */
export const themeStylesheetText = (): string => [...css.values()].join("\n");

function flush(doc: Document): void {
  const text = themeStylesheetText();
  if (typeof CSSStyleSheet !== "undefined" && "replaceSync" in CSSStyleSheet.prototype) {
    if (!sheet) {
      sheet = new doc.defaultView!.CSSStyleSheet();
      doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet];
    }
    sheet.replaceSync(text);
    return;
  }
  if (!fallback) {
    fallback = doc.createElement("style");
    fallback.dataset["uiThemes"] = "";
    doc.head.append(fallback);
  }
  fallback.textContent = text;
}

/** Themes `extends` can name: built-ins first, then registered ones (which may shadow them). */
const lookup = (): Record<string, LooseThemeInput> => ({
  ...builtIns,
  ...Object.fromEntries(registered),
});

/**
 * Register (or replace) a theme. Apply it with setTheme(name) or data-theme="name" on any
 * element. `extends` may name a built-in or a registered theme. Returns an unregister function.
 */
export function registerTheme(
  name: string,
  theme: ThemeInput,
  doc: Document | null = typeof document === "undefined" ? null : document,
): () => void {
  const input = loose(theme);
  registered.set(name, input);
  css.set(name, themeCss(name, input, tokens as unknown as Tokens, lookup()));
  if (doc) flush(doc);
  return () => {
    if (registered.get(name) !== input) return;
    registered.delete(name);
    css.delete(name);
    if (doc) flush(doc);
  };
}

/** Names of every theme available without loading CSS for it: the built-ins. */
export const builtInThemeNames = Object.keys(builtInThemes) as BuiltInTheme[];

/**
 * Register a built-in theme at runtime instead of loading its CSS file. Handy when themes are
 * chosen dynamically and you would rather not ship every theme stylesheet up front.
 */
export function useBuiltInTheme(
  name: BuiltInTheme,
  doc: Document | null = typeof document === "undefined" ? null : document,
): () => void {
  return registerTheme(name, builtIns[name] as ThemeInput, doc);
}

export { defineTheme, type ThemeInput, type BuiltInTheme } from "@snootui/tokens";
