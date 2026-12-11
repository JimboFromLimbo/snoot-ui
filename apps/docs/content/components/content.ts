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
    react: `
      import { Avatar, AvatarGroup } from "@snootui/react";

      <AvatarGroup>
        <Avatar name="Ada Lovelace" src="/ada.jpg" />
        <Avatar name="Grace Hopper" size="l" />
      </AvatarGroup>`,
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
    react: `
      import { Kbd, Link } from "@snootui/react";

      <Kbd>⌘</Kbd> <Kbd>K</Kbd>
      <Link href="/statement">statement</Link>
      <Link href="https://example.com" target="_blank">docs</Link> {/* rel="noopener" added */}`,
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
    react: `
      import { Button, EmptyState } from "@snootui/react";

      <EmptyState icon="🧾" title="No transactions yet" action={<Button>Connect account</Button>}>
        Connect an account and your spending shows up here.
      </EmptyState>`,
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
    react: `
      import { Table } from "@snootui/react";

      <Table sticky zebra wrapStyle={{ maxBlockSize: 240 }}>
        <caption>December</caption>
        <thead>…</thead>
        <tbody>…</tbody>
      </Table>`,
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
    react: `
      import { Accordion } from "@snootui/react";

      <Accordion title="How often do balances update?" name="faq" open>
        Every morning.
      </Accordion>

      // Expand all: plain markup, wired by enhance() from @snootui/core.
      <button className="sn-button" data-variant="ghost" data-sn="accordion-all"
        aria-controls="faq" aria-expanded={false}
        data-expand="Expand all" data-collapse="Collapse all">Expand all</button>`,
    a11y: [
      "<code>&lt;summary&gt;</code> is the button: Enter and Space toggle it, and its state is announced.",
      "Find-in-page opens a closed section that contains the match.",
      'Write each summary as the question or topic itself; avoid vague labels like "More". Keep content people need to finish a task out of accordions.',
      "The Expand all button reports <code>aria-expanded</code> for the whole group and names the group with <code>aria-controls</code>.",
    ],
  },
];
