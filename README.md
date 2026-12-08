# UI

A framework-agnostic UI library where **CSS does the work** and JavaScript is the exception.
Values and visual language come from the Blot design system: cream paper, ink borders, hard offset
shadows, one accent hero per screen.

| Package      | What                                                       | Cost (brotli)  |
| ------------ | ---------------------------------------------------------- | -------------- |
| `@ui/tokens` | Design tokens as CSS custom properties, typed JS           | in `ui.css`    |
| `@ui/css`    | All component styles                                       | **3.2 KB**     |
| `@ui/core`   | Tabs, invoker-command polyfill, toast, theme, progress     | **1.8 KB** all |
| `@ui/react`  | Typed React components (static ones are server components) | **1.9 KB** all |

Budgets are enforced in CI (`pnpm size`).

## Use it anywhere

```html
<link rel="stylesheet" href="@ui/css/ui.css" />
<body class="ui-root">
  <button class="ui-button">Save</button>
  <button class="ui-button" data-variant="secondary" commandfor="confirm" command="show-modal">
    Delete…
  </button>
  <dialog class="ui-dialog" id="confirm" closedby="any">…</dialog>
</body>
<script type="module">
  import { enhance } from "@ui/core";
  enhance(); // tabs + polyfills for older browsers; call once, idempotent
</script>
```

That is the whole integration for Vue, Svelte, Solid, Astro, Rails, Django or plain HTML: render the
markup, include the stylesheet, call `enhance()` once. React gets typed components:

```tsx
import "@ui/css";
import { Button, Card, Progress, Tabs } from "@ui/react";
```

## Why it is fast

- **No runtime for static UI.** Buttons, cards, chips, fields, switches, segmented controls and
  progress bars are pure CSS on native elements. In React Server Components they ship zero JS.
- **The platform does overlays.** `<dialog>` and `popover` give top layer, focus trap, Esc and light
  dismiss natively; invoker commands open them without JS. `@ui/core` polyfills only where missing.
- **One listener per event type**, delegated from the document, however many components are on the
  page or added later. 2,000 tab groups render interactive in ~27 ms with no listener setup.
- **Compositor-only motion.** Transitions use transform/opacity; progress fills via `scaleX`, so
  value changes never relayout. `@starting-style` handles entry without JS. Reduced motion zeroes
  every duration token.
- **One-property theming.** Colours are `light-dark()` pairs: switching theme sets `color-scheme`,
  with no duplicated variable blocks and no re-render. A 150-byte head script prevents flash.
- **Zero-specificity, layered CSS.** Everything sits in `@layer ui.*` inside `:where()`, so your own
  styles always win without `!important`, and nothing leaks outside `ui-` classes.
- **`.ui-defer`** applies `content-visibility: auto` to skip rendering off-screen sections.
- **Tree-shakeable.** `sideEffects: false`, ESM, subpath exports (`@ui/core/toast`), per-component CSS.

## Components

Button · Card · Chip · Field · Switch · Segmented · Progress · Tabs · Dialog · Popover/Tooltip ·
Toast · Skeleton · layout (`ui-stack`, `ui-cluster`, `ui-grid`, `ui-defer`, `ui-visually-hidden`).
See `apps/playground/index.html` for the reference markup of each.

Browser floor: Chrome/Edge 123, Firefox 120, Safari 17.5 (`light-dark()`, `:has()`, `@starting-style`).

## Develop

```sh
pnpm install
pnpm dev          # playground on Vite
pnpm check        # format, build, lint, typecheck, test, size budgets, knip
pnpm --filter @ui/tokens build   # after editing packages/tokens/src/tokens.json
```
