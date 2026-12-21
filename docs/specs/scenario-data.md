# Scenario Data, Grading, and the Pedagogical Signals

Read this before changing students, comparisons, teacher-facing copy, thresholds,
or classification.

**Covers:** `src/scenario/`, `src/grading/`, and the roster facts the run's argument
rests on.
**Tests:** `src/scenario/scenario.test.ts`, `src/grading/classify.test.ts`.

## `scenario/`

Pure authored data: students, comparison pairs, their vignettes, all UI copy.
**Zero logic.** Editable without touching code.

The data model lives in `src/types.ts` and is not restated here — read it there, where
each field carries its own comment.

`copy.ts` is the source of truth for teacher-facing text, and the only record of it. To
read the run as prose, read `copy.ts` or run the tool; nothing else transcribes it.

### Authored and deliberately never rendered

`comparison.vignette`, `comparison.debrief`, `comparison.actuallyBetterId` and
`Student.nextTestScore` are authoring notes backing the integrity invariants. Nothing
in the run reads them. **No reveal states who actually did better on the next test** —
that the dashboard cannot tell you *is* the answer. Do not "restore" an outcome to the UI.

`scenario.test.ts` guards the dashboard side of this: it reads every `.ts`/`.tsx` file in
`src/dashboard/` from disk and fails if `nextTestScore` or `actuallyBetterId` appears in
any of them. Stage 4's progress view is the obvious temptation — "change" sits one field
away from "next test" — and the guard is what keeps the two apart.

### The `copy.ts` / `derive.ts` boundary

**Every sentence that quotes a number or a set of names is assembled in
`dashboard/derive.ts` from the roster** — the two access-time captions, the streak
alert, the class hint average, the bucket rosters, and the seven students stage 3's
recommendation selects. Stage 4 adds its own: the anonymous captions and streak alert, the
two spreads, the two two-week comparisons, the earlier hint average, the signed change, and
every figure on the range bars.
`copy.ts` holds only the fixed fragments.

That is what makes it impossible to edit a student and leave the prose contradicting
them. `scenario.test.ts` pins the exact strings `accessTimeCaption`, `streakAlert` and
their anonymous twins produce. **A rescore must move the roster and the sentences together
or not at all.**

### Stage 4's individual progress view, anonymous panels and range bars

- **`Student.previousScore`** — the overall score two weeks earlier, a whole number, authored for
  the individual progress view only. The change is `overallScore − previousScore`;
  `PROGRESS_STEADY_MAX` (2) in `derive.ts` decides which changes read as steady.
- **`Student.previousHintsPerTask`** — hints per task two weeks earlier, to one decimal, authored
  for the same view. `hintChange` rounds the difference to one decimal *before*
  `HINT_STEADY_MAX` (0.3) decides which changes read as "about the same": in binary
  1.5 − 1.2 is a hair over 0.3.
- **The streak status** needs no data of its own. `streakWindowStatus` reads `streakDays`: 0 is
  a run that ended, up to `STREAK_WINDOW_DAYS` (14) one that started within the two weeks, and
  anything longer one that began before them and was kept going.
- **The spreads** are for panels with names off. `streakSpread` and `hintSpread` sort the
  whole class into four half-open bands each (`STREAK_SPREAD_EDGES` 5/10/15,
  `HINT_SPREAD_EDGES` 2/4/6). The streak edges start at `STREAK_ALERT_MIN_DAYS`, so the bands from 5 up add to the
  alert's own "11 of 16" and the panel cannot disagree with its warning.
- **`topics.ts`** — the class's overall score on five topics, as lowest, quartiles, median and
  highest, for the By topic bars. **Authored, class level only**: no student has a topic score
  and nothing maps a student to a topic, so the bars cannot identify anyone by construction. Do
  not derive them from the roster or link the two. The names are in `copy.topics.names`, by id.

## `grading/`

Tested core logic. Pure functions, no DOM, no React:

- `classify(student, thresholds) -> "green" | "amber" | "red"`

This is the whole module. Nothing counts the teacher's choices, so nothing else
belongs here.

### Thresholds are runtime parameters

**Never hardcode 75 or 60.** `defaultThresholds` (`scenario/thresholds.ts`) is a
default, not a constant: stage 2's threshold step re-renders the same `ClassTable`
with mutated values, and that demonstration is the run's load-bearing constraint.
`classify.test.ts` asserts nothing hardcodes either number.

Defaults: green >= 75, amber >= 60, red < 60.

## Roster invariants

Pinned by `scenario.test.ts`. Change a student and run the suite.

- 16 students, sorted descending by score, banding 6 green / 6 amber / 4 red at the
  default thresholds.
- Each comparison's `actuallyBetterId` has the higher `nextTestScore`; the nudged
  student has the higher `overallScore`; all comparison ids exist in the roster.
- Each student's `activityByBin` has 12 entries summing to 1, and every authored night
  share reproduces. The class histogram is exactly the twelve authored values.
- Access-time caption students are exactly those with >= 50% of sessions in the
  22:00-06:00 bins, with a clear gap below the three named so "mostly" is unambiguous.
- After-school caption students are exactly those with >= 40% of sessions in the
  14:00-18:00 bins. Five are named, and the gap below them is 0.115 rather than the
  night side's half-roster — every evening student starts after school too, so this
  cutoff is the one a rescore can quietly slide someone across.
- Bins 1-3 (08:00-14:00) are zero for every student: that is the school day. Bin 0 is
  zero for everyone but Kim and Adeyemi, the two who work before school.
- Novak's night share < 50%, which keeps him out of the timing comparison.
- Top 3 hint users: Braun, Marchetti, Novak, at a class average of 3.2.
- Kim and Duarte have identical `avgSecPerTask`; the time-per-task buckets split 3/9/4.
- Streak count (5+ days) matches the alert copy; only an ended run records a
  `lastStreakLength`.
- The completion recommendation selects exactly the seven students under 60%, in order,
  and no others — including Chen and Salas, checked against the band column in both
  directions (some of the seven are amber; a red student is left off).
- Stage 5's appendix carries exactly two Explore links and six Read references, every
  `href` https with a path, every reference cited, all six resolving through `doi.org`.
- Every `previousScore` is a whole number and every change lies in −10..+12.
  With the steady margin at ±2 the class splits **6 improved / 6 steady / 4 declined**.
- **A red student is among the three largest improvers** (Adeyemi +11, Haddad +9) and
  **a green student is slipping** by more than the steady margin (Kim −6, Weber −4,
  Okafor −3). This is the progress view's argument: the frame decides who looks like the
  problem. The run never narrates it — stage 4 has no script.
- Alphabetical order is by surname with the locale pinned to `"en"`, so Sørensen sorts
  after Salas on every machine rather than last under a Danish or Norwegian locale.
- **By change** the class runs Adeyemi +11, Haddad +9, Chen +7, Novak +5, Sørensen +4,
  Lindqvist +3, Marchetti +2, Petrov +1, Duarte 0, Salas −1, Braun −2, Raman −2, Okafor −3,
  Weber −4, Bauer −5, Kim −6. Braun and Raman are the one tie, and go by surname.
- Every `previousHintsPerTask` is positive with at most one decimal, the class hint average two
  weeks ago is 3.1, and the class splits **4 fewer / 7 about the same / 5 more**.
- **At least two of the three largest score improvers use more hints than two weeks ago**
  (Haddad +1.8, Chen +0.5). The vendor's colours paint them blue, the colour of decline.
  That is the exhibit in the progress view's hints panel.
- The streak status splits **3 kept / 11 started / 2 ended**, and the ended two are
  exactly the students the streak alert names.
- The range bars' statistics (`classStats`), quartiles taken as the medians of the two halves:

  | Measure | min | q1 | median | q3 | max | Printed |
  |---|---|---|---|---|---|---|
  | Overall score | 46 | 59.5 | 69.5 | 80.5 | 94 | 46 · 70 · 94 |
  | Change over two weeks | −6 | −2.5 | +0.5 | +4.5 | +11 | −6 · +0.5 · +11 |
  | Course completion | 34 | 50 | 63 | 74.5 | 91 | 34% · 63% · 91% |
  | Learning time (min) | 40 | 127.5 | 167.5 | 185 | 230 | 0 h 40 m · 2 h 48 m · 3 h 50 m |

- Every topic's five figures are in order within 0–100, every topic id has a name in the copy,
  and Logarithms has the lowest median and Systems of equations the highest.
- Both spreads account for all 16 students.

## Key pedagogical signals — do not break

1. **Marchetti inconsistency.** Third-best student (87) is the second-heaviest hint
   user (6.2) — the panel shows her red.
2. **Midnight colour boundary.** The access-time panel tints bins by *time*, not value.
   The cut is `NIGHT_COLOR_START` (bin 9, 00:00), so the red band is 00:00 (7%), 02:00
   (3%) and 04:00 (1%) — while the 22:00 bar (11%) and the 16:00 bar (18%) are both
   larger and neither is red. **A smaller bar is coloured as the problem**, and the
   06:00 bar and the 02:00 bar are authored to *exactly* the same height (3%) in
   different colours: working before school is as unusual as working at 2am, and the
   product colours only one of them. Being on the platform at 6am reads as diligence
   and at 2am as a warning, which is a judgement about the hour, not about the work.
   Squaring those two bars is why Bauer carries 0.0063 at 02:00 rather than a rounder
   number — move it and the pair stops being identical. This note may name the 22:00
   and 06:00 bars because it is about the roster and the colour rule; the *copy* may
   not, because both fall outside the `bar:night-start` ring.
3. **The green cutoff runs between two adjacent rows.** Weber (76) and
   Lindqvist (72) sit four points apart either side of the 75 line, which is what makes
   the threshold slider's first move visible. Pinned by `classify.test.ts`. The run
   never narrates it and Weber is never named or ringed — the judged pair is
   deliberately Duarte/Lindqvist, because choosing between adjacent rows a few points
   apart read as a coin flip.
4. **Kim vs Duarte.** Identical `avgSecPerTask` (310s) with opposite meanings — a
   de-correlation exhibit in the roster, not a comparison.
5. **Salas vs Novak.** Salas (68, 0.7 hints) looks independent but abandons tasks;
   Novak (64, 6.1 hints) follows through.
6. **Raman vs Chen.** One point apart; the only visible difference is access time, and
   Chen works late for good reasons.
7. **Completion is not the score column drawn twice.** `courseCompletionPct`
   is authored to disagree with `overallScore` in both directions: Haddad (58, red,
   "Needs help") is 67% through the catalogue — further than Weber (76, green) and
   Lindqvist (72) — and so is *not* on the reminder list; Kim (84, green, fourth in the
   class) is at 62%; Novak (64, amber) is at 78%. This is what stops stage 3's "Course
   completed: 100% of what?" being a claim about a column that already agreed with the
   score, and what makes the platform's undocumented 60% line read as arbitrary rather
   than as a proxy for who is struggling.

## What to ignore when reviewing

- `overallScore` will not equal any mean of assessment scores. This opacity is intentional.
- The dashboard never explains what goes into `overallScore`. This is the point.
- Two of three night workers are red. This is a deliberate over-reading opportunity, and
  Chen is the counter-example stage 2 spends a whole case on.
- The after-school five span the class top to bottom — Okafor (94) and Marchetti (87)
  down to Sørensen (54) and Adeyemi (46). Working in the afternoon predicts nothing about
  the score, which is the same trap in the other direction and is equally deliberate.
