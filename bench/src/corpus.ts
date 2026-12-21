/**
 * Everything an AI could read to learn snoot/ui, loaded from the repo as it stands: the docs
 * content, framework usage, the built CSS, the type declarations and the README. Contexts and
 * static metrics are built from these, so a change to the library shows up in the numbers.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadFrameworks, type Framework } from "../../apps/docs/render/frameworks.ts";
import { components, guides } from "../../apps/docs/content/site.ts";
import type { ComponentDoc } from "../../apps/docs/content/types.ts";

export const ROOT = fileURLToPath(new URL("../../", import.meta.url));
export const path = (...parts: string[]) => join(ROOT, ...parts);
export const read = (...parts: string[]) => readFileSync(path(...parts), "utf8");
export const readIf = (...parts: string[]) =>
  existsSync(path(...parts)) ? read(...parts) : undefined;

export { components, guides };
export type { ComponentDoc };

let frameworks: Framework[] | undefined;
const getFrameworks = () => (frameworks ??= loadFrameworks());

/** Strip tags and decode the few entities the docs content uses: notes are HTML, prompts are text. */
export const text = (html: string) =>
  html
    .replace(/<code>([^<]*)<\/code>/g, "`$1`")
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");

/** Remove the common indentation the content's template literals carry. */
export function dedent(code: string): string {
  const lines = code.replace(/^\n+|\s+$/g, "").split("\n");
  const indent = Math.min(
    ...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)?.[0].length ?? 0),
  );
  return lines.map((l) => l.slice(indent)).join("\n");
}

/** One component as Markdown: what a docs-on-demand tool or an llms-full.txt would serve. */
export function componentMarkdown(doc: ComponentDoc): string {
  const out = [`## ${doc.title} (\`${doc.slug}\`)`, "", text(doc.summary), ""];
  out.push(`JS: ${doc.js}${doc.native ? ` · Native: ${text(doc.native)}` : ""}`, "");
  for (const ex of doc.examples) {
    out.push(`### ${ex.title}`, "");
    if (ex.note) out.push(text(ex.note), "");
    out.push("```html", dedent(ex.html), "```", "");
    if (ex.code) out.push("```js", dedent(ex.code), "```", "");
  }
  for (const fw of getFrameworks()) {
    const usage = fw.usage.get(doc.slug);
    if (!usage) continue;
    out.push(`### ${fw.label} usage`, "");
    for (const p of usage.text) out.push(text(p), "");
    for (const s of usage.snippets) out.push("```" + s.lang, s.code.trimEnd(), "```", "");
  }
  if (doc.a11y?.length) {
    out.push("### Accessibility", "");
    for (const note of doc.a11y) out.push(`- ${text(note)}`);
    out.push("");
  }
  return out.join("\n");
}

/** The whole docs site as one Markdown file, guides first. */
export const docsMarkdown = () =>
  [
    "# snoot/ui",
    "",
    ...guides.map((g) => `## ${g.title}\n\n${text(g.summary)}\n\n${text(g.body)}\n`),
    ...components.map(componentMarkdown),
  ].join("\n");

/** `slug: summary` for every component: the index a tool-using agent starts from. */
export const componentIndex = () =>
  components.map((c) => `${c.slug}: ${c.title}. ${text(c.summary)}`).join("\n");

/** Built CSS, every file the default stylesheet pulls in. */
export const css = () => read("packages/css/dist/snoot.css");

/** Concatenated .d.ts of a package's dist: the API surface an editor or agent sees. */
export function declarations(pkg: string): string {
  const dir = path("packages", pkg, "dist");
  if (!existsSync(dir)) return "";
  return readdirSync(dir, { recursive: true })
    .map(String)
    .filter((f) => f.endsWith(".d.ts"))
    .sort()
    .map((f) => `// ${f}\n${readFileSync(join(dir, f), "utf8")}`)
    .join("\n");
}

/** The built docs pages: what an agent that fetches the website actually receives. */
export function docsPages(): Map<string, string> {
  const dir = path("apps/docs/dist/components");
  const pages = new Map<string, string>();
  if (!existsSync(dir)) return pages;
  for (const name of readdirSync(dir)) {
    const file = join(dir, name, "index.html");
    if (existsSync(file)) pages.set(name, readFileSync(file, "utf8"));
    else if (name.endsWith(".html"))
      pages.set(name.replace(/\.html$/, ""), readFileSync(join(dir, name), "utf8"));
  }
  return pages;
}

/**
 * AI-facing artifacts the library might ship. None exist yet; each one you add starts counting
 * in the static report and becomes available as a context. Paths are relative to the repo root.
 */
export const AI_ARTIFACTS: Record<string, string[]> = {
  "llms.txt": ["apps/docs/dist/llms.txt", "apps/docs/site/public/llms.txt"],
  "llms-full.txt": ["apps/docs/dist/llms-full.txt", "apps/docs/site/public/llms-full.txt"],
  "AGENTS.md (published)": ["packages/css/AGENTS.md", "packages/css/dist/AGENTS.md"],
  "per-page Markdown": [
    "apps/docs/dist/components/button.md",
    "apps/docs/dist/components/button/index.md",
  ],
  "custom-elements / web-types manifest": [
    "packages/css/dist/web-types.json",
    "packages/css/dist/custom-elements.json",
  ],
};

export const findArtifact = (name: string) => AI_ARTIFACTS[name]?.find((p) => existsSync(path(p)));
