/** Aggregates trial records into the numbers a report (or a blog chart) needs. */
import type { Issues } from "./grade.ts";

export type Usage = { input: number; cacheWrite: number; cacheRead: number; output: number };
export type TrialRecord = {
  model: string;
  context: string;
  task: string;
  trial: number;
  error?: string;
  stopReason?: string | null;
  turns: number;
  toolCalls: string[];
  usage: Usage;
  costUsd: number | null;
  latencyMs: number;
  /** Fraction of the task's checks that pass. */
  score: number;
  failed: string[];
  /** Hallucinations and broken wiring (grade.ts errorCount). */
  errors: number;
  issues?: Issues;
  html?: string;
};

export type Row = {
  model: string;
  context: string;
  trials: number;
  failures: number;
  /** Mean fraction of checks passed. */
  score: number;
  /** Share of trials that passed every check with zero hallucinations or broken references. */
  perfect: number;
  /** Mean hallucinations / broken references per trial. */
  errors: number;
  /** Mean tokens read per trial, cached or not: what the context really costs the model. */
  inputTokens: number;
  outputTokens: number;
  costUsd: number | null;
  /** Total cost divided by perfect trials: the headline efficiency number. */
  costPerPerfect: number | null;
  latencyMs: number;
  turns: number;
  /** Mean score per task. */
  tasks: Record<string, number>;
  /** Most common hallucinated classes/attributes/values, for the write-up. */
  topErrors: [string, number][];
};

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

export function summarize(records: TrialRecord[]): Row[] {
  const groups = new Map<string, TrialRecord[]>();
  for (const r of records) {
    const key = `${r.model}\0${r.context}`;
    groups.set(key, [...(groups.get(key) ?? []), r]);
  }
  return [...groups.values()].map((rs) => {
    const ok = rs.filter((r) => !r.error);
    const perfect = ok.filter((r) => r.score === 1 && r.errors === 0).length;
    const costs = rs.map((r) => r.costUsd);
    const cost = costs.every((c) => c !== null) ? costs.reduce((a, b) => a! + b!, 0)! : null;
    const tasks: Record<string, number> = {};
    for (const id of new Set(rs.map((r) => r.task)))
      tasks[id] = mean(rs.filter((r) => r.task === id).map((r) => r.score));
    const errs = new Map<string, number>();
    for (const r of ok)
      if (r.issues)
        for (const e of [
          ...r.issues.unknownClasses,
          ...r.issues.unknownAttrs,
          ...r.issues.invalidValues,
          ...r.issues.unknownImports,
        ])
          errs.set(e, (errs.get(e) ?? 0) + 1);
    return {
      model: rs[0]!.model,
      context: rs[0]!.context,
      trials: rs.length,
      failures: rs.length - ok.length,
      score: mean(rs.map((r) => r.score)),
      perfect: perfect / rs.length,
      errors: mean(ok.map((r) => r.errors)),
      inputTokens: Math.round(
        mean(rs.map((r) => r.usage.input + r.usage.cacheWrite + r.usage.cacheRead)),
      ),
      outputTokens: Math.round(mean(rs.map((r) => r.usage.output))),
      costUsd: cost === null ? null : cost / rs.length,
      costPerPerfect: cost === null || !perfect ? null : cost / perfect,
      latencyMs: Math.round(mean(rs.map((r) => r.latencyMs))),
      turns: mean(rs.map((r) => r.turns)),
      tasks,
      topErrors: [...errs].sort((a, b) => b[1] - a[1]).slice(0, 5),
    };
  });
}

const pct = (x: number) => `${Math.round(x * 100)}%`;
const usd = (x: number | null) => (x === null ? "—" : `$${x.toFixed(3)}`);
const num = (x: number) => x.toLocaleString("en");

export function summaryTable(rows: Row[]): string {
  const head =
    "| Model | Context | Score | Perfect | Errors/trial | Input tok | Output tok | $/trial | $/perfect | Latency | Turns |";
  const sep = "|---|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|";
  const body = rows.map(
    (r) =>
      `| ${r.model} | ${r.context} | ${pct(r.score)} | ${pct(r.perfect)} | ${r.errors.toFixed(1)} | ${num(r.inputTokens)} | ${num(r.outputTokens)} | ${usd(r.costUsd)} | ${usd(r.costPerPerfect)} | ${(r.latencyMs / 1000).toFixed(1)}s | ${r.turns.toFixed(1)} |`,
  );
  return [head, sep, ...body].join("\n");
}

/** One row per task: there are many tasks and few model × context pairs. */
export function taskTable(rows: Row[]): string {
  const ids = [...new Set(rows.flatMap((r) => Object.keys(r.tasks)))];
  const head = `| Task | ${rows.map((r) => `${r.model} · ${r.context}`).join(" | ")} |`;
  const sep = `|---|${rows.map(() => "--:").join("|")}|`;
  const body = ids.map(
    (id) => `| ${id} | ${rows.map((r) => (id in r.tasks ? pct(r.tasks[id]!) : "—")).join(" | ")} |`,
  );
  return [head, sep, ...body].join("\n");
}

export function printSummary(rows: Row[]) {
  console.log(`\n${summaryTable(rows)}\n\n${taskTable(rows)}`);
  for (const r of rows)
    if (r.topErrors.length)
      console.log(
        `\n${r.model} · ${r.context} most common errors: ${r.topErrors.map(([e, n]) => `${e} ×${n}`).join(", ")}`,
      );
}
