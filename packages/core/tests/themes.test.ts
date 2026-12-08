import { afterEach, describe, expect, it } from "vitest";
import {
  builtInThemeNames,
  registerTheme,
  themeStylesheetText,
  useBuiltInTheme,
} from "../src/themes";

describe("registerTheme", () => {
  const offs: Array<() => void> = [];
  afterEach(() => offs.splice(0).forEach((off) => off()));

  it("adds scoped CSS and removes it again", () => {
    offs.push(registerTheme("brand", { accent: { primary: "#ff0066" } }));
    expect(themeStylesheetText()).toContain('[data-theme="brand"]');
    expect(themeStylesheetText()).toContain("--ui-primary: #ff0066;");
    offs.pop()!();
    expect(themeStylesheetText()).not.toContain("#ff0066");
  });

  it("extends built-in themes by name", () => {
    offs.push(registerTheme("brand-dark", { extends: "midnight", accent: { primary: "#00ffaa" } }));
    const text = themeStylesheetText();
    expect(text).toContain("#00ffaa");
    expect(text).toContain("color-scheme: dark;"); // inherited from midnight
  });

  it("replacing a theme keeps one entry; a stale unregister does nothing", () => {
    const first = registerTheme("brand", { accent: { primary: "#111111" } });
    offs.push(registerTheme("brand", { accent: { primary: "#222222" } }));
    first();
    expect(themeStylesheetText()).toContain("#222222");
    expect(themeStylesheetText()).not.toContain("#111111");
  });

  it("adopts one shared stylesheet however many themes are registered", () => {
    for (const name of builtInThemeNames) offs.push(useBuiltInTheme(name));
    expect(document.adoptedStyleSheets).toHaveLength(1);
  });
});
