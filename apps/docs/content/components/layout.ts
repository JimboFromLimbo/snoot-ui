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
    react: `
      import { Card } from "@snootui/react";

      <Card hero as="article">…</Card>`,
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
    react: `
      import { Separator } from "@snootui/react";

      <Separator />
      <Separator>or</Separator>
      <Separator vertical />`,
  },
];
