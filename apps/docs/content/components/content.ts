import type { ComponentDoc } from "../types.ts";

const MERCHANTS = ["Fresh Mart", "City Transit", "Corner Café", "Book Nook", "Power Co."];
const CATEGORIES = ["Groceries", "Transport", "Eating out", "Leisure", "Bills"];
/** Enough rows to scroll the table under its sticky header, rendered at build time. */
const rows = Array.from({ length: 12 }, (_, i) => {
  const amount = ((i * 37.13) % 180) + 4.5;
  return `                <tr><td>Dec ${12 - i}</td><td>${MERCHANTS[i % 5]}</td><td>${CATEGORIES[i % 5]}</td><td data-numeric>$${amount.toFixed(2)}</td></tr>`;
}).join("\n");

export const content: ComponentDoc[] = [
  {
    slug: "avatar",
    title: "Avatar",
    group: "Content",
    summary:
      "A person's picture or initials. A broken image falls back to the initials in its alt text, with no JS.",
    js: "none",
    tokens: ["avatar"],
    examples: [
      {
        name: "sizes",
        title: "Sizes",
        html: `
          <div class="sn-cluster">
            <span class="sn-avatar" data-size="s" role="img" aria-label="Ada Lovelace">AL</span>
            <span class="sn-avatar" role="img" aria-label="Grace Hopper">GH</span>
            <span class="sn-avatar" data-size="l" role="img" aria-label="Alan Turing">AT</span>
          </div>`,
      },
      {
        name: "group",
        title: "Group and fallback",
        note: "The second avatar's image is missing: its <code>alt</code> initials show instead.",
        html: `
          <div class="sn-avatar-group">
            <span class="sn-avatar" role="img" aria-label="Ada Lovelace">AL</span>
            <span class="sn-avatar" role="img" aria-label="Broken image falls back"><img src="/missing.png" alt="BI" /></span>
            <span class="sn-avatar" role="img" aria-label="Katherine Johnson">KJ</span>
            <span class="sn-avatar" role="img" aria-label="4 more">+4</span>
          </div>`,
      },
    ],
    a11y: [
      'The wrapper is <code>role="img"</code> named with the full name; initials alone are not a name.',
    ],
  },
  {
    slug: "kbd-link",
    title: "Kbd & link",
    group: "Content",
    summary: "Keyboard keys and inline links. External links get an arrow automatically.",
    js: "none",
    tokens: ["kbd", "link"],
    examples: [
      {
        name: "inline",
        title: "In running text",
        html: `
          <p>
            Press <kbd class="sn-kbd">⌘</kbd> <kbd class="sn-kbd">K</kbd> to search. Read the
            <a class="sn-link" href="#inline">statement</a>, the
            <a class="sn-link" data-tone="quiet" href="#inline">quiet link</a> or the
            <a class="sn-link" href="https://example.com" target="_blank" rel="noopener">docs</a>.
          </p>`,
      },
    ],
    a11y: [
      "Links are underlined, so they never rely on colour alone.",
      'Say in the text when a link opens a new tab, or avoid <code>target="_blank"</code>.',
    ],
  },
  {
    slug: "empty-state",
    title: "Empty state",
    group: "Content",
    summary: "What to show when there is nothing yet, and the one action that fixes it.",
    js: "none",
    tokens: ["empty"],
    examples: [
      {
        name: "basic",
        title: "Empty state",
        html: `
          <div class="sn-empty">
            <span class="sn-empty-icon" aria-hidden="true">🧾</span>
            <h3 class="sn-empty-title">No transactions yet</h3>
            <p>Connect an account and your spending shows up here within a few minutes.</p>
            <button class="sn-button">Connect account</button>
          </div>`,
      },
    ],
    a11y: ["Use a heading level that fits the page outline; the class only sets the look."],
  },
  {
    slug: "table",
    title: "Table",
    group: "Content",
    summary:
      "A data table with optional sticky header, zebra rows and compact density. Numbers align to the end in tabular figures.",
    js: "none",
    native: "<table>",
    tokens: ["table"],
    examples: [
      {
        name: "sticky",
        title: "Sticky, zebra",
        html: `
          <div class="sn-table-wrap" style="max-block-size: 240px">
            <table class="sn-table" data-sticky data-zebra>
              <caption>Sticky header, zebra rows, end-aligned numbers.</caption>
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Merchant</th>
                  <th scope="col">Category</th>
                  <th scope="col" data-numeric aria-sort="descending">Amount</th>
                </tr>
              </thead>
              <tbody>
${rows}
              </tbody>
            </table>
          </div>`,
      },
    ],
    a11y: [
      '<code>scope="col"</code> on header cells and a <code>&lt;caption&gt;</code> name the table and its columns.',
      "<code>aria-sort</code> on the sorted column is announced and draws the arrow.",
      "The wrapper scrolls horizontally on narrow screens instead of squashing columns.",
    ],
  },
  {
    slug: "accordion",
    title: "Accordion",
    group: "Content",
    summary:
      "Disclosure sections built on <details>. Siblings with the same name close each other, and the height animates where supported.",
    js: "none",
    native: "<details name>",
    tokens: ["accordion"],
    examples: [
      {
        name: "exclusive",
        title: "Exclusive",
        note: 'Siblings share <code>name="faq"</code>, so opening one closes the others. Height animates in Chromium (<code>interpolate-size</code>); other browsers open instantly.',
        html: `
          <div>
            <details class="sn-accordion" name="faq" open>
              <summary>How often do balances update?</summary>
              <div>Every morning, and whenever you pull to refresh.</div>
            </details>
            <details class="sn-accordion" name="faq">
              <summary>Can I split a transaction?</summary>
              <div>Yes. Open it and choose Split to divide it across categories.</div>
            </details>
            <details class="sn-accordion" name="faq">
              <summary>Is my data shared?</summary>
              <div>Never. It stays in your account.</div>
            </details>
          </div>`,
      },
      {
        name: "expand-all",
        title: "Expand all",
        note: "For FAQs people scan, let them open everything at once. <code>enhance()</code> wires the button; its label and <code>aria-expanded</code> follow the sections.",
        html: `
          <div class="sn-stack">
            <button class="sn-button" data-variant="ghost" data-sn="accordion-all" aria-controls="faq-all" aria-expanded="false" data-expand="Expand all" data-collapse="Collapse all" style="align-self: start">Expand all</button>
            <div id="faq-all">
              <details class="sn-accordion">
                <summary>Which banks are supported?</summary>
                <div>Most UK and EU banks through Open Banking.</div>
              </details>
              <details class="sn-accordion">
                <summary>Can I export my data?</summary>
                <div>Yes, as CSV from Settings.</div>
              </details>
              <details class="sn-accordion">
                <summary>How do I close my account?</summary>
                <div>From Settings, then Account. Your data is deleted within 30 days.</div>
              </details>
            </div>
          </div>`,
      },
    ],
    a11y: [
      "<code>&lt;summary&gt;</code> is the button: Enter and Space toggle it, and its state is announced.",
      "Find-in-page opens a closed section that contains the match.",
      'Write each summary as the question or topic itself; avoid vague labels like "More". Keep content people need to finish a task out of accordions.',
      "The Expand all button reports <code>aria-expanded</code> for the whole group and names the group with <code>aria-controls</code>.",
    ],
  },
  {
    slug: "stat",
    title: "Stat",
    group: "Content",
    summary:
      "A KPI tile: a label, a big number and how it moved. Direction and tone are separate, because up is good for savings and bad for spending.",
    js: "none",
    tokens: ["stat"],
    examples: [
      {
        name: "row",
        title: "A row of stats",
        html: `
          <div class="sn-grid" style="--min: 180px">
            <div class="sn-stat">
              <span class="sn-stat-label">Spent this month</span>
              <span class="sn-stat-value" data-numeric>$2,418</span>
              <span class="sn-stat-delta" data-trend="up" data-tone="bad">12% vs November</span>
            </div>
            <div class="sn-stat">
              <span class="sn-stat-label">Saved</span>
              <span class="sn-stat-value" data-numeric>$860</span>
              <span class="sn-stat-delta" data-trend="up" data-tone="good">8% vs November</span>
            </div>
            <div class="sn-stat">
              <span class="sn-stat-label">Subscriptions</span>
              <span class="sn-stat-value" data-numeric>7</span>
              <span class="sn-stat-delta">No change</span>
            </div>
          </div>`,
      },
    ],
    a11y: [
      'The arrow is decorative; write the direction in the delta text too ("up 12%" or "12% more than"), so it never rests on the arrow or the colour.',
    ],
  },
  {
    slug: "timeline",
    title: "Timeline",
    group: "Content",
    summary: "Events in order on a rail, each with a time. A tone colours an event's dot.",
    js: "none",
    native: "<ol>",
    tokens: ["timeline"],
    examples: [
      {
        name: "basic",
        title: "Timeline",
        html: `
          <ol class="sn-timeline">
            <li data-tone="ok"><time datetime="2026-12-14">Dec 14</time><p>Refund of $42.00 received</p></li>
            <li><time datetime="2026-12-12">Dec 12</time><p>Dispute opened with Book Nook</p></li>
            <li data-tone="negative"><time datetime="2026-12-10">Dec 10</time><p>Duplicate charge flagged</p></li>
            <li data-tone="info"><time datetime="2026-12-09">Dec 9</time><p>Card ending 4242 added</p></li>
          </ol>`,
      },
    ],
    a11y: [
      "An ordered list, so screen readers say how many events there are; <code>&lt;time datetime&gt;</code> gives machines the exact date.",
      "Dot colours are decoration: say what happened in the text.",
    ],
  },
  {
    slug: "carousel",
    title: "Carousel",
    group: "Content",
    summary:
      "A scroll-snap carousel. Where supported, the browser draws previous/next buttons and dot markers itself; elsewhere it is a swipeable row.",
    js: "none",
    native: "::scroll-button",
    tokens: ["carousel"],
    examples: [
      {
        name: "basic",
        title: "Carousel",
        html: `
          <div class="sn-carousel" role="region" aria-roledescription="carousel" aria-label="Offers" tabindex="0">
            <section class="sn-carousel-item sn-card" role="group" aria-label="1 of 4"><h3 class="sn-card-title">5% back on groceries</h3><p>At Fresh Mart until the end of January.</p></section>
            <section class="sn-carousel-item sn-card" role="group" aria-label="2 of 4"><h3 class="sn-card-title">No fees abroad</h3><p>Spend in any currency at the real rate.</p></section>
            <section class="sn-carousel-item sn-card" role="group" aria-label="3 of 4"><h3 class="sn-card-title">Round-ups</h3><p>Save the change from every purchase.</p></section>
            <section class="sn-carousel-item sn-card" role="group" aria-label="4 of 4"><h3 class="sn-card-title">Shared budgets</h3><p>Plan the holidays together.</p></section>
          </div>`,
      },
      {
        name: "peek",
        title: "Several per view",
        note: "Set <code>--sn-carousel-item-width</code> below 100% to show the next slide peeking in.",
        html: `
          <div class="sn-carousel" role="region" aria-roledescription="carousel" aria-label="Categories" tabindex="0" style="--sn-carousel-item-width: 40%">
            <div class="sn-carousel-item sn-stat" role="group" aria-label="Groceries"><span class="sn-stat-label">Groceries</span><span class="sn-stat-value" data-numeric>$612</span></div>
            <div class="sn-carousel-item sn-stat" role="group" aria-label="Transport"><span class="sn-stat-label">Transport</span><span class="sn-stat-value" data-numeric>$184</span></div>
            <div class="sn-carousel-item sn-stat" role="group" aria-label="Eating out"><span class="sn-stat-label">Eating out</span><span class="sn-stat-value" data-numeric>$296</span></div>
            <div class="sn-carousel-item sn-stat" role="group" aria-label="Bills"><span class="sn-stat-label">Bills</span><span class="sn-stat-value" data-numeric>$540</span></div>
          </div>`,
      },
    ],
    a11y: [
      'The scroller is a labelled <code>role="region"</code> with <code>tabindex="0"</code>, so arrow keys scroll it; each slide is a named group ("1 of 4").',
      "The native buttons and markers are real focusable controls with accessible names; nothing auto-advances.",
      "Scrolling is smooth only when the user has not asked for reduced motion.",
    ],
  },
  {
    slug: "tree-view",
    title: "Tree view",
    group: "Content",
    summary:
      "A hierarchy to browse and pick from, like folders. Arrow keys walk and open it; collapsed branches are hidden by CSS.",
    js: "enhance",
    native: 'role="tree"',
    tokens: ["tree"],
    examples: [
      {
        name: "basic",
        title: "Tree",
        html: `
          <ul class="sn-tree" role="tree" aria-label="Categories" style="max-inline-size: 320px">
            <li role="treeitem" aria-expanded="true" aria-selected="false" tabindex="0">
              <span class="sn-tree-label">Living</span>
              <ul role="group">
                <li role="treeitem" aria-selected="true" tabindex="-1"><span class="sn-tree-label">Groceries</span></li>
                <li role="treeitem" aria-expanded="false" aria-selected="false" tabindex="-1">
                  <span class="sn-tree-label">Home</span>
                  <ul role="group">
                    <li role="treeitem" aria-selected="false" tabindex="-1"><span class="sn-tree-label">Rent</span></li>
                    <li role="treeitem" aria-selected="false" tabindex="-1"><span class="sn-tree-label">Power</span></li>
                  </ul>
                </li>
              </ul>
            </li>
            <li role="treeitem" aria-expanded="false" aria-selected="false" tabindex="-1">
              <span class="sn-tree-label">Fun</span>
              <ul role="group">
                <li role="treeitem" aria-selected="false" tabindex="-1"><span class="sn-tree-label">Eating out</span></li>
                <li role="treeitem" aria-selected="false" tabindex="-1"><span class="sn-tree-label">Travel</span></li>
              </ul>
            </li>
            <li role="treeitem" aria-selected="false" tabindex="-1"><span class="sn-tree-label">Savings</span></li>
          </ul>`,
      },
    ],
    a11y: [
      "One item is in the tab order (roving tabindex); Up and Down walk the visible items, Right opens or enters a branch, Left closes or steps out, Home and End jump, letters type ahead.",
      "<code>aria-expanded</code> on branches and <code>aria-selected</code> on items are announced; collapsed children are <code>display: none</code>, so they are skipped by everything.",
      'Use a label that is a link (<code>&lt;a class="sn-tree-label" href&gt;</code>) for navigation trees: Enter follows it.',
    ],
  },
];
