// @vitest-environment node
import { expect, it } from "vitest";

it("imports on the server without touching the DOM", async () => {
  const mod = await import("../src/index");
  expect(typeof mod.enhance).toBe("function");
  expect(typeof mod.themeScript).toBe("string");
});
