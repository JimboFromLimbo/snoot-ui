/**
 * What a consumer actually pays: bundle each entry from dist/ with esbuild (minified, tree-shaken,
 * as an app bundler would), then hand the output to the size gate.
 * Usage (from a package): node ../../scripts/bundle-size.ts <entry in dist>:<max brotli bytes> ...
 */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { buildSync } from "esbuild";

const out = join(process.cwd(), "node_modules/.size");
mkdirSync(out, { recursive: true });
const args: string[] = [];
for (const arg of process.argv.slice(2)) {
  const [entry, budget] = arg.split(":");
  if (!entry || !budget) throw new Error(`bad argument "${arg}", want <entry>:<bytes>`);
  const outfile = join(out, entry);
  buildSync({
    entryPoints: [join("dist", entry)],
    bundle: true,
    minify: true,
    format: "esm",
    outfile,
    external: ["react", "react-dom", "react/jsx-runtime"],
    logLevel: "error",
  });
  args.push(`${outfile}:${budget}`);
}
execFileSync(process.execPath, [join(import.meta.dirname, "size.ts"), ...args], {
  stdio: "inherit",
});
