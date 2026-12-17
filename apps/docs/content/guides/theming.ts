import type { Guide } from "../types.ts";
import { code } from "./code.ts";

export const theming: Guide = {
  slug: "theming",
  title: "Theming",
  summary:
    "Pick a theme with data-theme and light or dark with data-color-scheme. Build your own with registerTheme, or tune one component with its tokens.",
  body: `
<p class="sn-eyebrow">Guide</p>
<h1>Theming</h1>
<p class="docs-lede">Two independent attributes: <code>data-theme</code> picks a theme,
<code>data-color-scheme</code> picks light or dark. Both work on any element, and themes nest.</p>

<h2 id="pick">Pick a theme</h2>
${code(
  `
  <html data-theme="soft" data-color-scheme="dark">
  …
  <section data-theme="terminal">Only this section is Terminal.</section>`,
)}
<p>Persist the reader's choice with <code>setTheme</code> and <code>setColorScheme</code>, and inline
<code>themeScript</code> in the <code>&lt;head&gt;</code> so it applies before first paint.</p>
${code(
  `
  import { setColorScheme, setTheme, themeScript } from "@snootui/core";

  setTheme("midnight");
  setColorScheme("system"); // follow the OS`,
)}

<h2 id="all">Every theme at once</h2>
<p>The same markup under nested <code>data-theme</code> scopes. Each follows the scheme picker in the header unless it is locked to dark.</p>
<div class="sn-grid" style="--min: 168px; --gap: 12px" id="theme-strip" data-demo-theme-strip></div>

<h2 id="studio-title">Theme studio</h2>
<p>The studio builds a theme object and registers it with <code>registerTheme</code> (one shared
constructable stylesheet). Choose “Custom” in the header to apply it to the whole site.</p>
<section class="sn-card sn-stack" id="studio" aria-labelledby="studio-title">
  <div class="sn-grid" style="--min: 200px; --gap: 16px">
    <label class="sn-field"><span>Start from</span>
      <select name="extends">
        <option value="">Sticker</option><option value="soft" selected>Soft</option>
        <option value="midnight">Midnight</option><option value="terminal">Terminal</option>
        <option value="high-contrast">High contrast</option>
      </select></label>
    <label class="sn-field"><span>Primary</span><input type="color" name="primary" value="#e8590c" /></label>
    <label class="sn-field"><span>Text on primary</span><input type="color" name="onAccent" value="#ffffff" /></label>
    <label class="sn-field"><span>Radius: <output name="radiusOut">16</output>px</span><input type="range" name="radius" min="0" max="32" value="16" /></label>
    <label class="sn-field"><span>Border: <output name="borderOut">1</output>px</span><input type="range" name="border" min="0" max="4" value="1" /></label>
    <label class="sn-field"><span>Shadows</span>
      <select name="shadow"><option value="soft">Soft</option><option value="hard">Hard offset</option><option value="none">None</option></select></label>
    <label class="sn-field"><span>Font</span>
      <select name="font">
        <option value="Inter, ui-sans-serif, system-ui, sans-serif">Inter / system</option>
        <option value='"Bricolage Grotesque", ui-rounded, system-ui, sans-serif'>Bricolage</option>
        <option value="ui-serif, Georgia, serif">Serif</option>
        <option value="ui-monospace, SFMono-Regular, Menlo, monospace">Mono</option>
      </select></label>
    <label class="sn-field"><span>Density: <output name="densityOut">44</output>px controls</span><input type="range" name="density" min="32" max="56" value="44" /></label>
  </div>
  <details>
    <summary class="sn-eyebrow" style="cursor: pointer">Theme JSON</summary>
    <pre id="studio-json" class="docs-json"></pre>
  </details>
</section>

<h2 id="register">Register a theme</h2>
${code(
  `
  import { registerTheme } from "@snootui/core/themes";

  registerTheme("brand", {
    extends: "soft",
    accent: { primary: "#e8590c", "on-accent": "#ffffff" },
    radius: { xs: 6, s: 10, m: 14, l: 20 },
    components: { button: { radius: "999px" } },
  });`,
)}
<p>Or ship it as CSS at build time with the token emitter in <code>@snootui/tokens</code>, so no
theme code runs in the browser.</p>
<p>Theme input from users, like a tenant's palette, is safe to register. Names may use only
letters, digits, <code>_</code> and <code>-</code>, and a value that could end its declaration
(<code>;</code>, braces, <code>&lt;</code>, a backslash, a comment or unbalanced brackets or
quotes) makes <code>registerTheme</code> throw, so no theme can add CSS rules of its own.</p>

<h2 id="component-tokens">Component tokens</h2>
<p>Each component reads its own knobs, like <code>--sn-button-radius</code>, with a fallback to the
global tokens. Set them on any element; unset knobs cost nothing. Every component page lists its
tokens.</p>
${code(
  `
  .checkout { --sn-button-radius: 999px; --sn-field-height: 52px; }`,
)}
`,
};
