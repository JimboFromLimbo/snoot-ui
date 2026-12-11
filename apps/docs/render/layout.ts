import { themeScript } from "@snootui/core/theme";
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

/** The full HTML document for one page. */
export function layout(o: {
  path: string;
  title: string;
  description: string;
  sections: NavSection[];
  body: string;
}): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(o.title)} · snoot/ui</title>
<meta name="description" content="${esc(o.description)}" />
<script>${themeScript}</script>
<script type="module" src="/src/main.ts"></script>
</head>
<body class="sn-root">
<a class="docs-skip" href="#main">Skip to content</a>
<header class="docs-header">
  <button class="sn-button docs-menu-button" data-variant="icon" commandfor="docs-nav-sheet" command="show-modal" aria-label="Open navigation">☰</button>
  <a class="docs-brand" href="/">snoot<span>/</span>ui</a>
  <div class="docs-pickers">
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
