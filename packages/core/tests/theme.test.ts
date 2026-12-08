import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { getTheme, setTheme, themeScript } from "../src/theme";

describe("theme", () => {
  it("round-trips through storage and the data-theme attribute", () => {
    setTheme("dark");
    expect(document.documentElement.dataset["theme"]).toBe("dark");
    expect(getTheme()).toBe("dark");
    setTheme("system");
    expect(document.documentElement.hasAttribute("data-theme")).toBe(false);
    expect(getTheme()).toBe("system");
  });

  it("ships a standalone head script that applies a stored theme", () => {
    const html = { dataset: {} as Record<string, string> };
    const page = (stored: string | null) => ({
      localStorage: { getItem: () => stored },
      document: { documentElement: html },
    });
    runInNewContext(themeScript, page("dark"));
    expect(html.dataset["theme"]).toBe("dark");
    html.dataset = {};
    runInNewContext(themeScript, page("purple"));
    expect(html.dataset["theme"]).toBeUndefined();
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
