import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const dir = join(import.meta.dirname, "../src/components");
const files = readdirSync(dir).filter((f) => f.endsWith(".css"));

/** Rule selectors: the text before each `{`, minus at-rules and keyframe steps. Multi-line safe. */
function selectors(css: string): string[] {
  const noComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const out: string[] = [];
  for (const chunk of noComments.split("{").slice(0, -1)) {
    const sel = chunk.split(/[;}]/).pop()!.replace(/\s+/g, " ").trim();
    if (sel && !sel.startsWith("@") && !/^(from|to|\d+%)$/.test(sel)) out.push(sel);
  }
  return out;
}

/** Split a selector list on its top-level commas only. */
function parts(selector: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let current = "";
  for (const ch of selector) {
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    if (ch === "," && depth === 0) {
      out.push(current);
      current = "";
    } else current += ch;
  }
  return [...out, current];
}

/**
 * The only layout transitions allowed, each with its reason. Keep this list short: a layout
 * transition reflows every frame.
 */
const layoutTransitions: Record<string, string[]> = {
  // A disclosure must push the content below it; no transform can. Radix, shadcn and MUI all
  // animate height here too.
  "accordion.css": ["block-size"],
};

describe.each(files)("%s", (file) => {
  const css = readFileSync(join(dir, file), "utf8");

  it("sits entirely inside a sn.* cascade layer", () => {
    expect(css).toMatch(/@layer sn\.(components|layout) \{/);
    const before = css.slice(0, css.indexOf("@layer")).replace(/\/\*[\s\S]*?\*\//g, "");
    expect(before.trim()).toBe("");
  });

  it("keeps every selector at zero specificity via :where()", () => {
    for (const sel of selectors(css)) {
      for (const part of parts(sel)) {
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
            // Discrete, like display: lets ::details-content fade out before it hides.
            "content-visibility",
            ...(layoutTransitions[file] ?? []),
          ],
          `${file} transitions ${p}`,
        ).toContain(p);
      }
    }
  });

  it("times every transition with motion tokens", () => {
    const code = css.replace(/\/\*[\s\S]*?\*\//g, "");
    for (const [, body] of code.matchAll(/(?<![\w-])transition:([^;]+);/g)) {
      for (const part of parts(body!)) {
        const t = part.trim();
        const discrete = t.endsWith("allow-discrete");
        expect(t, `${file}: "${t}"`).toMatch(
          discrete
            ? /^[\w-]+ var\(--sn-dur-[\w-]+\) allow-discrete$/
            : /^[\w-]+ var\(--sn-dur-[\w-]+\) var\(--sn-ease-[\w-]+\)$/,
        );
      }
    }
    for (const [, val] of code.matchAll(/transition-duration:([^;]+);/g))
      expect(val!.trim(), `${file}`).toMatch(/^var\(--sn-dur-[\w-]+\)$/);
    for (const [, val] of code.matchAll(/transition-timing-function:([^;]+);/g))
      expect(val!.trim(), `${file}`).toMatch(/^var\(--sn-ease-[\w-]+\)$/);
  });

  it("eases loops with a token or linear", () => {
    for (const [, val] of css.matchAll(/animation:([^;]+);/g)) {
      if (val!.trim() === "none") continue;
      expect(val, `${file}`).toMatch(/var\(--sn-ease-[\w-]+\)| linear /);
    }
  });

  it("moves by the shift tokens, never a literal pixel distance", () => {
    expect(css, `${file}`).not.toMatch(/translate[XY]?\(\s*-?[\d.]+px/);
  });

  it("namespaces every class with sn-", () => {
    const code = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@layer [\w.]+/g, "");
    for (const cls of code.match(/(?<![\w-])\.[a-z][\w-]*/g) ?? []) {
      expect(cls).toMatch(/^\.sn-/);
    }
  });
});
