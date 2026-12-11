import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { transform } from "lightningcss";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "src");
const dist = join(root, "dist");
mkdirSync(join(dist, "components"), { recursive: true });
mkdirSync(join(dist, "themes"), { recursive: true });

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
export const LAYERS = "@layer sn.tokens, sn.themes, sn.base, sn.components, sn.layout;\n";

/**
 * Minify, then put the full layer order statement first. Prepending after minifying matters:
 * lightningcss trims order statements to the layers a file uses, but every file must declare the
 * full order so the stylesheets can load in any order and still cascade the same way.
 */
function min(filename: string, code: string): string {
  const out = transform({
    filename,
    code: Buffer.from(code),
    minify: true,
    targets,
  }).code.toString();
  return LAYERS.trim().replace(/, /g, ",") + out;
}

const tokensCss = readFileSync(
  fileURLToPath(import.meta.resolve("@snootui/tokens/tokens.css")),
  "utf8",
);
const base = readFileSync(join(src, "base.css"), "utf8");
const components = readdirSync(join(src, "components"))
  .filter((f) => f.endsWith(".css"))
  .sort();

const parts = [tokensCss, base];
for (const file of components) {
  const css = readFileSync(join(src, "components", file), "utf8");
  parts.push(css);
  // Per-component files for cherry-picking. Include layers.css once, then only what you use.
  writeFileSync(join(dist, "components", file), min(file, css));
}

writeFileSync(join(dist, "layers.css"), LAYERS);
writeFileSync(join(dist, "base.css"), min("base.css", tokensCss + base));
writeFileSync(join(dist, "snoot.css"), min("snoot.css", parts.join("\n")));
// Themes are opt-in: snoot.css carries only the default. Load themes.css for all, or one file each.
const themesDir = dirname(fileURLToPath(import.meta.resolve("@snootui/tokens/themes.css")));
const themeFiles = readdirSync(join(themesDir, "themes")).filter((f) => f.endsWith(".css"));
for (const file of themeFiles) {
  const css = readFileSync(join(themesDir, "themes", file), "utf8");
  writeFileSync(join(dist, "themes", file), min(file, css));
}
writeFileSync(
  join(dist, "themes.css"),
  min("themes.css", readFileSync(join(themesDir, "themes.css"), "utf8")),
);
console.log(`css built: ${components.length} components, ${themeFiles.length} themes`);
