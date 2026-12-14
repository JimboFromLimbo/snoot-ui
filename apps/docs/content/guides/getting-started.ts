import type { Guide } from "../types.ts";
import { code } from "./code.ts";

export const gettingStarted: Guide = {
  slug: "index",
  title: "Getting started",
  summary:
    "snoot/ui is a framework-agnostic, performance-first UI library: components are a class plus data attributes on native HTML.",
  body: `
<p class="sn-eyebrow">Framework-agnostic · CSS first</p>
<h1>snoot/ui</h1>
<p class="docs-lede">Components are a class and a few <code>data-*</code> attributes on native HTML.
The browser does the hard parts: dialogs, popovers, validation, disclosure. A few kilobytes of
JavaScript cover what it cannot, through one delegated listener per event type.</p>

<div class="sn-grid docs-stats" style="--min: 180px">
  <div class="sn-card"><p class="sn-eyebrow">CSS + default theme</p><p class="docs-stat">7.3 KB</p></div>
  <div class="sn-card"><p class="sn-eyebrow">All behaviours</p><p class="docs-stat">3.0 KB</p></div>
  <div class="sn-card"><p class="sn-eyebrow">React components</p><p class="docs-stat">3.7 KB</p></div>
</div>
<p class="docs-note">Brotli-compressed. Every change is checked against these budgets.</p>

<h2 id="install">Install</h2>
${code("pnpm add @snootui/css @snootui/core\n# React\npnpm add @snootui/react")}

<h2 id="html">Plain HTML</h2>
<p>Load the CSS, call <code>enhance()</code> once, and write markup. Everything on these pages is
copyable as-is.</p>
${code(
  `
  import "@snootui/css";
  import { enhance } from "@snootui/core";

  enhance(); // one listener per event type, for the whole document`,
)}
${code(
  `
  <body class="sn-root">
    <button class="sn-button" commandfor="hello" command="show-modal">Say hello</button>
    <dialog class="sn-dialog" id="hello" closedby="any">Hello!</dialog>
  </body>`,
)}

<h2 id="react">React</h2>
<p>The components render the same markup. Static ones are server components; only Dialog and Tabs
ship client code. Call <code>enhance()</code> once on the client for menus, toggles and hover cards.</p>
${code(
  `
  import "@snootui/css";
  import { Button, Field } from "@snootui/react";

  export function Signup() {
    return (
      <form className="sn-stack">
        <Field label="Email"><input type="email" required /></Field>
        <Button type="submit">Create account</Button>
      </form>
    );
  }`,
)}

<h2 id="principles">Principles</h2>
<ul class="docs-list">
  <li><strong>HTML and CSS are the API.</strong> A component is a class plus <code>data-*</code> attributes, so it works in any framework or none.</li>
  <li><strong>Native first.</strong> <code>&lt;dialog&gt;</code>, <code>popover</code>, <code>&lt;details name&gt;</code>, <code>:user-invalid</code> and radios do the work. JavaScript is only for what the platform cannot do yet.</li>
  <li><strong>Zero specificity.</strong> Every rule is in a cascade layer and wrapped in <code>:where()</code>, so your own CSS always wins without <code>!important</code>.</li>
  <li><strong>Cheap motion.</strong> Transitions only touch transform, opacity and shadows, timed by tokens that reduced motion zeroes. See <a class="sn-link" href="/guides/motion/">Motion</a>.</li>
  <li><strong>Themeable.</strong> Every value is a token, and every component has its own knobs. See <a class="sn-link" href="/guides/theming/">Theming</a>.</li>
</ul>

<h2 id="browse">Components</h2>
<div data-demo-component-index></div>
`,
};
