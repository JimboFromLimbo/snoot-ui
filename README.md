# snoot/ui

> Boop.

snoot/ui is a framework-agnostic UI library where **CSS does the work** and JavaScript is the exception.
Values and visual language come from the Blot design system: cream paper, ink borders, hard offset
shadows, one accent hero per screen.

| Package                   | What                                                       | Cost (brotli)  |
| ------------------------- | ---------------------------------------------------------- | -------------- |
| `@snootui/tokens`         | Tokens, themes and the emitter; typed JS                   | in `snoot.css` |
| `@snootui/css`            | All component styles + the default theme                   | **7.3 KB**     |
| `@snootui/css/themes.css` | Four extra themes                                          | **1.2 KB**     |
| `@snootui/core`           | Tabs, menus, hover cards, toggles, slider, toast, theme    | **3.0 KB** all |
| `@snootui/core/themes`    | Runtime `registerTheme` (opt-in, carries the token data)   | **3.0 KB**     |
| `@snootui/react`          | Typed React components (static ones are server components) | **3.7 KB** all |

CI enforces the budgets (`pnpm size`).

## Use it anywhere

```html
<link rel="stylesheet" href="@snootui/css/snoot.css" />
<body class="sn-root">
  <button class="sn-button">Save</button>
  <button class="sn-button" data-variant="secondary" commandfor="confirm" command="show-modal">
    Delete…
  </button>
  <dialog class="sn-dialog" id="confirm" closedby="any">…</dialog>
</body>
<script type="module">
  import { enhance } from "@snootui/core";
  enhance(); // tabs + polyfills for older browsers; call once, idempotent
</script>
```

That is the whole integration for Vue, Svelte, Solid, Astro, Rails, Django or plain HTML: render the
markup, include the stylesheet, call `enhance()` once. React gets typed components:

```tsx
import "@snootui/css";
import { Button, Card, Progress, Tabs } from "@snootui/react";
```

## Why it is fast

- **No runtime for static UI.** Buttons, fields, checkboxes, radios, selects, switches, alerts,
  tables, accordions and the rest are pure CSS on native elements. In React Server Components they ship zero JS.
- **The platform does overlays.** `<dialog>` and `popover` give top layer, focus trap, Esc and light
  dismiss natively; invoker commands open them without JS. `@snootui/core` polyfills only where missing.
- **One listener per event type**, delegated from the document, however many components are on the
  page or added later. 2,000 tab groups render interactive in ~27 ms with no listener setup.
- **Compositor-only motion.** Transitions use transform/opacity; progress fills via `scaleX`, so
  value changes never relayout. `@starting-style` handles entry without JS. Reduced motion zeroes
  every duration token.
- **Themes are plain CSS.** Colours are `light-dark()` pairs, so light/dark is one `color-scheme`
  flip. A named theme is a few dozen custom properties in an attribute scope, with no re-render
  and no JS. Component tokens are read as `var()` fallbacks, so unused ones cost nothing.
- **Zero-specificity, layered CSS.** Everything sits in `@layer sn.*` inside `:where()`, so your own
  styles always win without `!important`, and nothing leaks outside `sn-` classes.
- **`.sn-defer`** applies `content-visibility: auto` to skip rendering off-screen sections.
- **Tree-shakeable.** `sideEffects: false`, ESM, subpath exports (`@snootui/core/toast`), per-component CSS.

## Theming

Two independent axes, both plain attributes on any element (themes nest):

```html
<html data-theme="soft" data-color-scheme="dark">
  …
  <aside data-theme="terminal">this subtree is a different theme</aside>
  <div data-theme="default">and this one is back to the base</div>
</html>
```

Shipped themes: `soft`, `midnight` (extends soft, dark-only), `terminal` (dark-only),
`high-contrast`. Load all with `@snootui/css/themes.css` (1.2 KB) or one with `@snootui/css/themes/<name>.css`.

A theme can change any of these:

- Every global token: colours (one value, or a `[light, dark]` pair), accents, radii, border
  widths, shadows (a number = hard offset shadow, a string = any `box-shadow`), fonts, each type
  style's size/line/weight/tracking/family, spacing, control sizes, motion durations and easings,
  z-indices. `colorScheme` locks a theme to light or dark.
- About 120 component tokens, such as `--sn-button-radius`, `--sn-card-hero-bg`,
  `--sn-tabs-indicator` and `--sn-dialog-backdrop`. The full list with defaults is in
  `packages/tokens/src/components.json`. A test keeps it in step with the CSS.
- `extends` builds on another theme, and only the differences are emitted.

There are three ways to define a theme:

1. JSON file in `packages/tokens/src/themes/` → built to CSS like the shipped ones.
2. At runtime, typed, e.g. a user-chosen brand colour or a tenant palette:
   ```ts
   import { defineTheme, registerTheme } from "@snootui/core/themes";
   const brand = defineTheme({
     extends: "soft",
     accent: { primary: "#E8590C", "on-accent": "#fff" },
     radius: { m: 24 },
     components: { button: { radius: "999px" }, card: { "hero-bg": "linear-gradient(…)" } },
   });
   registerTheme("brand", brand); // then setTheme("brand") or data-theme="brand"
   ```
   All runtime themes share one constructable stylesheet. On the server, `themeStylesheetText()`
   gives the CSS to put in a `<style>`.
3. Plain CSS: set any `--sn-*` variable on any selector. Unlayered CSS beats every layer.

JS helpers: `setTheme(name | null)`, `setColorScheme("light" | "dark" | "system")`, and
`themeScript` (inline it in `<head>` to restore both before first paint). React has
`<Theme name="soft" scheme="dark">`, a `display: contents` wrapper and a server component.

## Components

- **Actions & forms:** Button · Button group · Toggle · Field · Input group · Select · Checkbox ·
  Radio · Switch · Segmented (radios, or checkboxes for a toggle group) · Slider
- **Feedback:** Alert · Toast · Progress · Meter · Spinner · Skeleton · Badge · Chip
- **Content:** Card · Avatar · Kbd · Link · Separator · Table · Accordion · Empty state
- **Navigation & overlays:** Tabs · Breadcrumb · Pagination · Dialog · Alert dialog · Sheet ·
  Dropdown menu · Context menu · Hover card · Popover/Tooltip
- **Layout:** `sn-stack`, `sn-cluster`, `sn-grid`, `sn-defer`, `sn-visually-hidden`

The docs site (`pnpm dev`) has a page per component with live examples, copyable markup,
accessibility notes and theme tokens. A picker in its header switches code between Vanilla and
React; each framework package supplies its snippets in `src/docs.md`.

Progressive enhancement: Select uses the customizable `appearance: base-select` picker where the
browser has it and stays a plain native select elsewhere. Exclusive accordions use
`<details name>`. Slider fills natively in Firefox; elsewhere `enhance()` keeps its `--value` in step. Hover
cards use native `interestfor` where supported and an `enhance()` polyfill elsewhere. Alert dialogs
use `closedby="closerequest"`. Menus are native popovers; `enhance()` adds the menu keyboard.

Browser floor: Chrome/Edge 123, Firefox 120, Safari 17.5 (`light-dark()`, `:has()`, `@starting-style`).

## Develop

Node is pinned in `.nvmrc` (latest LTS); `nvm use` picks it up.

```sh
pnpm install
pnpm dev          # docs site on Vite, re-rendered as content/ changes
pnpm check        # format, build, lint, typecheck, test, size budgets, knip
pnpm --filter @snootui/tokens build   # after editing packages/tokens/src/tokens.json
pnpm e2e          # Playwright: behaviour, motion and visual snapshots against the built docs site
pnpm --filter @snootui/docs e2e --update-snapshots   # after an intended visual change
pnpm e2e:docker   # the same suite in Docker, exactly as CI runs it (Linux snapshots)
pnpm e2e:docker --update-snapshots   # refresh the Linux snapshots CI compares against
```

`pnpm e2e` runs on your installed Chrome. For Firefox and WebKit too, run
`pnpm --filter @snootui/docs exec playwright install` once, then `PW_BROWSERS=all pnpm e2e`
(behaviour and motion specs only; snapshots are Chrome on the OS they were taken on).
CI runs `pnpm check` and, in a separate job, `scripts/e2e-docker.sh`: a linux/amd64 image with
the pinned Node and Playwright's Chromium, which writes `*-chrome-linux.png` snapshots. Update
those through Docker so they match CI.
