import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { getColorScheme, getTheme, setColorScheme, setTheme, themeScript } from "../src/theme";

const html = document.documentElement;

describe("colour scheme and theme are independent axes", () => {
  it("round-trips the scheme through storage and data-color-scheme", () => {
    setColorScheme("dark");
    expect(html.dataset["colorScheme"]).toBe("dark");
    expect(getColorScheme()).toBe("dark");
    setColorScheme("system");
    expect(html.hasAttribute("data-color-scheme")).toBe(false);
    expect(getColorScheme()).toBe("system");
  });

  it("round-trips a named theme without touching the scheme", () => {
    setColorScheme("dark");
    setTheme("soft");
    expect(html.dataset["theme"]).toBe("soft");
    expect(html.dataset["colorScheme"]).toBe("dark");
    expect(getTheme()).toBe("soft");
    setTheme(null);
    expect(html.hasAttribute("data-theme")).toBe(false);
    expect(getTheme()).toBeNull();
    setColorScheme("system");
  });

  it("themes a subtree without persisting it", () => {
    const panel = document.createElement("div");
    setTheme("terminal", panel);
    expect(panel.dataset["theme"]).toBe("terminal");
    expect(getTheme()).toBeNull();
  });
});

describe("themeScript", () => {
  const run = (store: Record<string, string>) => {
    const dataset: Record<string, string> = {};
    runInNewContext(themeScript, {
      localStorage: { getItem: (k: string) => store[k] ?? null },
      document: { documentElement: { dataset } },
    });
    return dataset;
  };

  it("restores both stored choices before paint", () => {
    expect(run({ "ui-color-scheme": "dark", "ui-theme": "midnight" })).toEqual({
      colorScheme: "dark",
      theme: "midnight",
    });
  });

  it("ignores junk schemes", () => {
    expect(run({ "ui-color-scheme": "purple" })).toEqual({});
  });

  it("does not throw when storage is blocked", () => {
    const page = {
      localStorage: {
        getItem: () => {
          throw new Error("denied");
        },
      },
      document: {},
    };
    expect(() => runInNewContext(themeScript, page)).not.toThrow();
  });
});
