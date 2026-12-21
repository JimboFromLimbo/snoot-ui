/**
 * Live evals: ask Claude to build each task with each context, grade the markup, and record what
 * it cost. Calls the API and spends money: run with --dry-run first to see the matrix and the
 * input tokens it will send.
 *
 *   pnpm --filter @snootui/bench eval --dry-run
 *   pnpm --filter @snootui/bench eval --model claude-sonnet-5-5 --context none --context docs-tools --trials 3
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import Anthropic from "@anthropic-ai/sdk";
import { CONTEXTS, contextById, type Context } from "./contexts.ts";
import { path } from "./corpus.ts";
import { errorCount, extractHtml, inspect, parseHtml } from "./grade.ts";
import { gitMeta, stamp } from "./meta.ts";
import { costOf, PRICES } from "./prices.ts";
import { printSummary, summarize, type TrialRecord, type Usage } from "./summary.ts";
import { promptOf, TASKS, taskById, type Task } from "./tasks.ts";
import { counter } from "./tokens.ts";

const { values: args } = parseArgs({
  options: {
    model: { type: "string", multiple: true, default: ["claude-opus-5-5"] },
    context: { type: "string", multiple: true },
    task: { type: "string", multiple: true },
    split: { type: "string", default: "dev" },
    trials: { type: "string", default: "3" },
    effort: { type: "string", default: "medium" },
    concurrency: { type: "string", default: "4" },
    "max-turns": { type: "string", default: "8" },
    "dry-run": { type: "boolean", default: false },
    exact: { type: "boolean", default: false },
  },
});

/** The same for every context, so only the library knowledge varies. */
const HARNESS = `You build web UI with snoot/ui, a framework-agnostic component library: CSS classes and data-* attributes on native HTML elements, plus a small JS package for behaviour.
The stylesheet (@snootui/css) is already loaded on the page, and imports from @snootui/* resolve.
Reply with one \`\`\`html code block holding the complete markup for the request. Put any JavaScript in a <script type="module"> inside that block. Use the library's components rather than writing your own CSS.`;

const system = (ctx: Context) => {
  const k = ctx.knowledge();
  return k ? `${HARNESS}\n\n<library_docs>\n${k}\n</library_docs>` : HARNESS;
};

const pick = <T extends { id: string }>(
  ids: string[] | undefined,
  all: T[],
  byId: (id: string) => T | undefined,
  what: string,
): T[] =>
  ids?.length
    ? ids.map(
        (id) =>
          byId(id) ??
          (() => {
            throw new Error(`Unknown ${what} "${id}". Known: ${all.map((x) => x.id).join(", ")}`);
          })(),
      )
    : all;

const contexts = pick(args.context, CONTEXTS, contextById, "context").filter((c) => {
  if (!c.available()) console.warn(`Skipping context "${c.id}": not shipped yet.`);
  return c.available();
});
if (!["dev", "holdout", "all"].includes(args.split))
  throw new Error(`Unknown split "${args.split}". Known: dev, holdout, all`);
// Naming tasks overrides the split.
const split = args.task?.length ? "custom" : args.split;
const tasks = pick(
  args.task,
  TASKS.filter((t) => args.split === "all" || t.split === args.split),
  taskById,
  "task",
);
const models = args.model;
const trials = Number(args.trials);
const maxTurns = Number(args["max-turns"]);
const effort = args.effort as "low" | "medium" | "high" | "xhigh" | "max";

const client = new Anthropic();

async function trial(model: string, ctx: Context, task: Task, n: number): Promise<TrialRecord> {
  const tools = ctx.tools?.() ?? [];
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: promptOf(task) }];
  const usage: Usage = { input: 0, cacheWrite: 0, cacheRead: 0, output: 0 };
  const toolCalls: string[] = [];
  const rec: TrialRecord = {
    model,
    context: ctx.id,
    task: task.id,
    trial: n,
    turns: 0,
    toolCalls,
    usage,
    costUsd: null,
    latencyMs: 0,
    score: 0,
    failed: [],
    errors: 0,
  };
  const started = performance.now();
  let reply = "";
  try {
    for (let turn = 0; turn < maxTurns; turn++) {
      const msg = await client.messages
        .stream({
          model,
          max_tokens: 32000,
          // Cache the system prompt and tools: repeated trials of one context reuse them, as a real agent would.
          system: [{ type: "text", text: system(ctx), cache_control: { type: "ephemeral" } }],
          ...(tools.length ? { tools: tools.map((t) => t.spec) } : {}),
          thinking: { type: "adaptive" },
          output_config: { effort },
          messages,
        })
        .finalMessage();
      rec.turns++;
      usage.input += msg.usage.input_tokens;
      usage.cacheWrite += msg.usage.cache_creation_input_tokens ?? 0;
      usage.cacheRead += msg.usage.cache_read_input_tokens ?? 0;
      usage.output += msg.usage.output_tokens;
      rec.stopReason = msg.stop_reason;
      messages.push({ role: "assistant", content: msg.content });
      reply = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("");
      if (msg.stop_reason === "refusal")
        throw new Error(`refusal (${msg.stop_details?.category ?? "no category"})`);
      if (msg.stop_reason !== "tool_use") break;
      const results: Anthropic.ToolResultBlockParam[] = [];
      for (const block of msg.content) {
        if (block.type !== "tool_use") continue;
        const tool = tools.find((t) => t.spec.name === block.name);
        const input = (block.input ?? {}) as Record<string, unknown>;
        toolCalls.push(`${block.name}(${typeof input.slug === "string" ? input.slug : ""})`);
        results.push(
          tool && typeof input.slug === "string"
            ? { type: "tool_result", tool_use_id: block.id, content: tool.run(input) }
            : {
                type: "tool_result",
                tool_use_id: block.id,
                content: "Unknown tool or missing slug",
                is_error: true,
              },
        );
      }
      messages.push({ role: "user", content: results });
    }
  } catch (e) {
    rec.error =
      e instanceof Anthropic.APIError
        ? `API ${e.status}: ${e.message}`
        : String(e instanceof Error ? e.message : e);
  }
  rec.latencyMs = Math.round(performance.now() - started);
  rec.costUsd = costOf(model, usage);
  if (!rec.error) {
    const html = extractHtml(reply);
    const doc = parseHtml(html);
    const results = task.checks.map((c) => {
      try {
        return { name: c.name, pass: c.pass(doc) };
      } catch {
        return { name: c.name, pass: false };
      }
    });
    rec.failed = results.filter((r) => !r.pass).map((r) => r.name);
    rec.score = results.filter((r) => r.pass).length / results.length;
    rec.issues = inspect(doc);
    rec.errors = errorCount(rec.issues);
    rec.html = html;
  }
  return rec;
}

const jobs: [string, Context, Task, number][] = [];
for (const model of models)
  for (const ctx of contexts)
    for (let n = 1; n <= trials; n++) for (const task of tasks) jobs.push([model, ctx, task, n]);

console.log(
  `${jobs.length} trials: ${models.length} model(s) × ${contexts.length} context(s) × ${tasks.length} ${split} task(s) × ${trials} trial(s), effort ${effort}`,
);

if (args["dry-run"]) {
  const tokens = await counter(args.exact);
  console.log(
    `\nSystem prompt per context (${tokens.exact ? "exact" : "estimated"} tokens) and rough cost of all its trials:`,
  );
  for (const ctx of contexts) {
    const n = await tokens.count(system(ctx));
    const line = models
      .map((m) => {
        const p = PRICES[m];
        // First request writes the cache, the rest read it; output is a guess (3k incl. thinking).
        const total = p
          ? (n * p.input * 1.25 +
              n * p.cacheRead * (trials * tasks.length - 1) +
              3000 * p.output * trials * tasks.length) /
            1e6
          : null;
        return `${m} ≈ ${total === null ? "?" : `$${total.toFixed(2)}`}`;
      })
      .join(" · ");
    console.log(`  ${ctx.id.padEnd(12)} ${n.toLocaleString("en").padStart(8)}  ${line}`);
  }
  console.log(
    "\nCost assumes one turn and ~3k output tokens (thinking included) per trial; docs-tools takes more turns.",
  );
  process.exit(0);
}

const records: TrialRecord[] = [];
let next = 0;
let done = 0;
const worker = async () => {
  while (next < jobs.length) {
    const [model, ctx, task, n] = jobs[next++]!;
    const rec = await trial(model, ctx, task, n);
    records.push(rec);
    done++;
    const status = rec.error
      ? `ERROR ${rec.error}`
      : `score ${(rec.score * 100).toFixed(0)}% · ${rec.errors} errors · ${rec.usage.output} out`;
    console.log(`[${done}/${jobs.length}] ${model} ${ctx.id} ${task.id} #${n}: ${status}`);
  }
};
await Promise.all(Array.from({ length: Number(args.concurrency) }, worker));

const result = {
  meta: gitMeta(),
  config: {
    models,
    contexts: contexts.map((c) => c.id),
    split,
    tasks: tasks.map((t) => t.id),
    trials,
    effort,
    maxTurns,
  },
  summary: summarize(records),
  records,
};
const dir = path("bench/results/runs");
mkdirSync(dir, { recursive: true });
const file = `${dir}/${stamp(result.meta)}.json`;
writeFileSync(file, JSON.stringify(result, null, 2) + "\n");
printSummary(result.summary);
console.log(`\nSaved ${file.replace(path(""), "")}`);
