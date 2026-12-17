/**
 * Token → CSS. Pure and DOM-free: the build uses it for the shipped CSS, and @snootui/core uses it to
 * register themes at runtime, so both produce identical output.
 */

export const PREFIX = "sn";

type TextStyle = { size: number; line: number; weight: number; tracking: string; family: string };

/** A colour: one value for both schemes, or a [light, dark] pair. */
export type ColorValue = string | readonly [string, string];

export type Tokens = {
  color: Record<string, ColorValue>;
  accent: Record<string, ColorValue>;
  radius: Record<string, number>;
  border: Record<string, number>;
  /** A number is a hard offset shadow in --sn-shadow; a string is any box-shadow. */
  shadow: Record<string, number | string>;
  space: readonly number[];
  font: Record<string, string>;
  text: Record<string, TextStyle>;
  control: Record<string, number>;
  motion: {
    duration: Record<string, number>;
    /** out = enter, in = exit, in-out = on-screen moves, snappy = press, bouncy = selection marks. */
    easing: Record<string, string>;
    /** Travel for entering surfaces and hover lifts, in px. */
    shift: Record<string, number>;
    /** Scale of a pressed control. */
    press: number;
  };
  z: Record<string, number>;
};

/** Component tokens: component → token name → CSS value. */
export type ComponentTokens = Record<string, Record<string, string>>;

type DeepPartial<T> = T extends readonly unknown[]
  ? T
  : T extends object
    ? { [K in keyof T]?: DeepPartial<T[K]> }
    : T;

export type ThemeInput = DeepPartial<Tokens> & {
  /** Start from another theme instead of the base. */
  extends?: string;
  /** Lock the theme to one scheme (e.g. a dark-only theme). Default: follow light/dark. */
  colorScheme?: "light" | "dark";
  /** Any --sn-<component>-<name> token; see components.json for the full list. */
  components?: ComponentTokens;
};

const v = (name: string) => `--${PREFIX}-${name}`;
const px = (n: number) => (n === 0 ? "0" : `${n}px`);
const color = (c: ColorValue) =>
  typeof c === "string" ? c : c[0] === c[1] ? c[0] : `light-dark(${c[0]}, ${c[1]})`;

/** Every custom property, in source order. Colours use light-dark() so one declaration covers both themes. */
export function declarations(t: Tokens): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  for (const [k, c] of Object.entries(t.color)) out.push([v(k), color(c)]);
  for (const [k, c] of Object.entries(t.accent)) out.push([v(k), color(c)]);
  for (const [k, n] of Object.entries(t.radius)) out.push([v(`r-${k}`), px(n)]);
  for (const [k, n] of Object.entries(t.border)) out.push([v(`border-${k}`), px(n)]);
  for (const [k, s] of Object.entries(t.shadow)) {
    out.push([
      v(`shadow-${k}`),
      typeof s === "number" ? `${px(s)} ${px(s)} 0 var(${v("shadow")})` : s,
    ]);
  }
  t.space.forEach((n, i) => out.push([v(`space-${i + 1}`), px(n)]));
  for (const [k, f] of Object.entries(t.font)) out.push([v(`font-${k}`), f]);
  for (const [k, s] of Object.entries(t.text)) {
    out.push([
      v(`text-${k}`),
      `${s.weight} ${px(s.size)}/${px(s.line)} var(${v(`font-${s.family}`)})`,
    ]);
    out.push([v(`tracking-${k}`), s.tracking]);
  }
  for (const [k, n] of Object.entries(t.control)) out.push([v(`control-${k}`), px(n)]);
  for (const [k, n] of Object.entries(t.motion.duration)) out.push([v(`dur-${k}`), `${n}ms`]);
  for (const [k, e] of Object.entries(t.motion.easing)) out.push([v(`ease-${k}`), e]);
  for (const [k, n] of Object.entries(t.motion.shift)) out.push([v(`shift-${k}`), px(n)]);
  out.push([v("press-scale"), String(t.motion.press)]);
  for (const [k, n] of Object.entries(t.z)) out.push([v(`z-${k}`), String(n)]);
  return out;
}

const isPlain = (x: unknown): x is Record<string, unknown> =>
  typeof x === "object" && x !== null && !Array.isArray(x);

function merge<T>(base: T, over: unknown): T {
  if (!isPlain(base) || !isPlain(over)) return (over === undefined ? base : over) as T;
  const out: Record<string, unknown> = { ...base };
  for (const [k, val] of Object.entries(over)) out[k] = merge(out[k], val);
  return out as T;
}

/**
 * The full token set and component tokens for a theme: base, then each `extends` ancestor, then
 * the theme. `themes` resolves `extends` names. Throws on unknown names and cycles.
 */
export function resolveTheme(
  base: Tokens,
  input: ThemeInput,
  themes: Record<string, ThemeInput> = {},
): { tokens: Tokens; components: ComponentTokens; colorScheme?: "light" | "dark" } {
  const chain: ThemeInput[] = [];
  const seen = new Set<string>();
  for (let t: ThemeInput | undefined = input; t;) {
    chain.unshift(t);
    const parent: string | undefined = t.extends;
    if (!parent) break;
    if (seen.has(parent)) throw new Error(`theme extends cycle at "${parent}"`);
    seen.add(parent);
    t = themes[parent];
    if (!t) throw new Error(`theme extends unknown theme "${parent}"`);
  }
  let tokens = base;
  let components: ComponentTokens = {};
  let colorScheme: "light" | "dark" | undefined;
  for (const { extends: _e, colorScheme: scheme, components: c, ...rest } of chain) {
    tokens = merge(tokens, rest);
    components = merge(components, c ?? {});
    colorScheme = scheme ?? colorScheme;
  }
  return colorScheme ? { tokens, components, colorScheme } : { tokens, components };
}

const block = (selector: string, lines: string[]) =>
  `  ${selector} {\n${lines.map((l) => `    ${l}`).join("\n")}\n  }\n`;

/**
 * The base stylesheet: every token on :root, plus the light/dark switch. `data-theme="default"`
 * restores the base inside a themed subtree.
 */
export function toCss(base: Tokens): string {
  const body = declarations(base).map(([k, val]) => `${k}: ${val};`);
  const zero = Object.keys(base.motion.duration).map((k) => `${v(`dur-${k}`)}: 0ms;`);
  return `/* GENERATED by @snootui/tokens. Do not edit. */
@layer sn.tokens {
${block(':root,\n  [data-theme="default"]', [...body, "color-scheme: light dark;"])}  /* Force a scheme on any subtree. light-dark() follows color-scheme, so this is the whole switch. */
  [data-color-scheme="light"] { color-scheme: light; }
  [data-color-scheme="dark"] { color-scheme: dark; }
  @media (prefers-reduced-motion: reduce) {
  ${block(":root", zero).trimEnd()}
  }
}
`;
}

export const themeSelector = (name: string) => `[data-theme="${name.replace(/["\\]/g, "\\$&")}"]`;

const NAME = /^[\w-]+$/;

/**
 * True when `value` stays inside one declaration: no `;`, braces, `<`, backslash, comment or
 * line break that could end it, and brackets and quotes that balance. Theme input may come from
 * users (a tenant's palette, a theme editor), so anything that could close the block and add
 * rules of its own is refused.
 */
export function isSafeValue(value: string): boolean {
  if (/[;{}<>\\\n\r\f]|\/\*/.test(value)) return false;
  const open: string[] = [];
  let quote = "";
  for (const ch of value) {
    if (quote) {
      if (ch === quote) quote = "";
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === "(" || ch === "[") open.push(ch === "(" ? ")" : "]");
    else if ((ch === ")" || ch === "]") && open.pop() !== ch) return false;
  }
  return !quote && open.length === 0;
}

function checked(prop: string, value: string): string {
  if (!/^--[\w-]+$/.test(prop)) throw new Error(`theme token name not allowed: "${prop}"`);
  if (!isSafeValue(value)) throw new Error(`theme value not allowed for ${prop}: "${value}"`);
  return `${prop}: ${value};`;
}

/**
 * CSS for one theme, scoped to [data-theme="name"] so it applies to any subtree and nests.
 * Emits only what differs from the base, plus every derived token (one whose value uses var()),
 * because a derived token computed on :root would not see the theme's new inputs.
 * Throws on a name other than letters, digits, `_` and `-`, and on any value that could break
 * out of its declaration (see isSafeValue).
 */
export function themeCss(
  name: string,
  input: ThemeInput,
  base: Tokens,
  themes: Record<string, ThemeInput> = {},
): string {
  if (!NAME.test(name)) throw new Error(`theme name not allowed: "${name}"`);
  const { tokens, components, colorScheme } = resolveTheme(base, input, themes);
  const baseMap = new Map(declarations(base));
  const lines: string[] = [];
  for (const [k, val] of declarations(tokens)) {
    if (baseMap.get(k) !== val || val.includes("var(")) lines.push(checked(k, val));
  }
  for (const [component, entries] of Object.entries(components)) {
    for (const [k, val] of Object.entries(entries))
      lines.push(checked(v(`${component}-${k}`), String(val)));
  }
  if (colorScheme === "light" || colorScheme === "dark")
    lines.push(`color-scheme: ${colorScheme};`);
  else if (colorScheme) throw new Error(`theme colorScheme not allowed: "${String(colorScheme)}"`);
  // A theme's durations would otherwise beat the base layer's reduced-motion zeros.
  const durations = lines.filter((l) => l.startsWith(`${v("dur-")}`) && !l.endsWith(" 0ms;"));
  const reduced = durations.length
    ? `  @media (prefers-reduced-motion: reduce) {\n  ${block(
        themeSelector(name),
        durations.map((l) => l.replace(/:.*/, ": 0ms;")),
      ).trimEnd()}\n  }\n`
    : "";
  return `@layer sn.themes {\n${block(themeSelector(name), lines)}${reduced}}\n`;
}
