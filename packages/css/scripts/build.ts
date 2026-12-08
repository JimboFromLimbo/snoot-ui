import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { transform } from "lightningcss";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "src");
const dist = join(root, "dist");
mkdirSync(join(dist, "components"), { recursive: true });

/**
 * Evergreen browsers from roughly mid-2024 (light-dark, :has, @starting-style, popover).
 * Raising these never adds bytes; lowering them makes lightningcss emit fallbacks.
 */
const v = (major: number, minor = 0) => (major << 16) | (minor << 8);
const targets = {
  chrome: v(123),
  edge: v(123),
  firefox: v(120),
  safari: v(17, 5),
  ios_saf: v(17, 5),
};

/** Order matters: later layers win. Apps' own unlayered CSS beats all of them. */
export const LAYERS = "@layer ui.tokens, ui.base, ui.components, ui.layout;\n";

function min(filename: string, code: string): string {
  return transform({ filename, code: Buffer.from(code), minify: true, targets }).code.toString();
}

const tokensCss = readFileSync(fileURLToPath(import.meta.resolve("@ui/tokens/tokens.css")), "utf8");
const base = readFileSync(join(src, "base.css"), "utf8");
const components = readdirSync(join(src, "components"))
  .filter((f) => f.endsWith(".css"))
  .sort();

const parts = [LAYERS, tokensCss, base];
for (const file of components) {
  const css = readFileSync(join(src, "components", file), "utf8");
  parts.push(css);
  // Per-component files for cherry-picking. Include layers.css once, then only what you use.
  writeFileSync(join(dist, "components", file), min(file, css));
}

writeFileSync(join(dist, "layers.css"), LAYERS);
writeFileSync(join(dist, "base.css"), min("base.css", LAYERS + tokensCss + base));
writeFileSync(join(dist, "ui.css"), min("ui.css", parts.join("\n")));
console.log(`css built: ${components.length} components`);
