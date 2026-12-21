# snoot/ui

snoot/ui: a framework-agnostic, performance-first UI library. pnpm + Turborepo, built on the foundations of
the Blot personal-finance monorepo (same tooling, token pipeline and visual language).

```
packages/tokens   tokens.json + themes/*.json + components.json → CSS and typed JS; the emitter (src/emit.ts)
packages/css      component CSS: @layer + :where(), lightningcss → dist/snoot.css + per-component files
packages/core     vanilla behaviours (tabs, invoker-command polyfill, toast, theme), one delegated listener
packages/react    thin React components over the same markup; static ones are server components
packages/config   shared tsconfig and oxlint presets
bench             AI benchmarks: tokens an AI spends on the library and how often its markup is
                  right. `pnpm bench:static` is free; `pnpm bench:eval` calls Claude (see its README)
apps/docs         the docs site: a page per component with live examples, copyable HTML, React
                  usage and theme tokens. Content is TypeScript in content/, rendered to static
                  HTML at build time by render/ (no client framework); the reference markup
```

`pnpm check` is the gate for every change: format, build, lint, typecheck, test, size budgets, knip.
`pnpm e2e` (Playwright, `apps/docs/e2e`) checks behaviour and motion timing on the installed
Chrome. Visual snapshots are Linux only and run in Docker: `pnpm e2e:docker` (linux/amd64, Node
from `.nvmrc`) is the full suite exactly as CI runs it. Run it for any CSS or markup change and
update snapshots only on purpose, with `pnpm e2e:docker --update-snapshots`.

## Rules

- **HTML/CSS is the API.** A component is a class plus `data-*` attributes. Prefer a native element
  (`<dialog>`, `popover`, radio, checkbox, `:user-invalid`) over JavaScript. Add JS to `@snootui/core` only
  for what the platform cannot do, and every adapter reuses it (e.g. `nextTabIndex`).
- **CSS conventions** (enforced by `packages/css/tests`): every rule inside a `sn.*` layer, every
  selector wrapped in `:where()`, every class prefixed `sn-`, transitions only on
  transform/opacity/box-shadow/background-color. Values come from `--sn-*` tokens.
- **JS conventions**: no DOM access at import (SSR-safe); behaviours register through `on()` in
  `delegate.ts`, never per-element listeners; batch writes, no interleaved reads.
- **Motion** (enforced by `packages/css/tests`): transform/opacity only, timed and eased with
  tokens, moved by `--sn-shift-s|m|l`. Roles: press = fast + `snappy` + `--sn-press-scale`; hover
  and colour = fast + `out`; enter = `out` (base for small surfaces, slow for dialog/toast); exit
  = fast + `in` (set the exit on the closed state, the entry on the open state); on-screen moves
  (indicators, chevrons, fills) = `in-out`; `bouncy` only for selection marks and attention pops.
  Reduced motion zeroes every duration token, so token-timed motion needs no extra media query.
  Layout transitions are banned except the list in `conventions.test.ts` (today: accordion height
  via `interpolate-size`, symmetric in-out like Radix, because a disclosure must push content).
- **Theming**: never hard-code a value a theme might want. Global values are `--sn-*` tokens; a
  component knob is `var(--sn-<component>-<name>, <default>)`, declared in
  `packages/tokens/src/components.json` with that same default (`component-tokens.test.ts` enforces
  it). Never define component tokens on `:root`: they would resolve there and stop seeing nested
  themes. `data-theme` picks a theme and `data-color-scheme` picks light or dark. Keep them separate.
- **Budgets** live in each package's `size` script (brotli bytes). Raising one is a decision; say why
  in the commit.
- **Docs**: every component has a page in `apps/docs/content/components/*.ts` with at least one
  example, accessibility notes and the `components.json` keys it reads. Framework usage lives with
  each framework: `packages/<name>/src/docs.md` (`# Label`, then `## <slug>` for the Usage section
  or `## <slug>/<example>` to replace an example's HTML). The header picker lists every such file;
  `core`'s is Vanilla, the default and the fallback. Visual
  snapshots are generated per example, so a new example needs `pnpm e2e:docker --update-snapshots` once.
- Packages ship built `dist/` (consumed outside this repo), unlike Blot's just-in-time packages.
  turbo `build` runs before lint/typecheck/test.
- Adding a framework adapter (Vue, Svelte, Solid…): `packages/<name>`, render the same markup as the
  docs examples, import behaviour logic from `@snootui/core`, add a `size` budget and a
  `src/docs.md` with its usage snippets.
