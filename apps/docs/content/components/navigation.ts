import type { ComponentDoc } from "../types.ts";

export const navigation: ComponentDoc[] = [
  {
    slug: "tabs",
    title: "Tabs",
    group: "Navigation",
    summary:
      "WAI-ARIA tabs. Clicks and arrow keys are handled by one delegated listener, however many tab groups the page has.",
    js: "enhance",
    native: 'role="tablist"',
    tokens: ["tabs"],
    examples: [
      {
        name: "basic",
        title: "Tabs",
        html: `
          <div class="sn-tabs" data-sn="tabs">
            <div role="tablist" aria-label="Account views">
              <button role="tab" id="tab-1" aria-selected="true" aria-controls="panel-1">Overview</button>
              <button role="tab" id="tab-2" aria-selected="false" aria-controls="panel-2" tabindex="-1">Transactions</button>
              <button role="tab" id="tab-3" aria-selected="false" aria-controls="panel-3" tabindex="-1">Settings</button>
            </div>
            <div role="tabpanel" id="panel-1" aria-labelledby="tab-1">Arrow keys move between tabs. Home and End jump to the ends.</div>
            <div role="tabpanel" id="panel-2" aria-labelledby="tab-2" hidden>Your transactions.</div>
            <div role="tabpanel" id="panel-3" aria-labelledby="tab-3" hidden>Settings panel.</div>
          </div>`,
      },
    ],
    react: `
      import { Tabs } from "@snootui/react";

      <Tabs
        label="Account views"
        tabs={[
          { value: "overview", label: "Overview", panel: <Overview /> },
          { value: "tx", label: "Transactions", panel: <Transactions /> },
        ]}
      />`,
    a11y: [
      "Only the selected tab is in the tab order (roving tabindex); arrows move between tabs.",
      "Render the right <code>aria-selected</code>, <code>tabindex</code> and <code>hidden</code> on the server, so the first paint is correct.",
    ],
  },
  {
    slug: "breadcrumb",
    title: "Breadcrumb",
    group: "Navigation",
    summary: "Where this page sits in the hierarchy. Separators are drawn by CSS.",
    js: "none",
    tokens: ["breadcrumb"],
    examples: [
      {
        name: "basic",
        title: "Breadcrumb",
        html: `
          <nav class="sn-breadcrumb" aria-label="Breadcrumb">
            <ol>
              <li><a href="#basic">Home</a></li>
              <li><a href="#basic">Budgets</a></li>
              <li><a href="#basic" aria-current="page">Groceries</a></li>
            </ol>
          </nav>`,
      },
    ],
    react: `
      import { Breadcrumb } from "@snootui/react";

      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Budgets", href: "/budgets" }, { label: "Groceries" }]} />`,
    a11y: [
      'A <code>&lt;nav&gt;</code> landmark with its own label; <code>aria-current="page"</code> marks where you are.',
    ],
  },
  {
    slug: "pagination",
    title: "Pagination",
    group: "Navigation",
    summary: "Links between pages of results, with ellipses for long ranges.",
    js: "none",
    tokens: ["pagination"],
    examples: [
      {
        name: "basic",
        title: "Pagination",
        html: `
          <nav class="sn-pagination" aria-label="Pagination">
            <ul>
              <li><span aria-disabled="true" aria-hidden="true">‹</span></li>
              <li><a href="#basic" aria-current="page">1</a></li>
              <li><a href="#basic">2</a></li>
              <li><a href="#basic">3</a></li>
              <li><span>…</span></li>
              <li><a href="#basic">12</a></li>
              <li><a href="#basic" aria-label="Next page">›</a></li>
            </ul>
          </nav>`,
      },
    ],
    react: `
      import { Pagination } from "@snootui/react";

      <Pagination page={1} count={12} href={(p) => \`?page=\${p}\`} />`,
    a11y: [
      "Arrow links carry an <code>aria-label</code>; a disabled edge is not a link at all.",
      "React's <code>pageWindow(page, count)</code> picks which numbers to show, if you render your own.",
    ],
  },
];
