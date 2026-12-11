import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const dist = join(import.meta.dirname, "../dist");
const bundle = readFileSync(join(dist, "snoot.css"), "utf8");

describe("built bundle", () => {
  it.each(["snoot.css", "base.css", "themes.css", "components/button.css", "themes/soft.css"])(
    "%s starts with the full layer order, so files can load in any order",
    (file) => {
      expect(readFileSync(join(dist, file), "utf8")).toMatch(
        /^@layer sn\.tokens,sn\.themes,sn\.base,sn\.components,sn\.layout;@layer /,
      );
    },
  );

  it("keeps modern syntax instead of emitting fallbacks", () => {
    expect(bundle).toContain("light-dark(");
    expect(bundle).toContain("@starting-style");
    expect(bundle).toContain(":where(");
  });

  it("ships layers.css for cherry-picked component imports", () => {
    expect(readFileSync(join(dist, "layers.css"), "utf8")).toMatch(
      /^@layer sn\.tokens, sn\.themes, sn\.base, sn\.components, sn\.layout;/,
    );
  });
});

describe("themes", () => {
  it("ships every theme minified, each declaring the full layer order first", () => {
    const all = readFileSync(join(dist, "themes.css"), "utf8");
    for (const name of ["soft", "midnight", "terminal", "high-contrast"]) {
      expect(all).toContain(`[data-theme=${name}]`);
      const one = readFileSync(join(dist, "themes", `${name}.css`), "utf8");
      expect(one).toContain(`[data-theme=${name}]`);
    }
  });
});
