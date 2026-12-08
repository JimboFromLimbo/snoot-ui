/**
 * Size budget gate. Usage: node scripts/size.ts <file>:<max brotli bytes> ...
 * Paths are relative to the cwd (turbo runs it from each package). Fails the run on any overage,
 * so a regression is caught in the PR that causes it.
 */
import { readFileSync } from "node:fs";
import { relative } from "node:path";
import { brotliCompressSync, gzipSync } from "node:zlib";

let failed = false;
for (const arg of process.argv.slice(2)) {
  const [file, budgetText] = arg.split(":");
  if (!file || !budgetText) throw new Error(`bad argument "${arg}", want <file>:<bytes>`);
  const budget = Number(budgetText);
  const raw = readFileSync(file);
  const br = brotliCompressSync(raw).length;
  const gz = gzipSync(raw, { level: 9 }).length;
  const ok = br <= budget;
  failed ||= !ok;
  console.log(
    `${ok ? "ok  " : "FAIL"} ${relative(process.cwd(), file).padEnd(36)} ${String(raw.length).padStart(7)} B raw ${String(gz).padStart(6)} B gz ${String(br).padStart(6)} B br  (budget ${budget} B br)`,
  );
}
if (failed) process.exit(1);
