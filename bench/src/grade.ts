/**
 * Graders for markup an AI wrote. Generic checks catch hallucinations and broken wiring in any
 * answer; each task adds its own assertions (see tasks.ts).
 */
import { exportsOf, parseHtml, vocab, type Vocab } from "./vocab.ts";

export type Issues = {
  /** sn-* classes the library does not have. */
  unknownClasses: string[];
  /** Classes without the sn- prefix: styling the library did not provide (or the AI ignored). */
  foreignClasses: string[];
  /** data-* names the library never reads. */
  unknownAttrs: string[];
  /** Known names with a value the library does not define, e.g. data-variant="destructive". */
  invalidValues: string[];
  /** commandfor / for / aria-* references to ids that do not exist. */
  brokenRefs: string[];
  duplicateIds: string[];
  /** Form controls with no accessible name. */
  unlabelled: string[];
  /** Imports of names @snootui/* does not export. */
  unknownImports: string[];
  /** Bytes of hand-written CSS: <style> blocks plus non-custom-property style attributes. */
  customCssBytes: number;
};

/** A value set we can check against: a short list of words, not ids, numbers or prose. */
const enumerated = (values: Set<string> | undefined): values is Set<string> =>
  !!values && values.size > 0 && values.size <= 16 && [...values].every((x) => /^[a-z-]+$/.test(x));

const REFS = new Set([
  "commandfor",
  "for",
  "popovertarget",
  "interestfor",
  "aria-controls",
  "aria-labelledby",
  "aria-describedby",
  "list",
]);
const CONTROLS =
  "input:not([type=hidden],[type=submit],[type=button],[type=reset],[type=image]), select, textarea";

const uniq = (xs: string[]) => [...new Set(xs)];

export function scripts(doc: Document): string {
  return [...doc.querySelectorAll("script")].map((s) => s.textContent ?? "").join("\n");
}

/** `import { a, b as c } from "@snootui/core/toast"` → names that entry does not export. */
export function checkImports(js: string): string[] {
  const bad: string[] = [];
  for (const [, list, spec] of js.matchAll(
    /import\s*\{([^}]*)\}\s*from\s*["'](@snootui\/[^"']+)["']/g,
  )) {
    const [, pkg = "", entry = "index"] = spec!.match(/^@snootui\/([^/]+)\/?(.*)$/) ?? [];
    let names: Set<string>;
    try {
      names = exportsOf(pkg, entry || "index");
    } catch {
      bad.push(spec!);
      continue;
    }
    for (const part of list!.split(",")) {
      const name = part
        .trim()
        .split(/\s+as\s+/)[0]
        ?.replace(/^type\s+/, "");
      if (name && !names.has(name)) bad.push(`${spec}#${name}`);
    }
  }
  return bad;
}

export function inspect(doc: Document, v: Vocab = vocab()): Issues {
  const all = [...doc.querySelectorAll("*")];
  const ids = all.map((el) => el.id).filter(Boolean);
  const idSet = new Set(ids);
  const issues: Issues = {
    unknownClasses: [],
    foreignClasses: [],
    unknownAttrs: [],
    invalidValues: [],
    brokenRefs: [],
    duplicateIds: uniq(ids.filter((id, i) => ids.indexOf(id) !== i)),
    unlabelled: [],
    unknownImports: checkImports(scripts(doc)),
    customCssBytes: [...doc.querySelectorAll("style")].reduce(
      (n, s) => n + (s.textContent?.trim().length ?? 0),
      0,
    ),
  };

  for (const el of all) {
    const classes = [...el.classList];
    for (const c of classes) {
      if (!c.startsWith("sn-")) issues.foreignClasses.push(c);
      else if (!v.classes.has(c)) issues.unknownClasses.push(c);
    }
    for (const { name, value } of el.attributes) {
      if (name.startsWith("data-")) {
        const known = v.attrs.get(name);
        if (!known) {
          issues.unknownAttrs.push(name);
          continue;
        }
        if (!value || !enumerated(known)) continue;
        // Prefer the component's own list: data-tone means different things on alerts and cards.
        const own = classes.map((c) => v.classAttrs.get(c)?.get(name)).find(enumerated);
        const allowed = own ?? known;
        if (
          name === "data-sn"
            ? !value.split(/\s+/).every((x) => allowed.has(x))
            : !allowed.has(value)
        )
          issues.invalidValues.push(`${name}="${value}"`);
      }
      if (REFS.has(name))
        for (const id of value.split(/\s+/).filter(Boolean))
          if (!idSet.has(id)) issues.brokenRefs.push(`${name}=${id}`);
    }
    const style = el.getAttribute("style");
    if (style)
      issues.customCssBytes += style
        .split(";")
        .filter((d) => d.trim() && !d.trim().startsWith("--"))
        .join(";").length;
  }

  for (const el of doc.querySelectorAll(CONTROLS)) {
    const named =
      el.hasAttribute("aria-label") ||
      el.hasAttribute("aria-labelledby") ||
      el.closest("label") ||
      (el.id && doc.querySelector(`label[for="${el.id}"]`));
    if (!named) issues.unlabelled.push(el.outerHTML.slice(0, 60));
  }

  issues.unknownClasses = uniq(issues.unknownClasses);
  issues.foreignClasses = uniq(issues.foreignClasses);
  issues.unknownAttrs = uniq(issues.unknownAttrs);
  issues.invalidValues = uniq(issues.invalidValues);
  return issues;
}

/** Hallucinations and broken wiring: things that make the UI wrong, not just unidiomatic. */
export const errorCount = (i: Issues) =>
  i.unknownClasses.length +
  i.unknownAttrs.length +
  i.invalidValues.length +
  i.brokenRefs.length +
  i.duplicateIds.length +
  i.unlabelled.length +
  i.unknownImports.length;

/** The answer's code: its fenced blocks (JS ones wrapped in <script>), or the whole reply. */
export function extractHtml(reply: string): string {
  const out: string[] = [];
  for (const [, lang = "", code = ""] of reply.matchAll(/```(\w*)[^\n]*\n([\s\S]*?)```/g))
    out.push(
      /^(js|javascript|ts|typescript|mjs)$/.test(lang)
        ? `<script type="module">${code}</script>`
        : code,
    );
  return out.length ? out.join("\n") : reply;
}

export { parseHtml };
