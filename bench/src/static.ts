/**
 * Static AI metrics: no model calls (except free token counting with --exact). What it costs an AI
 * to load each kind of context, to learn one component, and to write the reference markup; how
 * big the vocabulary is; which AI-facing artifacts the library ships.
 *
 *   pnpm --filter @snootui/bench static            estimated token counts, offline
 *   pnpm --filter @snootui/bench static --exact    exact counts via count_tokens (cached)
 *   add --no-save to skip writing results/static/
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import {
  AI_ARTIFACTS,
  componentMarkdown,
  components,
  declarations,
  dedent,
  docsPages,
  findArtifact,
  path,
} from "./corpus.ts";
import { CONTEXTS } from "./contexts.ts";
import { gitMeta, stamp } from "./meta.ts";
import { COUNT_MODEL, counter } from "./tokens.ts";
import { exportsOf, vocab } from "./vocab.ts";

const { values: args } = parseArgs({
  options: {
    exact: { type: "boolean", default: false },
    "no-save": { type: "boolean", default: false },
  },
});

const tokens = await counter(args.exact);
const stats = (xs: number[]) => ({
  total: xs.reduce((a, b) => a + b, 0),
  mean: Math.round(xs.reduce((a, b) => a + b, 0) / (xs.length || 1)),
  max: Math.max(0, ...xs),
});

const contexts: Record<string, { available: boolean; tokens: number | null; tools: number }> = {};
for (const c of CONTEXTS) {
  const ok = c.available();
  contexts[c.id] = {
    available: ok,
    tokens: ok ? await tokens.count(c.knowledge()) : null,
    tools: ok ? (c.tools?.().length ?? 0) : 0,
  };
}

const pageMd: Record<string, number> = {};
const firstExample: Record<string, number> = {};
const allExamples: number[] = [];
for (const doc of components) {
  pageMd[doc.slug] = await tokens.count(componentMarkdown(doc));
  for (const [i, ex] of doc.examples.entries()) {
    const n = await tokens.count(dedent(ex.html));
    allExamples.push(n);
    if (i === 0) firstExample[doc.slug] = n;
  }
}
const pageHtml: number[] = [];
for (const html of docsPages().values()) pageHtml.push(await tokens.count(html));

const v = vocab();
const values = [...v.attrs.values()].reduce((n, s) => n + s.size, 0);
const coreDts = declarations("core");
const reactDts = declarations("react");

const result = {
  meta: {
    ...gitMeta(),
    tokenizer: tokens.exact ? `count_tokens:${COUNT_MODEL}` : "estimate (chars/3.6)",
  },
  contexts,
  learnOneComponent: {
    note: "Tokens to read one component's docs: as Markdown (what a tool or llms-full.txt serves) and as the built HTML page (what a web fetch returns).",
    markdown: stats(Object.values(pageMd)),
    builtHtml: pageHtml.length ? stats(pageHtml) : null,
    perComponent: pageMd,
  },
  writeMarkup: {
    note: "Tokens of the reference markup: a floor on what the AI must output, and output tokens cost 5x input.",
    examples: stats(allExamples),
    firstExamplePerComponent: firstExample,
  },
  vocabulary: {
    components: components.length,
    classes: v.classes.size,
    dataAttributes: v.attrs.size,
    attributeValues: values,
    themes: v.themes.size,
  },
  apiSurface: {
    coreExports: exportsOf("core").size,
    reactExports: exportsOf("react").size,
    coreDeclarationTokens: await tokens.count(coreDts),
    reactDeclarationTokens: await tokens.count(reactDts),
  },
  artifacts: Object.fromEntries(
    Object.keys(AI_ARTIFACTS).map((name) => [name, findArtifact(name) ?? null]),
  ),
};

const fmt = (n: number | null) => (n === null ? "—" : n.toLocaleString("en"));
console.log(
  `\nsnoot/ui AI static metrics · ${result.meta.sha}${result.meta.dirty ? "+dirty" : ""} · tokens: ${result.meta.tokenizer}\n`,
);
console.log("Context to load up front (tokens)");
for (const [id, c] of Object.entries(contexts))
  console.log(
    `  ${id.padEnd(12)} ${c.available ? fmt(c.tokens).padStart(9) : "  not shipped"}${c.tools ? `  + ${c.tools} tools` : ""}`,
  );
const l = result.learnOneComponent;
console.log(
  `\nLearn one component   markdown mean ${fmt(l.markdown.mean)} · max ${fmt(l.markdown.max)}` +
    (l.builtHtml
      ? `   built HTML page mean ${fmt(l.builtHtml.mean)} · max ${fmt(l.builtHtml.max)}`
      : ""),
);
console.log(
  `Reference markup      ${allExamples.length} examples · total ${fmt(result.writeMarkup.examples.total)} · mean ${fmt(result.writeMarkup.examples.mean)}`,
);
console.log(
  `Vocabulary            ${v.classes.size} classes · ${v.attrs.size} data attributes · ${values} values · ${v.themes.size} themes`,
);
console.log(
  `API surface           core ${result.apiSurface.coreExports} exports (${fmt(result.apiSurface.coreDeclarationTokens)} tokens of .d.ts) · react ${result.apiSurface.reactExports} (${fmt(result.apiSurface.reactDeclarationTokens)})`,
);
console.log(
  `AI artifacts          ${Object.entries(result.artifacts)
    .map(([k, p]) => `${p ? "✓" : "✗"} ${k}`)
    .join(" · ")}\n`,
);

if (!args["no-save"]) {
  const dir = path("bench/results/static");
  mkdirSync(dir, { recursive: true });
  const file = `${dir}/${stamp(result.meta)}.json`;
  writeFileSync(file, JSON.stringify(result, null, 2) + "\n");
  console.log(`Saved ${file.replace(path(""), "")}`);
}
