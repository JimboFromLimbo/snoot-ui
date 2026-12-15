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
    a11y: [
      "Arrow links carry an <code>aria-label</code>; a disabled edge is not a link at all.",
      "React's <code>pageWindow(page, count)</code> picks which numbers to show, if you render your own.",
    ],
  },
  {
    slug: "steps",
    title: "Steps",
    group: "Navigation",
    summary:
      'Progress through a fixed sequence. Mark the current step with aria-current="step"; the steps before it show as done with no other markup.',
    js: "none",
    native: "<ol>",
    tokens: ["steps"],
    examples: [
      {
        name: "horizontal",
        title: "Horizontal",
        html: `
          <ol class="sn-steps" aria-label="Sign-up progress">
            <li>Account</li>
            <li>Bank</li>
            <li aria-current="step">Budgets</li>
            <li>Done</li>
          </ol>`,
      },
      {
        name: "vertical",
        title: "Vertical",
        html: `
          <ol class="sn-steps" data-orientation="vertical" aria-label="Transfer progress">
            <li>Requested</li>
            <li aria-current="step">Sent to bank</li>
            <li>Arrived</li>
          </ol>`,
      },
    ],
    a11y: [
      '<code>aria-current="step"</code> is announced as "current step"; done steps say "Done:" before their name.',
      "An ordered list gives the count and position for free.",
    ],
  },
  {
    slug: "navigation-menu",
    title: "Navigation menu",
    group: "Navigation",
    summary:
      "Site navigation with flyout panels. Each panel is a native popover, so it opens on click with no JS; enhance() adds arrow keys and hover switching.",
    js: "enhance",
    native: "popover",
    tokens: ["navmenu", "popover"],
    examples: [
      {
        name: "basic",
        title: "Navigation menu",
        preview: "docs-preview--tall",
        html: `
          <nav class="sn-navmenu" aria-label="Product">
            <ul>
              <li>
                <button popovertarget="nav-features">Features</button>
                <div class="sn-popover sn-navmenu-panel" id="nav-features" popover>
                  <a href="#basic"><strong>Budgets</strong><span>Plan every month in minutes</span></a>
                  <a href="#basic"><strong>Insights</strong><span>See where the money goes</span></a>
                  <a href="#basic"><strong>Goals</strong><span>Save for what matters</span></a>
                  <a href="#basic"><strong>Shared</strong><span>Budget with your household</span></a>
                </div>
              </li>
              <li>
                <button popovertarget="nav-learn">Learn</button>
                <div class="sn-popover sn-navmenu-panel" id="nav-learn" popover style="--columns: 1; --sn-navmenu-panel-width: 280px">
                  <a href="#basic"><strong>Guides</strong><span>Step by step</span></a>
                  <a href="#basic"><strong>Blog</strong><span>News and ideas</span></a>
                </div>
              </li>
              <li><a href="#basic">Pricing</a></li>
            </ul>
          </nav>`,
      },
    ],
    a11y: [
      "A labelled <code>&lt;nav&gt;</code> of links and disclosure buttons, not an ARIA menu: site navigation should read as links.",
      "The browser exposes each trigger's <code>aria-expanded</code> from its popover; Esc closes and returns focus to the trigger.",
      "Left and Right move between top-level items, Down enters a panel, Up and Down move within it.",
    ],
  },
];
