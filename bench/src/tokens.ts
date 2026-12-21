/**
 * Token counts. Exact counts come from Claude's count_tokens endpoint (free, needs credentials)
 * and are cached on disk by content hash, so reruns are instant and offline. Without
 * credentials every count is an estimate, and the report says so.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import Anthropic from "@anthropic-ai/sdk";
import { path } from "./corpus.ts";

export const COUNT_MODEL = process.env.BENCH_COUNT_MODEL ?? "claude-opus-5-5";
const CACHE = path("bench/.cache/tokens.json");

let cache: Record<string, number> | undefined;
const load = () =>
  (cache ??= existsSync(CACHE)
    ? (JSON.parse(readFileSync(CACHE, "utf8")) as Record<string, number>)
    : {});
const save = () => {
  mkdirSync(path("bench/.cache"), { recursive: true });
  writeFileSync(CACHE, JSON.stringify(load()));
};

/** Roughly 3.6 characters per token for code and markup on Claude's tokenizer. Calibrate with --exact. */
const estimate = (s: string) => Math.ceil(s.length / 3.6);

export type Counter = { exact: boolean; count: (s: string) => Promise<number> };

/** The counter to use: exact when credentials work, an estimate otherwise. */
export async function counter(wantExact: boolean): Promise<Counter> {
  if (!wantExact) return { exact: false, count: async (s) => estimate(s) };
  const client = new Anthropic();
  const raw = async (s: string) =>
    (
      await client.messages.countTokens({
        model: COUNT_MODEL,
        messages: [{ role: "user", content: s }],
      })
    ).input_tokens;
  // Every request carries a few tokens of framing; measure it once and subtract it.
  const overhead = (await raw("x")) - 1;
  return {
    exact: true,
    count: async (s) => {
      if (!s) return 0;
      const key = createHash("sha256").update(COUNT_MODEL).update("\0").update(s).digest("hex");
      const hit = load()[key];
      if (hit !== undefined) return hit;
      const n = Math.max(0, (await raw(s)) - overhead);
      load()[key] = n;
      save();
      return n;
    },
  };
}
