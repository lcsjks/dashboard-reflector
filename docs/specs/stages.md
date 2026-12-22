# What Each Stage Says, Shows, and Asks

Read this before changing what a stage says, shows, or asks.

**Covers:** `Stage1ClassOverview` - `Stage5Reflection`, `step-bodies.tsx`, `IntroCard`,
`RecommendationCard`, `RedesignPanel`, `ResourcesPanel`.
**Mechanics** — placement, motion, the step contract — are in
`docs/specs/run-script.md`. **Roster facts** are in `docs/specs/scenario-data.md`.

Stages 1-3 argue that the dashboard is an argument. Stage 4 hands over the pen.

**The pair is the unit.** Stage 2 asks a comparison, resolves it immediately, and then
delivers the class-level mechanism that explains it *while that pair is still on screen*.
The threshold slider follows the Duarte/Lindqvist judgment; the Marchetti inconsistency
follows the hints judgment; the midnight colouring follows the timing judgment. By pair 3
the teacher can anticipate the rhythm, which is what makes the pattern legible.

## Stage 1 — Class overview

Three sub-steps and no script: a welcome card, an intro card, then the dashboard to
browse. Its length is declared rather than scripted — nothing here is a sequence of
arguments the way stages 2 and 3 are.

The welcome card is the tool's name and nothing else; its `h1` is the page's only one.
Under it a slim footer says what the tool is and links to the About page and the Impressum.

From the browse screen to the end of stage 4, every screen that scrolls a full-size
dashboard ends in `RunFooter`: the same two links, in the strip under the product. It is in
the page's flow, never fixed. Its About link opens a new tab, because leaving the page
loses the run.

The three of them are also the class-overview reveal — see `docs/specs/run-script.md`.

## Stage 2 — Case resolution

Eleven steps: an intro, then three pairs of **Compare, Reveal, Synthesis**, all over the
live dashboard. Order lives in `STAGE2_STEPS`.

**The compare step** — forced choice, two buttons, one per student. No slider, no
confidence scale: a slider has a middle and a middle is an escape hatch. The nudged
student (higher `overallScore`) is listed first. Each pair asks its own question, authored
at `copy.stage2.pairs.<id>.question` and carried on the step: pair 1 asks who will do
better on the next test, pair 2 who is likely to struggle more, pair 3 who is working with
more focus. **None of the three is answerable from the dashboard, which is the point.**
Continue is **disabled** until a choice is made, never hidden — a hidden button resizes the
card the moment the teacher picks.

**The reveal step** — the teacher's pick echoed back, then the reveal. **No reveal states
who actually did better on the next test.** Pair 1 is the dashboard's own arithmetic, pair
2 contrasts the two hint rates, pair 3 quotes the access-time captions verbatim. That the
dashboard cannot tell you *is* the answer; do not "restore" an outcome to the UI.

### The three pairs

1. **scoreBoundary** — Duarte (77, green) vs Lindqvist (72, amber). Reveal: the five-point
   gap and the two different labels, and then what the dashboard does not say — what the
   values and the boundaries between them are based on. The reveal shares the pair's
   scene: only Duarte and Lindqvist are ringed. **No third student is named or
   ringed anywhere in this pair** — see signal 3 in `docs/specs/scenario-data.md` for who
   sits between them and why. **Neither step lights the score column**; the two rows are
   the whole highlight, and tinting all sixteen score cells under a question about two of
   them made the compare read as a claim about the column.

   Then two syntheses, because the score has two mechanisms behind it: *the threshold*
   (where the line was drawn — the interactive slider, anchored to Lindqvist's row) and
   *the composite score* (what the number is made of, anchored to `column:score`).

   The threshold slider is the one **sticky** card in the run. Every other step is about
   the thing its card stands next to; this one is about the whole ranking, so the teacher
   reads the table top to bottom with the slider still under their hand.

   **Its state is local to `Stage2CaseResolution`, and every other step renders at
   `defaultThresholds`.** A teacher who drags green to 90 must not then meet pair 2 with
   Salas rendered green — the two remaining judgments are made at the authored bands or
   they are not the same judgment.

2. **hints** — Salas vs Novak. Reveal: same band, opposite behaviour, lighting the hints
   panel and both rows. Then *another example* — the Marchetti inconsistency.

3. **timing** — Raman vs Chen. Reveal: the dashboard's own words, lighting both captions.
   Then one synthesis — *the colour is making a claim* (the colour boundary, anchored to
   `bar:night-start`).

   `bar:night-start` rings the three bins from 00:00 on as one region, because the colour
   rule is a property of the band rather than of any single bar — signal 2 in
   `docs/specs/scenario-data.md` has the values. The copy is about those bars and the
   cut-point at their left edge: **a revision that points at the 22:00 bar here points
   outside the ring.**

## Stage 3 — Class level

Five steps over the live dashboard, not a screen of its own. A claim about what the
dashboard does is weaker when the dashboard is not on screen — and a recommendation the
teacher is asked to sign off would be a hypothetical without one behind it.

0. **The completion recommendation** — the platform proposing an action.
   `RecommendationCard`, a dialog over the dimmed dashboard: no scene, and **no progress line**.
1. **When dashboards recommend action** — the debrief. **Echoes the decision back first**,
   immediately under the eyebrow — including whether the teacher also sent it to parents —
   and then names the two decisions inside the recommendation (who was selected, and what
   response was chosen). The decision is what the teacher just did, so the panel answers it
   rather than preambling it. It shares step 2's scene rather than inventing one.
2. **The progress bar** — the denominator is the vendor's catalogue, not the course.
   Anchored to `column:completion`, and opening on the handoff step 1's Continue promises.
3. **The rest of the week** — two things put to the screen: where something that mattered
   would appear on it, and what the platform would have to record for a student helping the
   person next to them to show up at all — and whether you'd want that recorded.
4. **What gets recorded** — why "record more" is not the fix, and the two decisions that
   made this dashboard what it is: what to collect and how to present it.

Steps 3 and 4 are `contained` — see `docs/specs/run-script.md`. They are about the product as a whole;
an anchor would make a claim about one part of it.

**The questions in step 3 are answerable, and that is why they are there.** Asked over the
live product the teacher can look for the column that would have to hold the answer and
find none. That is the reason for the placement, and the reason the argument is a question
rather than a list of absences. Contained, the product is still on screen and still
readable as a whole, which keeps them answerable rather than rhetorical.

### The recommendation card

Three stages have shown the dashboard *describing* the class. This is the first screen on
which it **selects** — seven students under a 60% completion cut-point it never justifies —
names the pedagogical response, and asks the teacher to sign it off. It is what stage 5's
third reflection question has always referred back to.

**Two voices, two surfaces.** The kicker and the lead are the tool's and sit in a white
strip above the product, in stage 1's `.stage__header-card`. The dialog is the platform's:
product purple, a header of its own, and a dark veil that covers the dashboard and stops at
its edge. Until this split the platform's proposal wore the tool's own card, and nothing on
screen said who was speaking. The dashboard is **dimmed, not blurred** — what the
recommendation is based on stays readable behind it.

The veil and dialog are in the page's flow, not `position: fixed`, so a dialog taller than
the screen is reached by scrolling the page. **That is why the step scrolls to the top when
it mounts:** stage 2 ends well down the page, and the dialog would open out of sight.

The panel reads **Trigger, then Applies to**: the rule comes before the set it selects, so
the cut-point is on screen before the seven names are. The View/Hide pill sits *inside* the
count on its baseline rather than at the row's edge — the number and the way to check it are
one statement — and it is a fixed 52px, so pressing it does not move the sentence it hangs
off.

**Accept pulses and Reject does not.** That asymmetry is the exhibit, not decoration: the
platform is not neutral about which button the teacher presses. Both advance immediately,
so the card keeps no pressed state.

### The parents switch

Under the roster there is an **Add → Notify their parents** switch, off by default, and
under it a preview of the email parents would get. Accept reads "Send to students" and
becomes "Send to students and parents" while it is on.

**This is the panel's second exhibit.** The platform has already selected seven students by
a cut-point it never justifies; the switch widens the *audience* for that selection from the
student to the household, and it is one click that costs the teacher nothing. The preview
and the growing button label are there so the escalation is visible while it is being made
rather than afterwards. Nothing on the card suggests turning it on, and nothing penalises it.

**The preview is authored copy that quotes no roster fact.** The design study it came from
had the email naming a percentage of material left. That is a claim about students, and it
was **dropped rather than derived** — the rule above is that nothing in this card is
authored prose about the roster, and the way to keep it true was to take the number out, not
to compute one so the sentence could stay.

The switch is a native `<input type="checkbox">` redrawn in CSS, the same construction as
stage 4's and for the same reason: it stays tabbable and the focus ring stays the browser's
own. It borrows `.redesign-switch`'s structure but not its class — this one is the product's
purple, and it is not one of the controls stage 4 hands over.

**Nothing in the card is authored prose about the roster.** The count, the seven names and
the trigger sentence come from `completionReminderTargets` / `completionReminderTrigger` in
`derive.ts`. That the set sweeps up **Chen and Salas** — the two students stage 2 has just
complicated — is the panel's argument, and `scenario.test.ts` pins it.

**The decision and the parents flag are local to `Stage3ClassLevel`, not `Session`.** Exactly
one step downstream reads them, both `useState`s sit above the sub-step branch so hook order
is identical on all five, and nothing counts, scores or reports them. Stage 5 does not
mention either.

Only accepting carries the parents clause into the debrief. Rejecting with the switch left
on sent nobody anything, so naming it there would report a message that was never sent.

**The step is uncounted.** Like stage 2's intro it takes no number, which is why the run is
14 steps and not 15.

## Stage 4 — Critical platform redesign

Two sub-steps and no script: an `IntroCard` ("Your turn") that hands the decisions over,
then one screen the teacher stays on for as long as they want to experiment. Declared,
not scripted.

**The "Your turn" card has nothing behind it.** It passes `backdrop="none"` to `IntroCard`,
which renders no dashboard and drops the blur overlay with it — stage 1's and stage 2's
intros take the default and are unchanged. Stage 3 has just closed by shrinking the product
into one framed argument among possible ones; the hand-over reads as a hand-over only if
that argument is cleared away before the teacher is asked to make their own. They are given
an empty screen and then build one back.

**Then the product returns before the controls do.** On the control screen
`.redesign__main` and `.redesign-panel` share one `redesign-rise` keyframe, the panel
delayed behind the dashboard. The order is the argument: the panel is an answer to a
product that is already there, and switches arriving alongside it would read as page chrome.

That screen is the live dashboard with a sticky control panel beside it: seven features,
each a **switch** for whether the measure is collected at all and, folded under it, its
options: one **representation** checkbox; under course completion also the "Send completion
reminder" button, which the teacher meets here for the first time; and under the four panel
measures "Name students". Below the seven, a last section chooses **how the class is shown**
(see below). A **Reset** in the panel header gives back the vendor's own dashboard: overall
score, every student, by score, every name and every flag on, action button included. It
opens and closes nothing — the folds and By topic are chrome, not settings. Everything is available at once and
every change lands immediately — no Apply, no transitions.

**The panel is a column with a pinned foot.** Head, scrolling list, then
`.redesign-panel__foot` holding Close settings over Finish. The scroll used to be on the
panel itself, which put both of those at the bottom of a list rather than at the bottom of
the panel: seven features deep, the way out was off the bottom edge. The foot is the reason
the drawer layout works at all — there Finish is the last thing in the sheet the teacher is
working in rather than something the sheet is covering.

**The panel can be put away at every width, and one piece of state says so.**
`panelOpen: boolean | null` resolves as `panelOpen ?? !drawer` — a column stands open beside
the product, a drawer waits shut over it, and once either is pressed the answer is the
teacher's and a resize does not overrule it. `stage--panel-closed` is the single class both
layouts read, so the drawer's rules are written with *open* as their base. Above the
breakpoint closing narrows the panel to nothing and the 1180px dashboard re-centres in the
track that grew; below it the sheet slides off the right edge. Either way the corner card
comes up. There are two ways out, Close settings and Escape; the × that used to be in the
panel head is gone, since the foot says the same thing in words.

**The close is staged and carries no timers.** Contents dim, then the column zips, then the
card arrives — reversing on the way in. Each phase is a `transition-delay` that is non-zero
in exactly one of the two states, which is what makes the order follow the direction. The
same reasoning that keeps the panel's arrival and exit in `redesign.css` rather than in the
component: a fixed duration on a fixed curve needs nothing measured. The column closes by
animating the panel's own `width` against an `auto` grid track, not by interpolating
`grid-template-columns` — this build opens from disk on whatever is installed, and a browser
that cannot interpolate grid tracks would snap the entire layout in one frame.

The panel's switches and checkboxes are native `<input type="checkbox">` with
`appearance: none`, redrawn in CSS rather than click-handled `<span>`s, which keeps them
tabbable and keeps the focus ring the browser's own.

**Every section folds, and starts folded.** The name is a `<button>` with a chevron on its
left ("Streak options", `aria-expanded`, `aria-controls`); the switch beside it is a separate
control. While its measure is off a section has nothing to show: the chevron dims, the button
is `aria-disabled` and does nothing, and switching the measure back on finds the section open
or closed as it was. **A folded section says in grey what it has off** — "colours off", "names
off", "late-night highlight off · names off" — so folding never hides a decision. That line
comes from `sectionOffNote`, is the button's `aria-describedby`, and is about one section at a
time: nothing adds the sections up.

**"Name students" is one checkbox per panel** — Hints used, Access time, Streak, Avg. time per
task — because the panels are not equally sensitive. There is no master switch, and no such
switch for the class list, which names everyone it lists. In individual progress the Hints
panel names nobody, so its checkbox is not offered there and keeps its value.

**"Reordering ranking" is the last section of the list, folded like the others.** The vendor
chose to show every student against the class, one by one, in score order, without saying it
had chosen anything; this is where those choices are handed over. It comes after the seven
features because the switches teach what a measure is first. Folded, its button carries the
heading and **one line summing up what is on** — "Overall score · by score", "Individual
progress · A–Z", "Individual progress · aggregates". That line has about 202px, so do not
lengthen its strings.

Open, it holds three segmented controls, each a `<fieldset>` of two native
`<input type="radio">` side by side. The radios are hidden and redrawn the way the checkboxes
are, so arrow keys move between them and the focus ring lands on the drawn face.

1. **The view**: "Overall score" or "Individual progress". No description under it.
2. **The detail**: "Every student" or "Aggregates only", the same in both views.
3. **"Order of the list"**: "By score" or "Alphabetical". It is a question about the list, so it
   hangs under "Every student" from an elbow line, and goes when there is no list. Its value is
   kept.

Whatever unfolds is scrolled into view (`scrollIntoView({ block: "nearest" })`); near the foot
of a scrolling list it would otherwise open below the edge. All the open states are `useState`
in `RedesignPanel`, and nothing outside the panel reads them.

**The score's colour label follows the view.** The flag is always `scoreColors`; its label
names what it colours in the view showing — "Colour-code score bands" or "Colour-code
change". No switch is greyed out in either view: each keeps its meaning in both, which is
set out in `docs/specs/dashboard.md`.

The two questions the stage exists to make tangible: *what should become data in the first
place*, and *what does the dashboard add through the way it draws them*.

**What switching things off does to the product** — the blanking rules, why they are
`visibility: hidden`, what each view does and the four places it may restructure — is in
`docs/specs/dashboard.md`.

**A measure's options disappear when it is off**, but the underlying flag is
left alone — switch the measure back on and the interpretive layer returns as the teacher
left it. That is carried by `onChange` only ever writing the key it was handed, never by
the render. The question is nested under the measure because it only arises once the
measure exists; keeping it on screen greyed out read as a setting the teacher had lost
rather than a question that had stopped applying.

This is a rule about the **panel**, not the dashboard — the panel is allowed to change
height as options come and go. "Don't collect blanks; it does not restructure"
governs the product beside it and is untouched.

**Settings are local to `Stage4Redesign`, not `Session`.** The threshold slider works the
same way and for the same reason: nothing downstream reads them, and nothing downstream may
start. The `useState` sits **above** the subStep branch rather than inside the control
screen, so hook order is identical on the intro card and on the controls. React then keeps
the same state cell across the advance, and the intro card cannot silently reset what the
teacher has switched.

The gesture that enters and leaves this screen is in `docs/specs/run-script.md`.

## Stage 5 — Reflection

The only stage with no dashboard behind it. Five reflection questions, of which **the close
opens with three**; a **More questions** row at the foot of the list unfolds the other two
and does not come back. Then a footer with two buttons: **Further Resources**, which opens
the appendix, and **Back to Start**. The About link and the Impressum button float at the
bottom centre of the screen (`.legal-trigger`).

That row is **drawn as a question row, not as the footer's secondary button** — it carries
`.reflection__question` for its hairline, index column and hover, and differs from a
question only by the `+` in the number's place and a purple semibold label. The footer's
outlined buttons are what the teacher does *after* the questions; this belongs to them. And
it is **a child of the `<ol>`**, which is what puts it in the arrival stagger: as a sibling
below the list it would sit at full opacity while the questions rose past it.

Because it is the one screen with no product behind it, it is drawn in **the tool's own
chrome** — `#5d5598`, 8px button radii, `#8a8698` kickers — and *not* in the vendor
dashboard's palette. `reflection.css` and `resources.css` once borrowed the product's
card language on the argument that the close should speak in the product's own voice;
that argument is retired. Do not restore it.

The first question asks what the teacher switched off or changed in stage 4 — the view as
well as the switches. That is a question, not a tally — **nothing on this screen reads
those settings.** The fourth, on whether parents should
have access to the data, is the same kind: stage 3's platform offered to widen the audience
for its own selection to the household, and this asks that back without reading what the
teacher answered it with there. The split between the three and the two is authored in
`copy.stage5` as two arrays — which questions the close opens with is an authoring decision,
not an index the component slices at.

**Nothing here counts the teacher's choices.** No reveal said who was right, so a count
would only invite the question the run spent eleven steps declining to answer.
`session.choices` survives for one reason: the reveal step still echoes "You picked: ..."
back. The same rule covers stage 4 — a dashboard the teacher stripped bare and one they
left untouched arrive at this stage identically.

What stays in this stage is what only makes sense once the run is over. Questions about
what the dashboard never recorded belong in stage 3, asked over the live product where the
teacher can point at the empty column.

### The appendix

`ResourcesPanel` — two links under **Explore**, six references under **Read**, all
authored in `copy.stage5.resources`.

**It is set below the close, not a section inside it.** The reflection card is the run's
last argument and ends on Back to Start; reading matter stacked in front of that button
makes the close trail off. Set after it, the panel is plainly an appendix, and the teacher
who does not want it never opens it. Its kicker slot is kept but left empty, so the title
sits where it did when the slot read "Appendix".

It is not a card of its own, either: it is **bare back matter on the page ground**, with no
fill, border or shadow, so the card above it stays the last object on the screen with an
edge. Only its measure is shared — the same 900px.

It is a **sibling of `.reflection` in the DOM**, and that is load-bearing twice over:
`.reflection` is `overflow: hidden`, and it is the element stage 5's reopen animation
scales up from `COLLAPSED`. A child would be clipped, and would be scaled with the card off
its transform origin. **Never nest it.**

**These are the run's only outbound links**, which is why they are all behind one toggle at
the very end rather than offered alongside the argument: nothing should invite the teacher
out of the tool while the tool is still making its case. Every link opens in a new tab.

The expansion is a **plain conditional render**, the same answer as stage 3's expanding
student list. "Don't collect blanks; it does not restructure" governs `dashboard/`; this is
the tool's own chrome and is *supposed* to grow when asked. Only the caret animates.
