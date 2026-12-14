# @snootui/config

Shared presets. Extend, never copy.

- `typescript/base.json`: strict, bundler resolution, no emit (apps, tests, scripts).
- `typescript/library.json`: base plus `src` → `dist` emit with declarations (published packages).
- `oxlint/base.json`: correctness + perf categories, type-aware promise rules.
- `oxlint/react.json`: base plus the react and jsx-a11y.
