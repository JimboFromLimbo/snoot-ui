import type { Guide } from "../types.ts";

const row = (role: string, timing: string, example: string) =>
  `<tr><td>${role}</td><td>${timing}</td><td>${example}</td></tr>`;

export const motion: Guide = {
  slug: "motion",
  title: "Motion",
  summary:
    "Every animation is transform or opacity, timed and eased by tokens. Reduced motion zeroes the duration tokens, so nothing needs its own media query.",
  body: `
<p class="sn-eyebrow">Guide</p>
<h1>Motion</h1>
<p class="docs-lede">Motion is part of the theme. Durations, easings and distances are tokens, and
each kind of movement has one role. Tests enforce the rules on every stylesheet.</p>

<h2 id="roles">Roles</h2>
<div class="sn-table-wrap"><table class="sn-table">
<thead><tr><th scope="col">Role</th><th scope="col">Timing</th><th scope="col">Example</th></tr></thead>
<tbody>
${row("Press", "fast · <code>snappy</code> · <code>--sn-press-scale</code>", "Buttons, toggles")}
${row("Hover and colour", "fast · <code>out</code>", "Menu items, links")}
${row("Enter", "base · <code>out</code> (slow for dialogs and toasts)", "Popovers, alerts, sheets")}
${row("Exit", "fast · <code>in</code>", "Closing anything")}
${row("On-screen move", "<code>in-out</code>", "Tab indicator, chevrons, progress fills")}
${row("Selection mark", "<code>bouncy</code>", "Checkbox tick, switch thumb")}
</tbody></table></div>

<h2 id="try">Try it</h2>
<div class="docs-preview">
  <div class="sn-cluster">
    <button class="sn-button">Press me</button>
    <label class="sn-choice"><input type="checkbox" class="sn-checkbox" /> Tick</label>
    <input type="checkbox" role="switch" class="sn-switch" aria-label="Switch" />
    <button class="sn-button" data-variant="secondary" popovertarget="motion-pop" style="anchor-name: --motion-pop">Popover</button>
    <div class="sn-popover" id="motion-pop" popover style="position-anchor: --motion-pop">Enters with <code>out</code>, leaves faster with <code>in</code>.</div>
  </div>
</div>

<h2 id="tokens">Tokens</h2>
<ul class="docs-list">
  <li><code>--sn-dur-fast</code>, <code>--sn-dur-base</code>, <code>--sn-dur-slow</code>: 120, 200 and 320 ms.</li>
  <li><code>--sn-ease-out</code>, <code>-in</code>, <code>-in-out</code>, <code>-snappy</code>, <code>-bouncy</code>.</li>
  <li><code>--sn-shift-s|m|l</code>: 4, 8 and 16 px, the only distances things move.</li>
  <li><code>--sn-press-scale</code>: 0.94.</li>
</ul>
<p>The Terminal theme sets every duration to zero, the same as <code>prefers-reduced-motion</code>.</p>

<h2 id="layout">No layout animation</h2>
<p>Animating width, height or position makes the browser re-lay out the page every frame. The one
exception is the accordion's height, because a disclosure has to push the content below it; it
animates symmetrically with <code>interpolate-size</code> where the browser supports it and opens
instantly elsewhere.</p>
`,
};
