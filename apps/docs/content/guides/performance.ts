import type { Guide } from "../types.ts";

export const performance: Guide = {
  slug: "performance",
  title: "Performance",
  summary:
    "Small budgets, zero-specificity CSS, one delegated listener per event and compositor-only motion.",
  body: `
<p class="sn-eyebrow">Guide</p>
<h1>Performance</h1>
<p class="docs-lede">The library is built so that adding a component costs bytes, never listeners
or layout work.</p>

<h2 id="listeners">One listener per event</h2>
<p><code>enhance()</code> adds a single click, keydown, input and toggle listener at the root.
Components added later, by any framework or by <code>innerHTML</code>, work immediately, and
there is nothing to clean up when they leave.</p>
<section class="sn-card sn-stack">
  <div><button class="sn-button" data-variant="secondary" id="stress">Render 2,000 tab groups</button></div>
  <p id="stress-result" class="sn-eyebrow" aria-live="polite"></p>
  <div id="stress-host" class="sn-defer" style="--sn-defer-size: 4000px; max-height: 320px; overflow: auto"></div>
</section>

<h2 id="css">CSS that never fights you</h2>
<ul class="docs-list">
  <li>Every rule sits in a cascade layer and inside <code>:where()</code>: zero specificity, so your styles win.</li>
  <li>Per-component files let you ship only what a page uses.</li>
  <li><code>.sn-defer</code> skips layout and paint for off-screen sections with <code>content-visibility: auto</code>.</li>
</ul>

<h2 id="budgets">Budgets</h2>
<p>Each package has a brotli size budget checked on every change: the CSS bundle, the core
behaviours and the React components. Raising one is a recorded decision.</p>
`,
};
