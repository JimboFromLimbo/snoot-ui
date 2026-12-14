import { components, guides, GROUPS } from "../content/site.ts";
import type { ComponentDoc, Example } from "../content/types.ts";
import {
  DEFAULT_FRAMEWORK,
  type Framework,
  frameworkCss,
  loadFrameworks,
  type Usage,
} from "./frameworks.ts";
import { codeBlock, dedent, esc, stripDemo } from "./html.ts";
import { layout, type NavSection } from "./layout.ts";
import { hasTokens, tokenTable } from "./tokens.ts";

export type Page = { path: string; file: string; html: string };

/** The stylesheet that shows only the picked framework's code. */
export const renderFrameworkCss = (): string => frameworkCss(loadFrameworks());

export const componentPath = (slug: string) => `/components/${slug}/`;
export const guidePath = (slug: string) => (slug === "index" ? "/" : `/guides/${slug}/`);

const JS_LABEL: Record<ComponentDoc["js"], string> = {
  none: "No JavaScript",
  enhance: "Behaviour from enhance()",
  api: "JavaScript API",
};

/** `data-fw` naming the frameworks a block is shown for (the header picker hides the rest). */
const fwAttr = (ids: string[]) => ` data-fw="${ids.join(" ")}"`;

const usageHtml = (u: Usage, attrs = "") =>
  `${u.text.map((t) => `<p>${t}</p>`).join("")}${u.snippets
    .map((s) => codeBlock(s.code, s.lang, attrs))
    .join("")}`;

/**
 * The code under an example: its HTML (or `code`), unless a framework has its own snippet for
 * `<slug>/<example>`. Every framework without one falls back to the HTML.
 */
function exampleCode(doc: ComponentDoc, e: Example, html: string, fws: Framework[]): string {
  const own = fws.filter((f) => f.usage.has(`${doc.slug}/${e.name}`));
  const code = e.code ? dedent(e.code) : stripDemo(html);
  if (!own.length) return codeBlock(code);
  const rest = fws.filter((f) => !own.includes(f)).map((f) => f.id);
  return (
    (rest.length ? codeBlock(code, undefined, fwAttr(rest)) : "") +
    own.map((f) => usageHtml(f.usage.get(`${doc.slug}/${e.name}`)!, fwAttr([f.id]))).join("")
  );
}

/** The Usage section: one panel per framework, only the picked one shown. */
function usage(doc: ComponentDoc, fws: Framework[]): string {
  const panels = fws.map((f) => {
    const u = f.usage.get(doc.slug);
    const body = u
      ? usageHtml(u)
      : f.id === DEFAULT_FRAMEWORK
        ? `<p>${doc.js === "none" ? "No JavaScript: load <code>@snootui/css</code> and copy the markup from the examples." : "Call <code>enhance()</code> from <code>@snootui/core</code> once; the markup from the examples does the rest."}</p>`
        : `<p>No ${esc(f.label)} component for this one yet: render the HTML from the examples.</p>`;
    return `<div class="docs-fw"${fwAttr([f.id])}>${body}</div>`;
  });
  return `<h2 id="usage">Usage</h2>${panels.join("")}`;
}

function example(doc: ComponentDoc, e: Example, fws: Framework[]): string {
  const html = dedent(e.html);
  return `<section class="docs-example" id="${e.name}" data-example="${e.name}" aria-labelledby="${e.name}-title">
  <h3 id="${e.name}-title"><a href="#${e.name}">${esc(e.title)}</a></h3>
  ${e.note ? `<p class="docs-note">${e.note}</p>` : ""}
  <div class="docs-preview${e.preview ? ` ${e.preview}` : ""}">
${html}
  </div>
  ${exampleCode(doc, e, html, fws)}
</section>`;
}

function componentPage(
  doc: ComponentDoc,
  fws: Framework[],
  prev?: ComponentDoc,
  next?: ComponentDoc,
): string {
  const tokens = doc.tokens?.length && hasTokens(doc.tokens) ? tokenTable(doc.tokens) : "";
  return `<article class="docs-article">
<p class="sn-eyebrow">${doc.group}</p>
<h1>${esc(doc.title)}</h1>
<p class="docs-lede">${esc(doc.summary)}</p>
<div class="sn-cluster docs-badges">
  <span class="sn-chip" data-tone="${doc.js === "none" ? "ok" : "info"}">${JS_LABEL[doc.js]}</span>
  ${doc.native ? `<span class="sn-chip">Native: <code>${esc(doc.native)}</code></span>` : ""}
</div>
<h2 id="examples">Examples</h2>
${doc.examples.map((e) => example(doc, e, fws)).join("\n")}
${usage(doc, fws)}
${doc.a11y?.length ? `<h2 id="accessibility">Accessibility</h2><ul class="docs-list">${doc.a11y.map((a) => `<li>${a}</li>`).join("")}</ul>` : ""}
${tokens ? `<h2 id="tokens">Theme tokens</h2><p>Set any of these on an element or in a theme's <code>components</code>. Unset tokens cost nothing.</p>${tokens}` : ""}
<nav class="docs-pager" aria-label="Previous and next">
  ${prev ? `<a class="sn-card" href="${componentPath(prev.slug)}"><span class="sn-eyebrow">Previous</span>${esc(prev.title)}</a>` : "<span></span>"}
  ${next ? `<a class="sn-card" href="${componentPath(next.slug)}"><span class="sn-eyebrow">Next</span>${esc(next.title)}</a>` : ""}
</nav>
</article>`;
}

function componentIndex(list: ComponentDoc[]): string {
  return GROUPS.map(
    (g) =>
      `<h3>${g}</h3><div class="sn-grid docs-index" style="--min: 200px; --gap: 12px">${list
        .filter((c) => c.group === g)
        .map(
          (c) =>
            `<a class="sn-card docs-index-card" href="${componentPath(c.slug)}"><strong>${esc(c.title)}</strong><span>${esc(c.summary.split(". ")[0]!.replace(/\.$/, ""))}.</span></a>`,
        )
        .join("")}</div>`,
  ).join("");
}

/** Components in sidebar order: by group, then as listed. */
export const ordered = (): ComponentDoc[] =>
  GROUPS.flatMap((g) => components.filter((c) => c.group === g));

export function navSections(): NavSection[] {
  return [
    {
      title: "Guides",
      links: guides.map((g) => ({ href: guidePath(g.slug), title: g.title })),
    },
    ...GROUPS.map((g) => ({
      title: g,
      links: components
        .filter((c) => c.group === g)
        .map((c) => ({ href: componentPath(c.slug), title: c.title })),
    })),
  ];
}

/** Every page of the site: path, file relative to the Vite root, and HTML. */
/** Fail the build on a docs.md section that names no component or example, e.g. a typo. */
function checkKeys(fws: Framework[]): void {
  const keys = new Set<string>();
  for (const c of components) {
    keys.add(c.slug);
    for (const e of c.examples) keys.add(`${c.slug}/${e.name}`);
  }
  for (const f of fws)
    for (const key of f.usage.keys())
      if (!keys.has(key)) throw new Error(`${f.label} docs.md: no component or example "${key}"`);
}

export function renderSite(): Page[] {
  const sections = navSections();
  const list = ordered();
  const frameworks = loadFrameworks();
  checkKeys(frameworks);
  const pages: Page[] = [];
  for (const g of guides) {
    const path = guidePath(g.slug);
    pages.push({
      path,
      file: g.slug === "index" ? "index.html" : `guides/${g.slug}/index.html`,
      html: layout({
        path,
        title: g.title,
        description: g.summary,
        sections,
        frameworks,
        body: `<article class="docs-article">${g.body.replace("<div data-demo-component-index></div>", componentIndex(list))}</article>`,
      }),
    });
  }
  list.forEach((doc, i) => {
    const path = componentPath(doc.slug);
    pages.push({
      path,
      file: `components/${doc.slug}/index.html`,
      html: layout({
        path,
        title: doc.title,
        description: doc.summary,
        sections,
        frameworks,
        body: componentPage(doc, frameworks, list[i - 1], list[i + 1]),
      }),
    });
  });
  return pages;
}
