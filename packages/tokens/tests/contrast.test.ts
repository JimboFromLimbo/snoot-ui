import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { type ColorValue, type ThemeInput, type Tokens, resolveTheme } from "../src/emit.ts";

/**
 * WCAG contrast for every theme in both schemes: text 4.5:1 (1.4.3), UI parts people must
 * see to use a control 3:1 (1.4.11). Only hex colours are checked; rgb() shadows are skipped.
 */
const src = join(import.meta.dirname, "../src");
const read = <T>(file: string): T => {
  const { $description: _, ...rest } = JSON.parse(readFileSync(join(src, file), "utf8"));
  return rest as T;
};
const base = read<Tokens>("tokens.json");
const themes = Object.fromEntries(
  readdirSync(join(src, "themes")).map((f) => [
    f.replace(".json", ""),
    read<ThemeInput>(`themes/${f}`),
  ]),
);

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const ratio = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

const pick = (c: ColorValue | undefined, scheme: 0 | 1) =>
  c === undefined ? undefined : typeof c === "string" ? c : c[scheme];

/** [foreground, background, minimum] */
const pairs: Array<[string, string, number]> = [
  ["fg", "surface", 4.5],
  ["fg-2", "surface", 4.5],
  ["fg-2", "surface-2", 4.5],
  ["fg-3", "surface", 4.5],
  ["fg-3", "surface-2", 4.5],
  ["fg-3", "raised", 4.5],
  ["negative", "surface", 4.5],
  ["negative", "negative-fill", 4.5],
  ["positive", "ok-fill", 4.5],
  ["on-violet", "violet", 4.5],
  ["line-control", "surface", 3],
  ["focus", "surface", 3],
  ["focus", "raised", 3],
];

const schemes = (t: ThemeInput) =>
  t.colorScheme === "dark"
    ? [1 as const]
    : t.colorScheme === "light"
      ? [0 as const]
      : ([0, 1] as const);

const cases = [
  ["base", base, [0, 1] as const] as const,
  ...Object.entries(themes).map(([name, input]) => {
    const { tokens } = resolveTheme(base, input, themes);
    return [name, tokens, schemes(input)] as const;
  }),
];

describe.each(cases)("%s", (_name, tokens, modes) => {
  for (const scheme of modes) {
    it.each(pairs)(`${scheme ? "dark" : "light"}: %s on %s ≥ %s:1`, (fg, bg, min) => {
      const a = pick(tokens.color[fg] ?? tokens.accent[fg], scheme);
      const b = pick(tokens.color[bg] ?? tokens.accent[bg], scheme);
      if (!a?.startsWith("#") || !b?.startsWith("#")) return;
      expect(ratio(a, b)).toBeGreaterThanOrEqual(min);
    });
  }
});
