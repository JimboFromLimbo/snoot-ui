// @vitest-environment node
import { expect, it } from "vitest";

it("imports on the server without touching the DOM", async () => {
  const mod = await import("../src/index");
  expect(typeof mod.enhance).toBe("function");
  expect(typeof mod.themeScript).toBe("string");
});

it("registers themes on the server and returns their CSS for a <style> tag", async () => {
  const { registerTheme, themeStylesheetText } = await import("../src/themes");
  const off = registerTheme("ssr", { accent: { primary: "#abcdef" } });
  expect(themeStylesheetText()).toContain("#abcdef");
  off();
});
