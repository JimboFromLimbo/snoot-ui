# @snootui/bench

Benchmarks for using snoot/ui with AI. They answer two questions, and track the answers over time
so each change to the library can be measured:

1. **How many tokens does an AI spend on snoot/ui?** Loading context, learning a component, writing
   the markup. (`static`: no model calls.)
2. **How often does what it writes work, and what does a correct answer cost?** (`eval`: calls Claude.)

```sh
pnpm bench:static            # static metrics, estimated tokens, offline
pnpm bench:static --exact    # exact counts from Claude's count_tokens endpoint (free, cached)
pnpm bench:eval --dry-run    # the eval matrix and its rough cost, no model calls
pnpm bench:eval              # run it (Claude Opus 5.5, every context × dev task × 3 trials)
pnpm bench:eval --split holdout   # the held-out tasks: only to confirm a gain (or --split all)
pnpm bench:report            # all saved results → results/REPORT.md
```

`--exact` and `eval` need Claude API credentials: `ant auth login` (or set `ANTHROPIC_API_KEY`).
Results land in `results/static/` and `results/runs/`, one JSON file per run named by date and
commit. Commit them: the report reads all of them, so the history is the dataset.

## What it measures

**Static** (`src/static.ts`)

| Metric                                            | Why it matters                                                                      |
| ------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Context tokens, per context                       | The up-front cost of each way to teach the library                                  |
| Learn one component (Markdown vs built HTML page) | What one docs lookup costs a tool vs a web fetch                                    |
| Reference markup tokens                           | A floor on output tokens, which cost 5x input                                       |
| Vocabulary: classes, data attributes, values      | How much there is to learn, and to get wrong                                        |
| API surface: exports and `.d.ts` tokens           | What an agent reads to call the JS                                                  |
| AI artifacts present                              | `llms.txt`, `llms-full.txt`, a published `AGENTS.md`, per-page Markdown, a manifest |

**Live** (`src/run.ts`): every model × context × task × trial. Claude gets the same harness prompt
each time; only the library knowledge (the context) varies. It answers with one HTML block, which
is graded:

- **Task checks** (`src/tasks.ts`): does the markup do what was asked, the library's way? (A modal
  is a `dialog.sn-dialog` opened by `commandfor`, Delete is `data-variant="danger"`, …)
- **Errors** (`src/grade.ts`): hallucinated `sn-` classes, unknown `data-*` attributes, invalid values
  (`data-tone="warning"`), imports `@snootui/*` does not export, broken `commandfor`/`aria-*`/`for`
  references, duplicate ids, unlabelled controls. Also recorded, but not errors: non-`sn-` classes
  and hand-written CSS bytes.

Tasks cover single components, whole pages (`app-shell-page`, `account-settings-page`), and edits to
existing markup (`edit-*`): converting plain HTML, adding to a component, fixing a bug.

They come in two splits. **`dev`** (the default) is for improving the library: read its failures, fix
names and docs, run again. **`holdout`** checks that the gain is real and not fitted to the tasks, so
run it rarely, quote it in write-ups, and never tune against its failures. If you do, move that task
to `dev` and write a new one.

The valid vocabulary is built from the shipped CSS, the core behaviours and the docs examples, so
it follows the library. Tests keep the graders honest: every docs example must pass, every task has
a hand-written reference answer that must score 100%, and an empty answer or an edit handed back
untouched must fail.

Per model × context the summary reports **score** (checks passed), **perfect** (all checks and zero
errors), errors per trial, input tokens (cached or not), output tokens (thinking included), cost,
latency, turns, and the headline: **$/perfect**, total spend divided by perfect answers.

## Contexts: the interventions

| id                                   | What the model gets                                                                |
| ------------------------------------ | ---------------------------------------------------------------------------------- |
| `none`                               | The library's name only: prior knowledge                                           |
| `readme`                             | The repo README                                                                    |
| `css`                                | The built `snoot.css` (an agent reading `node_modules`)                            |
| `docs-full`                          | All docs pages as Markdown, up front                                               |
| `docs-tools`                         | A one-line-per-component index; full pages fetched on demand via tools (MCP-style) |
| `llms-txt`, `llms-full`, `agents-md` | Slots for artifacts the library does not ship yet; skipped until they exist        |

**To measure an idea**: ship it in the library, add a context in `src/contexts.ts` that reads it
from the repo (or point an `AI_ARTIFACTS` path in `src/corpus.ts` at it), then run `static` and
`eval` before and after. Never change an existing task or context in place: give it a new id
(`confirm-dialog@2`), so old results stay comparable.

Ideas worth measuring:

- `llms.txt` / `llms-full.txt` generated from `apps/docs/content` at build time
- A Markdown twin of each docs page (`/components/button.md`): compare _Learn one component_
- An `AGENTS.md` inside `@snootui/css` that agents find in `node_modules`
- A real MCP server exposing `get_component` (the `docs-tools` context simulates one)
- A compact cheatsheet: every class, attribute and value in one table
- Fewer, more guessable names (`data-variant="danger"` vs `"destructive"`): watch the top hallucinations
- More defaults, so less markup is needed: watch reference markup and output tokens

## Caveats

- Models are non-deterministic, and trials of one task are not independent. To trust a small gap,
  add tasks before adding trials: more trials only measure the same few tasks more precisely.
- `edit-*` prompts contain library markup, so even the `none` context sees a little of it there.
- Checks read the markup; nothing is rendered or clicked.
- Without `--exact`, token counts are estimates (chars ÷ 3.6). Don't mix estimated and exact rows
  in one chart; the report marks which is which.
- Prices are in `src/prices.ts`; a result's cost is computed when it is recorded.
- Prompt caching is on, as a real agent would use it. _Input tok_ counts cached tokens too, so it
  stays comparable; _$_ reflects the cache discount.
