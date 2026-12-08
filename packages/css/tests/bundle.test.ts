import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const dist = join(import.meta.dirname, "../dist");
const bundle = readFileSync(join(dist, "ui.css"), "utf8");

describe("built bundle", () => {
  it("declares layers in priority order (first appearance sets the order)", () => {
    const seen = [...bundle.matchAll(/@layer ([\w.]+)[{,;]/g)].map((m) => m[1]);
    const order = [...new Set(seen)];
    expect(order).toEqual(["ui.tokens", "ui.base", "ui.components", "ui.layout"]);
  });

  it("keeps modern syntax instead of emitting fallbacks", () => {
    expect(bundle).toContain("light-dark(");
    expect(bundle).toContain("@starting-style");
    expect(bundle).toContain(":where(");
  });

  it("ships layers.css for cherry-picked component imports", () => {
    expect(readFileSync(join(dist, "layers.css"), "utf8")).toMatch(
      /^@layer ui\.tokens, ui\.base, ui\.components, ui\.layout;/,
    );
  });
});
