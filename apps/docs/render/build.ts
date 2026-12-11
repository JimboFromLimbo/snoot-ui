import { components, guides, GROUPS } from "../content/site.ts";
import type { ComponentDoc, Example } from "../content/types.ts";
import { dedent, esc, highlight, stripDemo } from "./html.ts";
import { layout, type NavSection } from "./layout.ts";
import { hasTokens, tokenTable } from "./tokens.ts";

export type Page = { path: string; file: string; html: string };

export const componentPath = (slug: string) => `/components/${slug}/`;
export const guidePath = (slug: string) => (slug === "index" ? "/" : `/guides/${slug}/`);

const JS_LABEL: Record<ComponentDoc["js"], string> = {
  none: "No JavaScript",
  enhance: "Behaviour from enhance()",
  api: "JavaScript API",
};

function codeBlock(code: string): string {
  return `<div class="docs-code"><button class="sn-button docs-copy" data-variant="ghost" data-size="compact" data-copy aria-label="Copy code">Copy</button><pre tabindex="0"><code>${highlight(code)}</code></pre></div>`;
}

function example(e: Example): string {
  const html = dedent(e.html);
  return `<section class="docs-example" id="${e.name}" data-example="${e.name}" aria-labelledby="${e.name}-title">
  <h3 id="${e.name}-title"><a href="#${e.name}">${esc(e.title)}</a></h3>
  ${e.note ? `<p class="docs-note">${e.note}</p>` : ""}
  <div class="docs-preview${e.preview ? ` ${e.preview}` : ""}">
${html}
  </div>
  ${codeBlock(e.code ? dedent(e.code) : stripDemo(html))}
</section>`;
}

function componentPage(doc: ComponentDoc, prev?: ComponentDoc, next?: ComponentDoc): string {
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
${doc.examples.map(example).join("\n")}
${doc.react ? `<h2 id="react">React</h2>${codeBlock(dedent(doc.react))}` : ""}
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
export function renderSite(): Page[] {
  const sections = navSections();
  const list = ordered();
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
        body: componentPage(doc, list[i - 1], list[i + 1]),
      }),
    });
  });
  return pages;
}
