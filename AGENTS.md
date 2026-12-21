# Dashboard Reflector — Agent Instructions

A pedagogical tool that reveals possible gaps between what an educational platform's dashboard shows and what is actually happening in a classroom.

**Core thesis: a dashboard is not a neutral instrument, it makes normative choices.**

Single-page React + TypeScript (strict), built with Vite and compiled via
`vite-plugin-singlefile` into one self-contained `.html` that runs from disk with no
server or install. Five linear stages:

1. **Class overview** — welcome, intro card, then a convincing vendor-style dashboard to browse
2. **Case resolution** — three pairs, each run as Compare, Reveal, Synthesis
3. **Class level** — a recommendation the platform makes, then four claims about the product
4. **Critical platform redesign** — switch the product's measures and interpretations off,
   and choose how the class is shown, student by student or as aggregates, how it is ordered,
   and which panels name students, live
5. **Reflection** — sit with the reflection questions

Stages 1-3 argue that the dashboard is an argument. Stage 4 hands over the design choices.

## Commands

| | |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | `vitest run` — 157 tests across 8 files |
| `npm run build` | typecheck, then build the single-file artifact |

There is no linter configured. Do not invoke one.

## Architecture

Four modules with one hard boundary. **`dashboard/` knows nothing about the experiment** —
it takes students plus a threshold config and renders a dashboard. Stage 1's browse screen
and stage 2's threshold step use the *same components* with different threshold values.

| Module | What it is |
|---|---|
| `src/scenario/` | Pure authored data: students, comparison pairs, all UI copy. **Zero logic.** |
| `src/grading/` | `classify(student, thresholds)`. That is the whole module. |
| `src/dashboard/` | Presentation components, plus `anchor.tsx`, `settings.tsx`, `derive.ts` |
| `src/stages/` | The five stages, the session state machine, the step scripts, the shells |

The data model is `src/types.ts`. Read it there — it is not restated in prose anywhere.

### Read before you edit

Do not load these by default. Load the one that matches the change:

- **Students, comparisons, teacher-facing copy, thresholds, classification**
  → `docs/specs/scenario-data.md`
- **Anything in `src/dashboard/`, adding an anchor, the narrow-screen gate**
  → `docs/specs/dashboard.md`
- **The run's sequence, a step's anchor or placement, any animation**
  → `docs/specs/run-script.md`
- **What a stage says, shows, or asks** → `docs/specs/stages.md`

## Global invariants

Each rule below can be broken from a file whose spec you had no reason to load, which is
why it is here as a bare imperative. The reasoning lives in the spec named beside it.

### Thresholds are runtime parameters
**Never hardcode 75 or 60.** `defaultThresholds` is a default, not a constant — the same
`ClassTable` must re-render with different values. Defaults: green >= 75, amber >= 60.
`classify.test.ts` asserts nothing hardcodes either number. → `docs/specs/scenario-data.md`

### Don't collect blanks; it does not restructure
When a measure is switched off in stage 4 the slot, column, panel and spacing stay exactly
where they were and the contents go. `blankUnless` returns `visibility: hidden` — **never
a conditional render.** That holds inside every view: a single measure switched off
still blanks in place.

Four exceptions are sanctioned. Do not "fix" them back:

1. **Changing the view, the order or the detail.** Individual progress changes the cell
   contents and the column widths, and swaps the Streak and Hints contents for two-week
   comparison rows. The order control changes the row order, the ranks and the subtitle.
   **Aggregates only** replaces the student table with the class as range bars; the table
   stays mounted. Without it, the row count stays and the table stays in the layout.
2. **A panel area with nothing left in it collapses** — the panel row when Access time,
   Streak and Hints are all off, the "Avg. time per task" card when it is off.
3. **A panel's "Name students" off restructures that panel.** In the overall score view
   Streak and Hints show whole-class spreads instead of named bars; in both views "Avg. time
   per task" drops its name lists and their reserved space.
4. **By topic opens and closes its panel** under the overall score's range bar. It is a view
   of the same measure, not a blank.

Taking something out of the layout is `goneUnless` (`display: none`, still mounted, so
every anchor stays). Only the student table and the two collapsing panel areas use it.
Nothing else may.

This governs the *product*. The tool's own chrome — stage 3's student list, stage 5's
appendix — is a plain conditional render and is supposed to grow when asked.
→ `docs/specs/dashboard.md`

### Continue lives in the card
**Never place a stage's Continue button below the dashboard.** The dashboard is two to
three screen-heights tall, so anything stacked under it is permanently below the fold.
Five sanctioned placements, detailed in `docs/specs/run-script.md`.

### Sequencing is data, positioning is data
**Never write fixed offsets for a callout in CSS, and never encode the run order as index
arithmetic in a component.** A step declares `{ anchorId, spotlight }` and `StepCard`
measures the live layout. Order lives in `stages/script.ts`.

Naming an anchor requires a matching `data-anchor` in `dashboard/` **and** the id in
`KNOWN_ANCHORS` (`stages/steps.ts`). A missing anchor throws nothing — the card silently
drops to the corner. `script.test.ts` catches it. → `docs/specs/run-script.md`

### The run has a minimum width
Below **760px** `NarrowScreenNotice` covers the screen and there is no way past it. The
gate is **CSS and nothing else** — no `matchMedia`, no state, no conditional render. 760 is
the width at which the class table stops being a table; **move that breakpoint and this one
moves with it.** → `docs/specs/dashboard.md`

### No backend
No network calls. No persistence across page loads. `Session` lives in React state only —
a refresh loses the run. Browser history entries mirror `stage` and `subStep` only, so
browser Back and Forward move one step at a time; nothing is restored on reload.

**Stage-local state stays stage-local.** The threshold slider, stage 3's accept/reject and
stage 4's display settings are `useState` inside their stage, never `Session`. Nothing
downstream reads them and nothing downstream may start.

### Out of scope (YAGNI)
No scenario-authoring UI, no multi-user or facilitator view, no aggregation across runs or
users, no accounts, no analytics, no alternate scenarios or difficulty levels. One class,
one run. (The class-level spreads and range bars in stage 4 are in scope.)

## Key pedagogical signals — do not break

Seven roster facts carry the argument: the **Marchetti inconsistency**, the **midnight
colour boundary**, the **green cutoff between adjacent rows**, **Kim vs Duarte**, **Salas
vs Novak**, **Raman vs Chen**, and **completion disagreeing with the score**. Their numbers,
and which the run never narrates, are in `docs/specs/scenario-data.md` — read it before
touching the roster or the copy. Two bind everywhere, including in `stages/`:

- **No reveal ever states who actually did better on the next test.** That the dashboard
  cannot tell you *is* the answer. `actuallyBetterId` and `nextTestScore` are authoring
  notes and are never rendered.
- **Nothing in the run counts, scores or reports the teacher's choices.**

## Style

- **TypeScript strict** — the analogue of `mypy --strict`.
- **React is justified**, not reflexive: the threshold step's live re-colouring and the
  state machine.
- Match existing style for indentation, naming and error handling.
- **Minimal diff** — don't touch what wasn't asked.
- kebab-case file names, PascalCase components, camelCase functions and variables.
- Tests are `*.test.ts` alongside the module they test.

## Verification

Before claiming any work is complete:

1. `npm run typecheck` — must be clean.
2. `npm test` — must be **157 passing across 8 files**.
3. Name which suites cover what you touched. Several tests read source and stylesheets
   **from disk** (`script.test.ts`, `reveal.test.ts`, `narrow-screen.test.ts`), so a rename
   in `dashboard/` can fail a test in `stages/`.

There are no component tests, and none should be added: dashboard modules are presentation
over data, and the real acceptance criterion — "does it look convincing" — cannot be
asserted.

Reviewing rather than editing? Three things that look like bugs and are deliberate are
listed under "What to ignore when reviewing" in `docs/specs/scenario-data.md`.

## When in doubt

Ask: **"Does this change preserve the ability to demonstrate that changing thresholds
changes categories without changing students?"**

If the answer is no, the change violates the load-bearing constraint.
