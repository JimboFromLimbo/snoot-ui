import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { type Tokens, toCss, toJs } from "./emit.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { $description: _, ...tokens } = JSON.parse(
  readFileSync(join(root, "src/tokens.json"), "utf8"),
) as Tokens & { $description: string };

const dist = join(root, "dist");
mkdirSync(dist, { recursive: true });
const { js, dts } = toJs(tokens);
writeFileSync(join(dist, "tokens.css"), toCss(tokens));
writeFileSync(join(dist, "index.js"), js);
writeFileSync(join(dist, "index.d.ts"), dts);
console.log("tokens built");
