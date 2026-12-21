import { execFileSync } from "node:child_process";
import { ROOT } from "./corpus.ts";

const git = (...args: string[]) =>
  execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim();

/** Which library this result measured: results are only comparable alongside their commit. */
export function gitMeta() {
  return {
    date: new Date().toISOString(),
    sha: git("rev-parse", "--short", "HEAD"),
    subject: git("log", "-1", "--format=%s"),
    // The bench's own results don't make the library dirty.
    dirty: git("status", "--porcelain", "--", ".", ":!bench/results").length > 0,
  };
}

export const stamp = (m: { date: string; sha: string }) =>
  `${m.date.slice(0, 19).replace(/[:T]/g, "-")}-${m.sha}`;
