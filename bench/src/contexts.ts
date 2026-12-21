/**
 * Contexts: the ways an AI can learn snoot/ui. Each is one "intervention" to compare: what the
 * library ships today (README, CSS, docs) and slots for what it might ship next (llms.txt, …).
 *
 * To measure a new idea, ship it in the library, then add a context here that reads it from the
 * repo. Keep the ids stable: reports compare runs by context id.
 */
import type Anthropic from "@anthropic-ai/sdk";
import {
  componentIndex,
  componentMarkdown,
  components,
  css,
  docsMarkdown,
  findArtifact,
  guides,
  read,
  readIf,
  text,
} from "./corpus.ts";

type Tool = { spec: Anthropic.Tool; run: (input: Record<string, unknown>) => string };

export type Context = {
  id: string;
  description: string;
  /** False when what it reads is not in the repo yet: the context is skipped. */
  available: () => boolean;
  /** Library knowledge, appended to the system prompt. */
  knowledge: () => string;
  /** On-demand lookups, for contexts that let the model fetch what it needs. */
  tools?: () => Tool[];
};

const artifact = (id: string, file: string, description: string): Context => ({
  id,
  description,
  available: () => !!findArtifact(file),
  knowledge: () => read(findArtifact(file)!),
});

export const CONTEXTS: Context[] = [
  {
    id: "none",
    description: "Only the library's name: what the model already knows.",
    available: () => true,
    knowledge: () => "",
  },
  {
    id: "readme",
    description: "The repo README.",
    available: () => true,
    knowledge: () => read("README.md"),
  },
  {
    id: "css",
    description: "The built stylesheet, as an agent reading node_modules would see it.",
    available: () => true,
    knowledge: () => `snoot.css:\n${css()}`,
  },
  {
    id: "docs-full",
    description: "Every docs page (guides and components) as Markdown, up front.",
    available: () => true,
    knowledge: docsMarkdown,
  },
  {
    id: "docs-tools",
    description:
      "A component index up front; full pages fetched on demand through tools (MCP-style).",
    available: () => true,
    knowledge: () =>
      `Components (slug: summary). Call get_component before using one.\n${componentIndex()}\n\nGuides: ${guides.map((g) => g.slug).join(", ")}`,
    tools: () => [
      {
        spec: {
          name: "get_component",
          description:
            "The docs page for one snoot/ui component: markup examples, framework usage and accessibility notes.",
          input_schema: {
            type: "object",
            properties: { slug: { type: "string", description: "Component slug from the index" } },
            required: ["slug"],
          },
        },
        run: ({ slug }) => {
          const doc = components.find((c) => c.slug === slug);
          return doc
            ? componentMarkdown(doc)
            : `No component "${String(slug)}". Slugs: ${components.map((c) => c.slug).join(", ")}`;
        },
      },
      {
        spec: {
          name: "get_guide",
          description: "A snoot/ui guide page (getting started, theming, motion, performance).",
          input_schema: {
            type: "object",
            properties: { slug: { type: "string" } },
            required: ["slug"],
          },
        },
        run: ({ slug }) => {
          const g = guides.find((x) => x.slug === slug);
          return g
            ? `# ${g.title}\n\n${text(g.summary)}\n\n${text(g.body)}`
            : `No guide "${String(slug)}". Slugs: ${guides.map((x) => x.slug).join(", ")}`;
        },
      },
    ],
  },
  artifact("llms-txt", "llms.txt", "The library's llms.txt (not shipped yet)."),
  artifact("llms-full", "llms-full.txt", "The library's llms-full.txt (not shipped yet)."),
  {
    id: "agents-md",
    description: "An AGENTS.md shipped inside the package (not shipped yet).",
    available: () => !!findArtifact("AGENTS.md (published)"),
    knowledge: () => readIf(findArtifact("AGENTS.md (published)") ?? "") ?? "",
  },
];

export const contextById = (id: string) => CONTEXTS.find((c) => c.id === id);
