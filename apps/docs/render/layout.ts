import { themeScript } from "@snootui/core/theme";
import { DEFAULT_FRAMEWORK, type Framework } from "./frameworks.ts";
import { esc } from "./html.ts";

export type NavSection = { title: string; links: Array<{ href: string; title: string }> };

function nav(sections: NavSection[], current: string, label: string): string {
  return `<nav class="docs-nav" aria-label="${label}">${sections
    .map(
      (s) =>
        `<p class="docs-nav-title">${esc(s.title)}</p><ul>${s.links
          .map(
            (l) =>
              `<li><a href="${l.href}"${l.href === current ? ' aria-current="page"' : ""}>${esc(l.title)}</a></li>`,
          )
          .join("")}</ul>`,
    )
    .join("")}</nav>`;
}

const THEMES = [
  ["", "Sticker"],
  ["soft", "Soft"],
  ["midnight", "Midnight"],
  ["terminal", "Terminal"],
  ["high-contrast", "High contrast"],
  ["custom", "Custom (studio)"],
];

/**
 * Keep the sidebar where the reader left it across page loads, or else bring the current page's
 * link into view. Inline right after the sidebar so it runs before first paint, and again on
 * pagereveal because a prerendered page ran this before the reader scrolled.
 */
const SIDEBAR_SCROLL = `(function(){var s=document.currentScript.previousElementSibling,k="sn-docs-nav";
function restore(){try{var y=sessionStorage.getItem(k);if(y!==null)s.scrollTop=+y;else{var a=s.querySelector("[aria-current]");
if(a)s.scrollTop=a.offsetTop-s.clientHeight/3}}catch(e){}}
restore();addEventListener("pagereveal",restore);
s.addEventListener("scroll",function(){try{sessionStorage.setItem(k,s.scrollTop)}catch(e){}},{passive:true})})()`;

const FRAMEWORK_KEY = "sn-docs-framework";

/**
 * Pick the stored framework before first paint, so code for the others never flashes. Without
 * JS there is no attribute and every framework's code shows, each block labelled.
 */
const frameworkScript = (ids: string[]) =>
  `(function(){var f;try{f=localStorage.getItem("${FRAMEWORK_KEY}")}catch(e){}
document.documentElement.dataset.framework=${JSON.stringify(ids)}.indexOf(f)>-1?f:"${DEFAULT_FRAMEWORK}"})()`;

/** The full HTML document for one page. */
export function layout(o: {
  path: string;
  title: string;
  description: string;
  sections: NavSection[];
  frameworks: Pick<Framework, "id" | "label">[];
  body: string;
}): string {
  const ids = o.frameworks.map((f) => f.id);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(o.title)} · snoot/ui</title>
<meta name="description" content="${esc(o.description)}" />
<script>${themeScript}</script>
<script>${frameworkScript(ids)}</script>
<link rel="stylesheet" href="/src/styles.css" />
<script type="module" src="/src/main.ts"></script>
<!-- Prerender a docs page once the pointer rests on its link, so the click is instant; prefetch
     where prerendering is unavailable (data saver, extensions, memory pressure). -->
<script type="speculationrules">{"prerender":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}],"prefetch":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}</script>
</head>
<body class="sn-root">
<a class="docs-skip" href="#main">Skip to content</a>
<header class="docs-header">
  <button class="sn-button docs-menu-button" data-variant="icon" commandfor="docs-nav-sheet" command="show-modal" aria-label="Open navigation">☰</button>
  <a class="docs-brand" href="/">snoot<span>/</span>ui</a>
  <div class="docs-pickers">
    <select class="sn-select" id="framework" aria-label="Framework" data-key="${FRAMEWORK_KEY}">${o.frameworks
      .map((f) => `<option value="${f.id}">${esc(f.label)}</option>`)
      .join("")}</select>
    <select class="sn-select" id="theme" aria-label="Theme">${THEMES.map(
      ([v, l]) => `<option value="${v}">${l}</option>`,
    ).join("")}</select>
    <select class="sn-select" id="scheme" aria-label="Colour scheme">
      <option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>
    </select>
  </div>
</header>
<div class="docs-shell">
  <aside class="docs-sidebar">${nav(o.sections, o.path, "Docs")}</aside>
  <script>${SIDEBAR_SCROLL}</script>
  <main id="main" class="docs-main">
${o.body}
  </main>
</div>
<dialog class="sn-dialog" id="docs-nav-sheet" data-side="left" closedby="any" data-light-dismiss aria-label="Navigation">
${nav(o.sections, o.path, "Docs (menu)")}
</dialog>
</body>
</html>
`;
}
