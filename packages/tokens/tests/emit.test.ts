import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  type ThemeInput,
  type Tokens,
  declarations,
  isSafeValue,
  resolveTheme,
  themeCss,
  toCss,
} from "../src/emit.ts";

const src = join(import.meta.dirname, "../src");
const read = <T>(file: string): T => {
  const { $description: _, ...rest } = JSON.parse(readFileSync(join(src, file), "utf8"));
  return rest as T;
};
const base = read<Tokens>("tokens.json");
const components = read<Record<string, Record<string, string>>>("components.json");
const themes = Object.fromEntries(
  readdirSync(join(src, "themes")).map((f) => [
    f.replace(".json", ""),
    read<ThemeInput>(`themes/${f}`),
  ]),
);

describe("base tokens", () => {
  it("emits one declaration per colour using light-dark only when schemes differ", () => {
    const map = new Map(declarations(base));
    expect(map.get("--sn-surface")).toBe("light-dark(#FFF7E8, #15130F)");
    expect(map.get("--sn-fg-3")).toBe("light-dark(#70695D, #90887A)");
    expect(map.get("--sn-violet")).toBe("#5A3CF2");
  });

  it("never emits a duplicate custom property", () => {
    const names = declarations(base).map(([k]) => k);
    expect(new Set(names).size).toBe(names.length);
  });

  it("wraps everything in the sn.tokens layer and switches scheme by attribute", () => {
    const css = toCss(base);
    expect(css).toMatch(/^\/\*.*\*\/\n@layer sn\.tokens \{/);
    expect(css).toContain('[data-color-scheme="dark"] { color-scheme: dark; }');
    expect(css).toContain("--sn-dur-base: 0ms");
    expect(css).toContain(':root,\n  [data-theme="default"] {');
  });
});

describe("themes", () => {
  it("merges deeply: a theme changes one text property and keeps the rest", () => {
    const { tokens } = resolveTheme(base, { text: { body: { size: 18 } } });
    expect(tokens.text["body"]).toMatchObject({ size: 18, line: 24, weight: 400 });
  });

  it("follows extends chains, nearest wins", () => {
    const { tokens, colorScheme, components: c } = resolveTheme(base, themes["midnight"]!, themes);
    expect(tokens.radius["s"]).toBe(10); // from soft
    expect(tokens.radius["m"]).toBe(16); // midnight overrides soft
    expect(colorScheme).toBe("dark");
    expect(c["segmented"]?.["selected-bg"]).toBe("var(--sn-raised)"); // inherited component token
  });

  it("rejects unknown parents and cycles", () => {
    expect(() => resolveTheme(base, { extends: "nope" })).toThrow(/unknown theme "nope"/);
    expect(() => resolveTheme(base, { extends: "a" }, { a: { extends: "a" } })).toThrow(/cycle/);
  });

  it("emits only changes plus derived tokens, scoped so themes nest", () => {
    const css = themeCss("brand", { accent: { primary: "#FF0000" } }, base);
    expect(css).toContain('[data-theme="brand"] {');
    expect(css).toContain("--sn-primary: #FF0000;");
    expect(css).not.toContain("--sn-surface:"); // unchanged
    expect(css).toContain("--sn-shadow-m: 4px 4px 0 var(--sn-shadow);"); // derived: re-resolved in scope
  });

  it("accepts string shadows and single-value colours", () => {
    const css = themeCss("x", { shadow: { m: "0 2px 8px red" }, color: { fg: "#123456" } }, base);
    expect(css).toContain("--sn-shadow-m: 0 2px 8px red;");
    expect(css).toContain("--sn-fg: #123456;");
  });

  it("emits motion roles: enter/exit easings, travel and press scale", () => {
    const css = toCss(base);
    for (const name of [
      "--sn-ease-in:",
      "--sn-ease-in-out:",
      "--sn-shift-s: 4px",
      "--sn-press-scale:",
    ])
      expect(css).toContain(name);
  });

  it("keeps reduced motion when a theme sets durations", () => {
    const css = themeCss("slow", { motion: { duration: { base: 600 } } }, base);
    expect(css).toMatch(/prefers-reduced-motion: reduce[\s\S]*--sn-dur-base: 0ms;/);
  });

  it("refuses theme names outside [\\w-]", () => {
    for (const name of ['a"b', "a b", "a\nb", "a]{}"]) {
      expect(() => themeCss(name, {}, base)).toThrow(/theme name/);
    }
    expect(themeCss("my-theme_2", {}, base)).toContain('[data-theme="my-theme_2"]');
  });

  it("refuses values that could break out of their declaration", () => {
    const evil = "red; } body { background: url(https://x) } x {";
    expect(() => themeCss("t", { accent: { primary: evil } }, base)).toThrow(/value not allowed/);
    expect(() => themeCss("t", { components: { button: { pad: "1px}" } } }, base)).toThrow(
      /value not allowed/,
    );
    expect(() => themeCss("t", { components: { "a:b": { c: "1px" } } }, base)).toThrow(
      /token name/,
    );
    expect(() =>
      themeCss("t", { accent: { "x: red; } y {": "red" } } as unknown as ThemeInput, base),
    ).toThrow(/token name/);
    expect(() =>
      themeCss("t", { radius: { m: "1; } a {" } } as unknown as ThemeInput, base),
    ).toThrow(/value not allowed/);
    expect(() =>
      themeCss("t", { colorScheme: "dark; } a {" } as unknown as ThemeInput, base),
    ).toThrow(/colorScheme/);
  });

  it.each([
    ["#fff", true],
    ["light-dark(#fff, #000)", true],
    ['"Inter", system-ui, sans-serif', true],
    ["0 4px 14px var(--sn-shadow)", true],
    ["cubic-bezier(0.2, 0, 0, 1)", true],
    ["red;", false],
    ["red}", false],
    ["a{", false],
    ["</style>", false],
    ["\\7d", false],
    ["red /* x", false],
    ["a\nb", false],
    ["var(--x", false],
    ["calc(1px))", false],
    ['"unclosed', false],
    ["[a)", false],
  ])("isSafeValue(%j) is %s", (value, ok) => {
    expect(isSafeValue(value)).toBe(ok);
  });

  it.each(Object.keys(themes))("%s only names tokens and components that exist", (name) => {
    const theme = themes[name]!;
    const known = new Set(declarations(base).map(([k]) => k));
    const { tokens, components: c } = resolveTheme(base, theme, themes);
    for (const [k] of declarations(tokens)) expect(known, `${name}: ${k}`).toContain(k);
    for (const [component, entries] of Object.entries(c)) {
      expect(components, `${name}: component ${component}`).toHaveProperty([component]);
      for (const k of Object.keys(entries)) {
        expect(components[component], `${name}: ${component}.${k}`).toHaveProperty([k]);
      }
    }
  });
});
