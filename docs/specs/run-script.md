# The Run: Step Machinery, Placement, and Motion

Read this before changing the run's sequence, a step's anchor or placement, or any
animation.

**Covers:** `stages/steps.ts`, `script.ts`, `StepCard.tsx`, `StepShell.tsx`,
`ContainedShell.tsx`, `IntroCard.tsx`, `step-bodies.tsx`, `motion.ts`, `reveal.ts`,
`rubber-band.ts`, `collapse.ts`.
**Tests:** `script.test.ts`, `reveal.test.ts`, `collapse.test.ts`.

## Invariants

The rules. Everything after this section is the reasoning behind one of them — stop reading
once you have what you came for.

1. `script.ts` imports from `steps.ts`, **never the reverse.**
2. **Never encode the run order as index arithmetic in a component.** A stage switches on
   `step.kind`; order lives in `script.ts`.
3. **Never write fixed offsets for a callout in CSS.** A step declares
   `{ anchorId, spotlight }` and `StepCard` measures the live layout.
4. **Never place a stage's Continue button below the dashboard.** Five sanctioned
   placements, below.
5. An anchor id needs a `data-anchor` in `dashboard/` **and** an entry in `KNOWN_ANCHORS`.
   A missing one throws nothing — the card drops silently to the corner.
6. `contained` is for a step about the whole product, never a way to get a roomier card.
   `script.test.ts` pins that no step outside stage 3's last two carries it.
7. `ContainedShell` scales with **`zoom`, never `transform: scale()`.**
8. Placement and arrival are decided **once per step**, guarded on `stepKey`, so a resize
   or a slider drag never animates the card.
9. `top`/`left` carry **no CSS transition**; every arrival is a transform laid over the
   measured placement and thrown away.
10. Frame 0 of the reveal must stay **narrowed with the selectors** in `reveal.css`.
11. The reveal plays **once per run, not once per page** — no module-level flag.
12. Animation fills are **`backwards`, never `forwards`**; a lingering forwards fill sits
    in the next measurement of the same element.
13. The browse screen's rubber band is **gated on `prefersReducedMotion()`** and binds
    nothing when it is set. Dropping the gate breaks no test and throws nothing.

## The step contract, split in half

- **`steps.ts` — where a card points.** `StepScene` (including `sticky` and `contained`,
  the two flags that take placement away from the anchor), `comparisonScene`,
  `studentAnchor`, `panelWithRows`, and `KNOWN_ANCHORS`.
- **`script.ts` — what runs in what order.** `STAGE2_STEPS` and `STAGE3_STEPS`, arrays of
  a `Step` discriminated union (intro, compare, reveal, synthesis, threshold,
  recommendation, debrief), `isCounted` and the `COUNTED` list behind the progress line,
  plus `STAGE_LENGTHS` (all five stages) and `progressLabel`.

A stage component switches on `step.kind` and renders. It does no index arithmetic and
knows nothing about what comes next, so reordering the run is an edit to `script.ts` alone.
Stage 4 once selected its screen with `screens[session.subStep - 1]`, which stopped scaling
the moment one stage carried four kinds of step.

`STAGE_LENGTHS` is `{1: 3, 2: 11, 3: 5, 4: 2, 5: 1}` — stages 2 and 3 from their scripts,
the other three declared, because nothing about them is a sequence of arguments.
`script.test.ts` checks it still adds up to the 24-click run.

## One progress line, 1 to 14

Stages 2 and 3 are one argument and are numbered as one: the three judgments run 1 to 10
and the claims about the product run 11 to 14. Stage 3's first card once read "1 of 3"
straight after stage 2's "10 of 10", which told the teacher the argument had restarted
when it had not. `progressLabel` looks a step's id up in `COUNTED` — declared after both
scripts — rather than doing index arithmetic inside either stage. Stage 2's intro and
stage 3's recommendation are uncounted, which is why the run is 14 steps and not 15.

## Continue lives in the card

The dashboard is two to three screen-heights tall; anything stacked under it is permanently
below the fold, so the teacher scrolls past the argument to reach the control and back
again. Five placements, none of them below the dashboard:

1. **`StepCard`** (stages 2 and 3) floats beside the element the step is about and carries
   that step's Continue inside it.
2. **`.stage__header`** (stage 1's browse sub-step), a card that sticks to the top of the
   viewport with its Continue inside it, next to the invitation that sent the teacher
   browsing. The dashboard covers it on the way down, so leaving is a return to the top
   rather than an offer standing at every moment.
3. **`.stage__continue-bar`**, a fixed card in the lower right (stage 4's control screen),
   holding the way back into the panel over Finish.

   Both of those are about the whole dashboard rather than one part of it, so a card
   anchored anywhere would make a claim neither is making. They differ in which edge they
   hold: stage 1 opens on its invitation, stage 4 opens on its controls and finishes last.

   It was a translucent strip across the whole foot of the screen and is a card because
   the strip failed twice. Roster rows slid under it — a translucent bar reads as a window
   onto the table rather than as an edge — and in the drawer layout it sat *under* the
   sheet, a fixed element at `z-index: 50` beneath one at 60, so opening the switches
   covered the button that ends the stage. A card cannot be under anything because it is
   on screen only while the panel is shut, which is also why its trigger never needs a
   closed state. `.redesign`'s bottom padding is what keeps the last roster rows clear of
   it.
4. **`.intro-card__continue`**, inside `IntroCard` (every intro screen). The card is
   already centred over a dimmed dashboard, so it needs no bar.
5. **`.contained__continue`** (stage 3's two contained steps). There the text column *is*
   the card: it sits beside the framed dashboard, the whole screen is one viewport tall,
   and nothing is stacked under the product because the product no longer fills the screen.

Stage 4's sticky panel solves the same problem differently: a control and its effect stay
on screen together however far the teacher scrolls. **Finish appears twice on that screen,
and the two are never both reachable** — at the foot of the panel while it is open, in the
corner card once it is shut. Both call the same `finish`, which guards on `collapsing`.

## Where a card lands

Stage 3 once positioned its vignettes with hand-tuned `top`/`right` values that were
guesses about where a panel would land. Now `StepCard` measures the anchor against the live
layout and places itself, flipping side or stacking when it would overflow. It tries to fit
beside the `.vd-card` the anchor sits in *before* the anchor alone, so it never lands on the
rest of the panel it is pointing into — an anchor on one histogram bar used to put the card
over the other eleven.

**A card with no side to sit on steps clear of what the step lit.** The class table spans
the wrapper, so a row anchor fails both fit tests. The `over` branch — and only that branch
— places the card one gutter *below* the union of the anchor and every spotlit element, or
above it when there is no room below. `litRegion` skips ids that match no element, so an id
the current stage does not render falls back to the anchor's own rect. The card is then the
taller subject, so the step-change scroll centres the card rather than the anchor; it is one
scroll, because a second `scrollIntoView` in the same frame cancels the first.

**A scene may instead declare `sticky`, and one does.** The threshold step's control is a
slider and its effect is all sixteen rows re-colouring — further apart than a screen, so no
placement against an anchor can hold both. There the card holds the viewport. `anchorId` is
still required and still read: `sticky` takes over placement only, and the arrival scroll
and the ring still go through the anchor. The card is centred **once per step** and then
left alone; its height changes as the band counts gain and lose their "was 6" spans, and a
card that re-centred on each of those would crawl out from under the pointer mid-drag.

**The teacher can drag the card, and that is not an exception.** The header strip is the
drag surface and the grip in it is invisible until hover, so the resting screen is
unchanged. `measure` knows nothing about it: it keeps writing the anchored placement and the
offset is added on render, which is what makes a drag survive the re-measure the threshold
slider fires on every move. The offset resets on `stepKey`; double-clicking the strip resets
it sooner. The caret is not rendered once the card has moved — it points at the anchor, and
on a moved card that is a false claim.

**One animation per step decides how it arrives.** Each arrival is chosen from the card's
*on-screen* travel: a glide under `GLIDE_LIMIT`, a fade above it, and a fade whenever the
previous step placed its card in the other coordinate space. On-screen and not through the
document, because the page scrolls at the same time — a card that keeps its place on the
screen while the dashboard moves under it has not moved. Which is why the arrival scroll
uses `centreOnScreen` rather than `scrollIntoView`: that call reads an element's *rendered*
box, so it is fooled by the very transform the glide applies. The card's body fades in on
every step, including the three where the card does not move.

## Contained steps

Stage 3's last two steps carry `anchorId: null`, an empty spotlight and `contained: true`,
and render through `ContainedShell` rather than `StepShell`. The dashboard is shrunk until
it fits, given a frame and a shadow, and surrounded by empty space — one bounded object
with the argument beside it. **The claim is the layout**, which dimming could only assert.

`zoom` scales the layout box, so the frame wraps the product exactly. A transform would
leave the box at full size, would make the element a containing block for fixed and absolute
descendants, and would desynchronise `getBoundingClientRect` from `offsetWidth` — the pair
`StepCard` measures with. Nothing in this shell uses `StepCard`, but the hazard is one edit
away.

The frame does not move between the two steps: `Stage3ClassLevel` returns the same
`ContainedShell` element type in the same position with **no key**, so React keeps it
mounted and only the text changes. The shrink runs once, on arriving; the text fades on
every step.

## The class-overview reveal (`reveal.ts`)

The frame lands at once and the class table's two *measured* columns grow into it. What
animates, and in what order, is in `reveal.ts`'s own header.

**The panels are chrome for this entrance, and that is a claim about the fold.** On most
screens the teacher's first sight of the browse screen ends somewhere in the class table, so
a histogram rising off its baseline would play where nobody is looking. **Frame 0 in
`reveal.css` has to be narrowed with the selectors**, or the one state that must never
happen appears — held and never played, a panel bar pinned at zero across all three screens
and popping into place when the browse screen mounts.

**The first two screens hold the dashboard at frame 0 behind their blur**, which is what
makes the third screen a reveal rather than an animation over a picture already seen. The
bars and dots are pinned by `.stage--reveal-pre`, the readouts by `zeroNumbers`, because
text cannot be zeroed in CSS. The browse screen deliberately carries no pre-stage class —
there frame 0 comes from `fill: "backwards"` on the animations themselves, and a class that
had to come off at play time would fight them for `transform`.

**Once per run, not once per page.** Keyed on `session.subStep`, which browser Back can move
in either direction — coming back to the browse screen replays the reveal, and that is
accepted. A page-scoped guard was tried and reverted: it left every second pass through the
tool without its opening argument.

`reveal.ts` reads the rendered DOM from `stages/`, and `dashboard/` knows nothing about it.
`reveal.test.ts` pins the three families' selectors against the dashboard's source in
**both** directions — the classes that must be there, since a rename would drop a family in
silence, and the five panel classes that must stay out, since re-adding one is a one-line
edit that would look right on a tall monitor. The rank column is excluded because rank is an
index, not a measurement; "4h 20m" because it reads as a label and `parseNumeric` rejects it.

## The browse screen's rubber band (`rubber-band.ts`)

**The dashboard is a layer above the invitation, not below it.** `.stage__header` stacks at
1 and `.stage__dash` at 2, so scrolling slides the product *over* the card. That single
relationship pays for three other things at once: the header needs no gradient, because
there is no edge between page and card to soften; the card is narrower than the product
(1100px against 1180px), so the dashboard's edges show past it as it passes; and the
dashboard casts *upward* as well as down. The upward layer is the only part of the study's
shadow that `.vd` did not already have, so it arrives as a stage-scoped override —
`.stage__dash .vd`, the idiom `.contained__object .vd` already uses — and stages 2 to 5
keep `.vd`'s resting shadow untouched.

**Pulling up at the top stretches the card and pushes the dashboard down, once.** Wheel and
touch deltas feed *velocity* rather than position, so a notched mouse wheel and a trackpad
flick land as the same motion; the spring is integrated against real time rather than
decayed per frame, so it settles in the same span of seconds at 60Hz and 120Hz; and `dt` is
capped, so a backgrounded tab cannot resolve its first frame as one enormous step. It is a
signal and never a state — the return is not something the teacher asks for, and nothing is
left behind to undo.

**Under `prefers-reduced-motion` the band binds no listeners at all** and the screen is
otherwise identical. That gate is invariant 13 because losing it costs nothing visible in
review: the screen still works, it simply moves for someone who asked it not to.

This is the one screen in the run that writes `transform` to something the rest of the
screen is measured against, and it is safe only because nothing measures. There is no
`StepCard` here, so no placement is computed from a rect, and the reveal playing beside it
writes `textContent`. Invariant 12's concern has nothing to land on.

## Collapse and reopen (`collapse.ts`)

One gesture, played in both directions, entering and leaving stage 4's control screen. The
phase-by-phase choreography and its timings are documented in `collapse.ts`'s own header;
`collapse.test.ts` pins the arithmetic between the two ends. Four rules govern edits here:

- **Both ends read the same constants.** Stage 4 and stage 5 are mounted exclusively, so
  there is no shared canvas and no animation spanning both. `collapse.ts` is a contract
  between two stages that can never see each other, and a re-paced phase breaks it silently.
- **`sinkOriginY` takes a `getBoundingClientRect` top, not an offset.** The sink point is a
  point on the screen, not in the document — stage 4 leaves the teacher wherever they
  scrolled to and stage 5 opens at the top of its own page. Stage 5 scrolls to the top in a
  *layout* effect: before paint, and before the card is measured.
- **One animation per direction, never a move plus a shrink**, because a second animation on
  `transform` replaces the first rather than continuing it. The panel's half is CSS — a
  fixed 300px on a fixed curve, keyframed in `redesign.css` — and the dashboard's is
  `recentreShift`, measured, and **0 when the layout stacks**, which gives the stacked case
  its behaviour without a branch. A keyframe cannot measure, which is why the entry's rise
  had to leave CSS: measuring an element mid-transform returns a transformed rect.
- **`fill: "backwards"` on the entry, never `forwards`.** The exit measures the same element
  at click time, and a lingering forwards fill would sit in that measurement.

"Under the dashboard" is paint order and an opaque `.vd`: the panel is the later sibling, so
`.redesign__main` is lifted a layer above it. The opacity cuts at each end are 1ms and
deliberate — the panel is switched at the moment it is wholly covered.

Under `prefers-reduced-motion` (`motion.ts`, which also holds the run's one easing curve)
the exit advances immediately and the entry does not play; nothing about the run's sequence
depends on either.

## Going back

Browser Back and Forward move one step at a time through the run. Every `advance` that
changes the position pushes exactly one history entry carrying `{ stage, subStep }`; the
entries are state-only — no URL change, and nothing is restored on reload. A reload starts
a fresh run on the welcome screen, and entries left over from before the reload are skipped
by the `popstate` listener rather than putting the run on a step it never visited.

Back is always `history.back()` and never a second way to change the session. The B3e
button on selected panels calls the same function, so the panel button and the browser's
own button share one mechanism and can never disagree.

The visible B3e button appears on the screens that have a predecessor worth returning to:
stage 2's intro and steps, stage 3's recommendation, steps and contained steps, stage 4's
intro, and stage 5. It does not appear on stage 1's screens (there is little to go back to,
and going back there would replay the opening reveal), on stage 1's browse screen, or on
stage 4's controls (which have no card header, and whose Finish already lives in two
places). Every screen that shows the button has a predecessor in the run, so `history.back()`
always lands on a step of the Reflector.

A pending stage transition is cancelled when the session moves backwards: stage 4 clears
its fold handoff timer and resets `collapsing` when `subStep` changes, so browser Back
during the fold lands on stage 4's intro and stays there.
