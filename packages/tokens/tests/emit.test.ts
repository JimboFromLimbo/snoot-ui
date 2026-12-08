import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { type Tokens, declarations, toCss } from "../scripts/emit.ts";

const { $description: _, ...tokens } = JSON.parse(
  readFileSync(join(import.meta.dirname, "../src/tokens.json"), "utf8"),
) as Tokens & { $description: string };

describe("tokens", () => {
  it("emits one declaration per colour using light-dark only when themes differ", () => {
    const map = new Map(declarations(tokens));
    expect(map.get("--ui-surface")).toBe("light-dark(#FFF7E8, #15130F)");
    expect(map.get("--ui-fg-3")).toBe("#8A8273");
  });

  it("never emits a duplicate custom property", () => {
    const names = declarations(tokens).map(([k]) => k);
    expect(new Set(names).size).toBe(names.length);
  });

  it("wraps everything in the ui.tokens layer so consumers can override without !important", () => {
    expect(toCss(tokens)).toMatch(/^\/\*.*\*\/\n@layer ui\.tokens \{/);
  });

  it("collapses durations under reduced motion", () => {
    expect(toCss(tokens)).toContain("--ui-dur-base: 0ms");
  });
});
