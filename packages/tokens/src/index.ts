import { base, componentDefaults, themes } from "./generated/data.js";
import { declarations, PREFIX } from "./emit.js";

export {
  declarations,
  resolveTheme,
  themeCss,
  themeSelector,
  toCss,
  PREFIX,
  type ColorValue,
  type ComponentTokens,
  type ThemeInput as LooseThemeInput,
  type Tokens,
} from "./emit.js";

/** The base (default) token set. */
export const tokens = base;
/** Themes shipped with the library, by name. Each is a partial override of the base. */
export const builtInThemes = themes;
/** Every component token and its default value. */
export const components = componentDefaults;

type Base = typeof base;
type Defaults = typeof componentDefaults;
type ColorIn = string | readonly [light: string, dark: string];

/** A theme, typed against the real token and component names so typos fail to compile. */
export type ThemeInput = {
  extends?: string;
  colorScheme?: "light" | "dark";
  color?: { [K in keyof Base["color"]]?: ColorIn };
  accent?: { [K in keyof Base["accent"]]?: ColorIn };
  radius?: { [K in keyof Base["radius"]]?: number };
  border?: { [K in keyof Base["border"]]?: number };
  shadow?: { [K in keyof Base["shadow"]]?: number | string };
  space?: readonly number[];
  font?: { [K in keyof Base["font"]]?: string };
  text?: {
    [K in keyof Base["text"]]?: Partial<{
      size: number;
      line: number;
      weight: number;
      tracking: string;
      family: keyof Base["font"];
    }>;
  };
  control?: { [K in keyof Base["control"]]?: number };
  motion?: {
    duration?: { [K in keyof Base["motion"]["duration"]]?: number };
    easing?: { [K in keyof Base["motion"]["easing"]]?: string };
    shift?: { [K in keyof Base["motion"]["shift"]]?: number };
    press?: number;
  };
  z?: { [K in keyof Base["z"]]?: number };
  components?: { [C in keyof Defaults]?: { [K in keyof Defaults[C]]?: string } };
};

/** Identity helper for type-checked theme objects: `const brand = defineTheme({...})`. */
export const defineTheme = <T extends ThemeInput>(theme: T): T => theme;

export type BuiltInTheme = keyof typeof themes;

type ComponentVar = {
  [C in keyof Defaults]: `${C & string}-${keyof Defaults[C] & string}`;
}[keyof Defaults];

/** Every global token as a custom property name, e.g. "--sn-surface". */
export const cssVars: readonly string[] = declarations(base as never).map(([k]) => k);

/** `var(--sn-name)` for a token. Component token names autocomplete. */
export const cssVar = <N extends ComponentVar | (string & {})>(name: N) =>
  `var(--${PREFIX}-${name})` as const;
