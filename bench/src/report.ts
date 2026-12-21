/**
 * The blog-ready report: every saved static and live result, oldest first, as Markdown tables.
 * Written to bench/results/REPORT.md.
 *
 *   pnpm --filter @snootui/bench report
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { path } from "./corpus.ts";
import { summaryTable, taskTable, type Row } from "./summary.ts";

const load = <T>(dir: string): T[] =>
  existsSync(path(dir))
    ? readdirSync(path(dir))
        .filter((f) => f.endsWith(".json"))
        .sort()
        .map((f) => JSON.parse(readFileSync(path(dir, f), "utf8")) as T)
    : [];

type Meta = { date: string; sha: string; subject: string; dirty: boolean };
type Static = {
  meta: Meta & { tokenizer: string };
  contexts: Record<string, { available: boolean; tokens: number | null }>;
  learnOneComponent: { markdown: { mean: number }; builtHtml: { mean: number } | null };
  writeMarkup: { examples: { total: number; mean: number } };
  vocabulary: { classes: number; dataAttributes: number; attributeValues: number };
  artifacts: Record<string, string | null>;
};
type Run = {
  meta: Meta;
  config: { trials: number; effort: string; split: string; tasks: string[] };
  summary: Row[];
};

const statics = load<Static>("bench/results/static");
const runs = load<Run>("bench/results/runs");
const num = (n: number | null | undefined) =>
  n === null || n === undefined ? "—" : n.toLocaleString("en");
const at = (m: Meta) => `${m.date.slice(0, 10)} \`${m.sha}${m.dirty ? "+" : ""}\``;

const out = [
  "# snoot/ui AI benchmark report",
  "",
  `Generated ${new Date().toISOString().slice(0, 10)} from ${statics.length} static and ${runs.length} live result(s).`,
  "",
];

if (statics.length) {
  const ids = [...new Set(statics.flatMap((s) => Object.keys(s.contexts)))];
  out.push(
    "## Static metrics over time",
    "",
    "Tokens to load each context up front, to read one component's docs, and to write the reference markup. Lower is cheaper; `—` means not shipped.",
    "",
    `| Commit | Tokenizer | ${ids.join(" | ")} | Learn 1 (md) | Learn 1 (html) | Markup total | Classes | Attrs | Values | AI artifacts |`,
    `|---|---|${ids.map(() => "--:").join("|")}|--:|--:|--:|--:|--:|--:|---|`,
    ...statics.map(
      (s) =>
        `| ${at(s.meta)} ${s.meta.subject} | ${s.meta.tokenizer.startsWith("count") ? "exact" : "est."} | ${ids.map((id) => num(s.contexts[id]?.tokens)).join(" | ")} | ${num(s.learnOneComponent.markdown.mean)} | ${num(s.learnOneComponent.builtHtml?.mean)} | ${num(s.writeMarkup.examples.total)} | ${s.vocabulary.classes} | ${s.vocabulary.dataAttributes} | ${s.vocabulary.attributeValues} | ${
          Object.entries(s.artifacts)
            .filter(([, p]) => p)
            .map(([k]) => k)
            .join(", ") || "none"
        } |`,
    ),
    "",
  );
}

if (runs.length) {
  const last = runs.at(-1)!;
  out.push(
    "## Latest live run",
    "",
    `${at(last.meta)} ${last.meta.subject} · ${last.config.tasks.length} ${last.config.split} task(s) · ${last.config.trials} trial(s) per task · effort ${last.config.effort}`,
    "",
    "**Score**: share of task checks passed. **Perfect**: every check passed with no hallucinated classes, attributes, values or imports and no broken references. **$/perfect**: total spend ÷ perfect trials, the efficiency headline.",
    "",
    summaryTable(last.summary),
    "",
    "### Score by task",
    "",
    taskTable(last.summary),
    "",
  );
  const errs = last.summary.filter((r) => r.topErrors.length);
  if (errs.length) {
    out.push("### Most common hallucinations", "");
    for (const r of errs)
      out.push(
        `- **${r.model} · ${r.context}**: ${r.topErrors.map(([e, n]) => `\`${e}\` ×${n}`).join(", ")}`,
      );
    out.push("");
  }
  out.push(
    "## Live runs over time",
    "",
    "Only compare rows with the same tasks.",
    "",
    "| Run | Tasks | Model · context | Score | Perfect | Input tok | Output tok | $/perfect |",
    "|---|---|---|--:|--:|--:|--:|--:|",
    ...runs.flatMap((run) =>
      run.summary.map(
        (r) =>
          `| ${at(run.meta)} | ${run.config.tasks.length} ${run.config.split} | ${r.model} · ${r.context} | ${Math.round(r.score * 100)}% | ${Math.round(r.perfect * 100)}% | ${num(r.inputTokens)} | ${num(r.outputTokens)} | ${r.costPerPerfect === null ? "—" : `$${r.costPerPerfect.toFixed(3)}`} |`,
      ),
    ),
    "",
  );
}

const file = path("bench/results/REPORT.md");
writeFileSync(file, out.join("\n"));
console.log(out.join("\n"));
console.log(`\nWrote ${file.replace(path(""), "")}`);
