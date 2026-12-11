import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

/**
 * The contract between @snootui/tokens components.json (what themes may set, with types) and the CSS
 * (what is actually read). Every manifest token must be read with exactly its documented default,
 * and the CSS must not read a component token the manifest does not declare.
 */
const { $description: _, ...manifest } = JSON.parse(
  readFileSync(createRequire(import.meta.url).resolve("@snootui/tokens/components.json"), "utf8"),
) as Record<string, Record<string, string>>;

const src = join(import.meta.dirname, "../src");
const css = [
  readFileSync(join(src, "base.css"), "utf8"),
  ...readdirSync(join(src, "components")).map((f) =>
    readFileSync(join(src, "components", f), "utf8"),
  ),
]
  .join("\n")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/\s+/g, " ");

/** var(--sn-x, fallback) with balanced parentheses in the fallback. */
function reads(): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>();
  const re = /var\(\s*(--sn-[\w-]+)\s*,\s*/g;
  for (let m = re.exec(css); m; m = re.exec(css)) {
    let depth = 1;
    let i = re.lastIndex;
    for (; i < css.length && depth > 0; i++) {
      if (css[i] === "(") depth++;
      else if (css[i] === ")") depth--;
    }
    const fallback = css.slice(re.lastIndex, i - 1).trim();
    const set = out.get(m[1]!) ?? new Set();
    set.add(fallback);
    out.set(m[1]!, set);
  }
  return out;
}

const read = reads();
const declared = new Map<string, string>(
  Object.entries(manifest).flatMap(([c, entries]) =>
    Object.entries(entries).map(([k, v]) => [`--sn-${c}-${k}`, v.replace(/\s+/g, " ")] as const),
  ),
);

describe("component tokens", () => {
  it.each([...declared])("%s is read with default %s", (name, fallback) => {
    expect(read.has(name), `${name} is never read`).toBe(true);
    expect([...read.get(name)!]).toEqual([fallback]);
  });

  it("CSS reads no undeclared component token", () => {
    const components = Object.keys(manifest);
    const undeclared = [...read.keys()].filter(
      (name) => components.some((c) => name.startsWith(`--sn-${c}-`)) && !declared.has(name),
    );
    expect(undeclared).toEqual([]);
  });
});
