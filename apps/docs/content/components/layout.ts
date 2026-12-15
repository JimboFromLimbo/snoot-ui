import type { ComponentDoc } from "../types.ts";

export const layoutDocs: ComponentDoc[] = [
  {
    slug: "card",
    title: "Card",
    group: "Layout",
    summary:
      "A surface that groups related content. Use the hero tone for the one accent panel on a screen.",
    js: "none",
    tokens: ["card"],
    examples: [
      {
        name: "basic",
        title: "Cards",
        html: `
          <div class="sn-grid" style="--min: 220px">
            <section class="sn-card">
              <p class="sn-eyebrow">December</p>
              <h3 class="sn-card-title">Spent $1,284</h3>
              <p>$216 left in your budget.</p>
            </section>
            <section class="sn-card" data-tone="hero">
              <p class="sn-eyebrow">Goal</p>
              <h3 class="sn-card-title">Holiday fund</h3>
              <p>72% saved.</p>
            </section>
          </div>`,
      },
    ],
  },
  {
    slug: "stack-cluster-grid",
    title: "Stack, cluster & grid",
    group: "Layout",
    summary:
      "Three layout primitives with one --gap knob: vertical rhythm, a wrapping row, and an auto-filling grid with no media queries.",
    js: "none",
    examples: [
      {
        name: "primitives",
        title: "Primitives",
        note: "<code>.sn-grid</code> fits as many <code>--min</code>-wide columns as the container allows.",
        html: `
          <div class="sn-stack">
            <div class="sn-cluster">
              <span class="sn-chip">cluster</span><span class="sn-chip">wraps</span><span class="sn-chip">items</span>
            </div>
            <div class="sn-grid" style="--min: 120px; --gap: 12px">
              <div class="sn-card" style="--sn-card-pad: 12px">grid</div>
              <div class="sn-card" style="--sn-card-pad: 12px">auto</div>
              <div class="sn-card" style="--sn-card-pad: 12px">fill</div>
            </div>
          </div>`,
      },
      {
        name: "defer",
        title: "Deferred rendering",
        note: "<code>.sn-defer</code> sets <code>content-visibility: auto</code>: off-screen sections skip layout and paint until scrolled near. <code>--sn-defer-size</code> reserves their height.",
        html: `
          <section class="sn-card sn-defer" style="--sn-defer-size: 200px">A long, below-the-fold section.</section>`,
      },
    ],
  },
  {
    slug: "separator",
    title: "Separator",
    group: "Layout",
    summary: "A rule between content: horizontal, vertical, or with a label.",
    js: "none",
    native: "<hr>",
    tokens: ["separator"],
    examples: [
      {
        name: "kinds",
        title: "Kinds",
        html: `
          <div class="sn-stack">
            <hr class="sn-separator" />
            <div class="sn-separator" role="separator">or</div>
            <div class="sn-cluster" style="align-items: stretch">
              <span>Day</span>
              <div class="sn-separator" role="separator" aria-orientation="vertical"></div>
              <span>Week</span>
              <div class="sn-separator" role="separator" aria-orientation="vertical"></div>
              <span>Month</span>
            </div>
          </div>`,
      },
    ],
  },
  {
    slug: "sidebar",
    title: "Sidebar & app shell",
    group: "Layout",
    summary:
      "An app frame: a sidebar beside the content, stacked above it on narrow screens. Sections collapse with native <details>.",
    js: "none",
    native: "<details>",
    tokens: ["shell", "sidebar"],
    examples: [
      {
        name: "basic",
        title: "App shell",
        preview: "docs-preview--flush",
        html: `
          <div class="sn-shell" style="--sn-shell-min-height: 340px">
            <nav class="sn-sidebar" aria-label="Main">
              <a href="#basic" aria-current="page">Overview</a>
              <a href="#basic">Transactions</a>
              <details class="sn-sidebar-section" open>
                <summary>Budgets</summary>
                <a href="#basic">Groceries</a>
                <a href="#basic">Transport</a>
                <a href="#basic">Eating out</a>
              </details>
              <p class="sn-sidebar-label">Settings</p>
              <a href="#basic">Accounts</a>
              <a href="#basic">Notifications</a>
            </nav>
            <main>
              <h3>Overview</h3>
              <p>The content area scrolls with the page; the sidebar keeps its width.</p>
            </main>
          </div>`,
      },
    ],
    a11y: [
      'The sidebar is a labelled <code>&lt;nav&gt;</code> landmark and the content a <code>&lt;main&gt;</code>; <code>aria-current="page"</code> marks where you are.',
      "Collapsible sections are <code>&lt;details&gt;</code>, so they open with Enter or Space and are announced as expanded or collapsed.",
      'On phones, put the same nav in a <a href="../sheet/">sheet</a> opened from a menu button.',
    ],
  },
  {
    slug: "scroll-area",
    title: "Scroll area",
    group: "Layout",
    summary:
      "A scroll box with thin themed scrollbars, a stable gutter, contained overscroll and edge shadows that show only while there is more to see. No JS.",
    js: "none",
    native: "scrollbar-color",
    tokens: ["scroll"],
    examples: [
      {
        name: "vertical",
        title: "Vertical",
        html: `
          <div class="sn-scroll" tabindex="0" role="region" aria-label="Recent activity" style="--sn-scroll-max-height: 180px">
            <ol class="sn-timeline" style="padding: var(--sn-space-3)">
              <li><time>Dec 14</time><p>Fresh Mart, $54.20</p></li>
              <li><time>Dec 13</time><p>City Transit, $3.60</p></li>
              <li><time>Dec 13</time><p>Corner Café, $6.50</p></li>
              <li><time>Dec 12</time><p>Book Nook, $24.99</p></li>
              <li><time>Dec 11</time><p>Power Co., $88.10</p></li>
              <li><time>Dec 10</time><p>Fresh Mart, $31.75</p></li>
            </ol>
          </div>`,
      },
      {
        name: "horizontal",
        title: "Horizontal",
        html: `
          <div class="sn-scroll" data-axis="x" tabindex="0" role="region" aria-label="Accounts">
            <div class="sn-cluster" style="flex-wrap: nowrap; padding: var(--sn-space-3); inline-size: max-content">
              <span class="sn-chip">Everyday</span><span class="sn-chip">Bills</span><span class="sn-chip">Holiday fund</span><span class="sn-chip">Emergency</span><span class="sn-chip">Car</span><span class="sn-chip">Gifts</span><span class="sn-chip">House deposit</span><span class="sn-chip">Investments</span><span class="sn-chip">Kids</span><span class="sn-chip">Pets</span>
            </div>
          </div>`,
      },
    ],
    a11y: [
      'Give the box <code>tabindex="0"</code> and a labelled <code>role="region"</code>, so keyboard users can focus and scroll it.',
      "The scrollbars are the native ones, restyled, so they keep every platform's scrolling behaviour.",
    ],
  },
  {
    slug: "resizable",
    title: "Resizable panes",
    group: "Layout",
    summary:
      "Two panes with a draggable divider. It is a focusable separator too, so arrow keys resize it, and its value says where it is.",
    js: "enhance",
    native: 'role="separator"',
    tokens: ["split"],
    examples: [
      {
        name: "horizontal",
        title: "Side by side",
        html: `
          <div class="sn-split sn-card" style="--split: 35%; block-size: 200px; padding: 0">
            <section style="padding: var(--sn-space-4)"><h3 class="sn-card-title">Accounts</h3><p>Drag the divider, or focus it and use the arrow keys.</p></section>
            <div role="separator" aria-orientation="vertical" aria-label="Resize accounts" tabindex="0" aria-valuenow="35" aria-valuemin="20" aria-valuemax="70"></div>
            <section style="padding: var(--sn-space-4)"><h3 class="sn-card-title">Transactions</h3><p>The second pane takes the rest.</p></section>
          </div>`,
      },
      {
        name: "vertical",
        title: "Stacked",
        html: `
          <div class="sn-split sn-card" data-orientation="vertical" style="--split: 50%; block-size: 240px; padding: 0">
            <section style="padding: var(--sn-space-4)">Chart</section>
            <div role="separator" aria-orientation="horizontal" aria-label="Resize chart" tabindex="0" aria-valuenow="50" aria-valuemin="25" aria-valuemax="75"></div>
            <section style="padding: var(--sn-space-4)">Table</section>
          </div>`,
      },
    ],
    a11y: [
      'A focusable <code>role="separator"</code> with <code>aria-valuenow</code>, min and max is the WAI-ARIA window splitter: arrows step by <code>data-step</code> (5%), Home and End go to the limits.',
      "Name it after the pane it resizes, and keep the hit area wide (9px) even though the line is thin.",
      "Listen for <code>sn-resize</code> (bubbles, <code>detail.value</code> in %) to remember the size.",
    ],
  },
];
