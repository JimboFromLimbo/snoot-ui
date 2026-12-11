import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const dir = join(import.meta.dirname, "../src/components");
const files = readdirSync(dir).filter((f) => f.endsWith(".css"));

/** Selector lines: lines opening a rule block that are not at-rules or keyframe steps. */
function selectors(css: string): string[] {
  const noComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const out: string[] = [];
  let current = "";
  for (const line of noComments.split("\n")) {
    const t = line.trim();
    if (!t) continue;
    if (t.endsWith(",")) {
      current += t + " ";
      continue;
    }
    if (t.endsWith("{")) {
      const sel = (current + t.slice(0, -1)).trim();
      if (!sel.startsWith("@") && !/^(from|to|\d+%)$/.test(sel)) out.push(sel);
    }
    current = "";
  }
  return out;
}

describe.each(files)("%s", (file) => {
  const css = readFileSync(join(dir, file), "utf8");

  it("sits entirely inside a sn.* cascade layer", () => {
    expect(css).toMatch(/@layer sn\.(components|layout) \{/);
    const before = css.slice(0, css.indexOf("@layer")).replace(/\/\*[\s\S]*?\*\//g, "");
    expect(before.trim()).toBe("");
  });

  it("keeps every selector at zero specificity via :where()", () => {
    for (const sel of selectors(css)) {
      for (const part of sel.split(/,(?![^(]*\))/)) {
        expect(part.trim(), `${file}: "${part.trim()}"`).toMatch(/^:where\(/);
      }
    }
  });

  it("animates only compositor-friendly properties", () => {
    const transitions = css.match(/transition:[^;]+;/g) ?? [];
    for (const t of transitions) {
      const props = t
        .replace("transition:", "")
        .split(",")
        .map((p) => p.trim().split(/\s+/)[0]);
      for (const p of props) {
        expect(
          [
            "transform",
            "translate",
            "opacity",
            "box-shadow",
            "background-color",
            "overlay",
            "display",
          ],
          `${file} transitions ${p}`,
        ).toContain(p);
      }
    }
  });

  it("namespaces every class with sn-", () => {
    const code = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@layer [\w.]+/g, "");
    for (const cls of code.match(/(?<![\w-])\.[a-z][\w-]*/g) ?? []) {
      expect(cls).toMatch(/^\.sn-/);
    }
  });
});
