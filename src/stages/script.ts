import type { Comparison, Session } from "../types";
import { comparisons, copy } from "../scenario";
import { comparisonScene, panelWithRows, studentAnchor } from "./steps";
import type { StepScene } from "./steps";

/**
 * What runs, in what order.
 *
 * The pair is the unit. Each of the three pairs runs Compare -> Reveal ->
 * Synthesis, and the class-level mechanism that explains that pair is delivered
 * as its synthesis, while the pair is still on screen. The three exhibits that
 * belong to one argument used to sit in three different stages; putting them
 * next to each other is the whole point of this sequence.
 *
 * This is data, not control flow. The stage components switch on `kind` and
 * render; they do no index arithmetic and know nothing about what comes next.
 */
export type Step =
  | { kind: "intro"; id: string; kicker: string; invitation: string }
  | {
      kind: "compare";
      id: string;
      comparison: Comparison;
      scene: StepScene;
      /** The pair's own question. The three pairs ask three different things,
       *  so it arrives with the step rather than being one constant. */
      question: string;
    }
  | {
      kind: "reveal";
      id: string;
      comparison: Comparison;
      scene: StepScene;
      title: string;
      body: readonly string[];
    }
  | {
      kind: "synthesis";
      id: string;
      scene: StepScene;
      eyebrow?: string;
      title: string;
      subtitle?: string;
      body: readonly string[];
      items?: readonly string[];
      /** Paragraphs after the list. The composite step's point is what the
       *  list does not tell you, which only reads once the list has been read. */
      outro?: readonly string[];
    }
  | { kind: "threshold"; id: string; scene: StepScene }
  /**
   * The platform proposing an action. No scene: the card is a full-screen
   * overlay over the whole product rather than a pointer at one part of it, and
   * like the intro it carries no progress line — the run does not number the
   * moment the platform speaks for itself.
   */
  | { kind: "recommendation"; id: string }
  /**
   * What the teacher just did, named. Carries its own Continue label because it
   * hands off to one named step rather than to whatever comes next.
   */
  | {
      kind: "debrief";
      id: string;
      scene: StepScene;
      eyebrow: string;
      body: readonly string[];
      continueLabel: string;
    };

/**
 * Accept or Reject, on the recommendation. Local to stage 3; nothing scores it.
 *
 * It names the button and nothing else. Whether the teacher also switched the
 * parents notification on is a second axis the debrief reads alongside this one,
 * carried beside it rather than folded into it.
 */
export type Decision = "accepted" | "rejected";

/** A step that points at the dashboard — every kind but the two full-screen ones. */
export type AnchoredStep = Exclude<Step, { kind: "intro" | "recommendation" }>;

/** Every anchored step points somewhere. Saves callers re-narrowing. */
export function sceneOf(step: Step): StepScene | null {
  if (step.kind === "intro" || step.kind === "recommendation") return null;
  return step.scene;
}

/**
 * Whether a step takes a number in the progress line.
 *
 * Two kinds do not. Stage 2's intro sets up three judgments without being one,
 * and stage 3's recommendation is the platform talking rather than a claim the
 * run is making — numbering either would count screens instead of claims.
 */
function isCounted(step: Step): boolean {
  return step.kind !== "intro" && step.kind !== "recommendation";
}

/**
 * "3 of 14" for a card's progress line, or null for a step that carries none.
 *
 * Stages 2 and 3 are one argument and are numbered as one: the three judgments
 * run 1 to 10, the claims about the product run 11 to 14, and the teacher is
 * never told the argument has restarted. Each stage counting its own array is
 * what used to make stage 3 read "1 of 3" straight after "10 of 10".
 *
 * The lookup is by step id against `COUNTED` — declared below both scripts —
 * rather than by index arithmetic here, which is the drift this file exists to
 * prevent. `script.test.ts` pins that every id is unique, which is what makes
 * the lookup safe.
 */
export function progressLabel(steps: readonly Step[], index: number): string | null {
  const step = steps[index];
  if (!step || !isCounted(step)) return null;
  const at = COUNTED.findIndex((s) => s.id === step.id);
  return at < 0 ? null : `${at + 1} of ${COUNTED.length}`;
}

function comparison(id: Comparison["mechanism"]): Comparison {
  const found = comparisons.find((c) => c.id === id);
  if (!found) throw new Error(`no comparison with id ${id}`);
  return found;
}

const scoreBoundary = comparison("scoreBoundary");
const hints = comparison("hints");
const timing = comparison("timing");

const pairs = copy.stage2.pairs;

/**
 * Stage 2. Intro, then three pairs of Compare -> Reveal -> Synthesis.
 *
 * Pair 1 gets two syntheses because the score boundary has two mechanisms
 * behind it — where the line was drawn, and what the number is made of. The
 * other two pairs get one each.
 */
export const STAGE2_STEPS: readonly Step[] = [
  {
    kind: "intro",
    id: "stage2:intro",
    kicker: copy.stage2.kicker,
    invitation: copy.stage2.invitation,
  },

  // Pair 1 — Duarte vs Lindqvist. No vignette: the dashboard's own arithmetic is
  // the story, and inventing a backstory would soften it.
  {
    kind: "compare",
    id: "stage2:compare:scoreBoundary",
    comparison: scoreBoundary,
    scene: comparisonScene(scoreBoundary),
    question: pairs.scoreBoundary.question,
  },
  // Shares the pair's scene: the reveal is about the same two rows the compare
  // asked about, so it rings the same two and no others. No third student is
  // named or ringed anywhere in this pair — Weber sits in the row between them at
  // 76 and is deliberately left unremarked.
  {
    kind: "reveal",
    id: "stage2:reveal:scoreBoundary",
    comparison: scoreBoundary,
    scene: comparisonScene(scoreBoundary),
    title: pairs.scoreBoundary.reveal.title,
    body: pairs.scoreBoundary.reveal.body,
  },
  // The slider, on the pair the teacher just judged. Duarte and Lindqvist sit
  // either side of the green cutoff, so both visibly change category as it moves
  // — Lindqvist joins green at 72, Duarte leaves it at 78 — which is the whole
  // demonstration: nothing about either student has changed.
  //
  // The only sticky card in the run. Every other step is about the thing its
  // card is standing next to; this one re-colours all sixteen rows and re-counts
  // the three bands, so the teacher has to be able to read the whole ranking
  // with the slider still under their hand.
  {
    kind: "threshold",
    id: "stage2:threshold",
    scene: {
      anchorId: studentAnchor("lindqvist"),
      spotlight: [
        studentAnchor("duarte"),
        studentAnchor("lindqvist"),
      ],
      sticky: true,
    },
  },
  {
    kind: "synthesis",
    id: "stage2:composite",
    scene: { anchorId: "column:score", spotlight: ["column:score"] },
    title: pairs.scoreBoundary.composite.title,
    body: pairs.scoreBoundary.composite.body,
    items: pairs.scoreBoundary.composite.items,
    outro: pairs.scoreBoundary.composite.outro,
  },

  // Pair 2 — Salas vs Novak.
  {
    kind: "compare",
    id: "stage2:compare:hints",
    comparison: hints,
    scene: comparisonScene(hints),
    question: pairs.hints.question,
  },
  // The reveal names both rows as well as the panel: its claim is that two
  // students in the same band behave in opposite ways, so the band has to be
  // visible next to the hint rates.
  {
    kind: "reveal",
    id: "stage2:reveal:hints",
    comparison: hints,
    scene: panelWithRows("panel:hints", hints.nudgedId, hints.otherId),
    title: pairs.hints.reveal.title,
    body: pairs.hints.reveal.body,
  },
  {
    kind: "synthesis",
    id: "stage2:marchetti",
    scene: panelWithRows("panel:hints", "marchetti"),
    title: pairs.hints.marchetti.title,
    body: pairs.hints.marchetti.body,
  },

  // Pair 3 — Raman vs Chen.
  {
    kind: "compare",
    id: "stage2:compare:timing",
    comparison: timing,
    scene: comparisonScene(timing),
    question: pairs.timing.question,
  },
  // The reveal quotes both captions, so both have to be lit — the point is
  // that the two sentences are the entire evidence base.
  {
    kind: "reveal",
    id: "stage2:reveal:timing",
    comparison: timing,
    scene: {
      anchorId: "caption:night",
      spotlight: [
        "caption:after-school",
        "caption:night",
        studentAnchor(timing.nudgedId),
        studentAnchor(timing.otherId),
      ],
    },
    title: pairs.timing.reveal.title,
    body: pairs.timing.reveal.body,
  },
  {
    kind: "synthesis",
    id: "stage2:values",
    scene: { anchorId: "bar:night-start", spotlight: ["panel:access-time", "bar:night-start"] },
    title: pairs.timing.values.title,
    body: pairs.timing.values.body,
  },
];

/**
 * Stage 3. The platform proposes an action, and then four claims about the
 * product itself.
 *
 * A Petrov time-on-platform case opened this stage until it was dropped, and
 * the `case` step kind went with it — no step in the run carries a
 * single-student case any more.
 *
 * The stage opens on the recommendation because it is the one thing the run has
 * never shown: the dashboard not describing the class but selecting seven of them
 * by an undocumented cut-point and naming what the teacher should do about it.
 * The debrief that follows names the two decisions inside that — who was picked,
 * and what response was chosen — and then hands off to the measure it was made
 * from, which is the step that was already here.
 *
 * The debrief shares the completion step's scene rather than inventing one. It is
 * about the same column, and pointing somewhere else first would break the handoff
 * its own Continue button promises.
 *
 * The claim step points at a column. The two after it are about the product as
 * a whole, so they carry no anchor and light nothing — they are `contained`
 * instead: the dashboard is shrunk into a frame and the text moves into the
 * space that opens around it. Both used to dim the product to 32% behind a
 * centred card, which asserted the same thing while the teacher was still
 * looking at a screen three screen-heights tall. Containing it shows it.
 *
 * Asking what the week's real events would have to become to appear here only
 * works while the here is still on screen — these questions spent a version
 * living in stage 5, read after the dashboard had gone, and were weaker for it.
 */
export const STAGE3_STEPS: readonly Step[] = [
  { kind: "recommendation", id: "stage3:recommendation" },
  {
    kind: "debrief",
    id: "stage3:recommendation-debrief",
    scene: { anchorId: "column:completion", spotlight: ["column:completion"] },
    eyebrow: copy.stage3.recommendationDebrief.eyebrow,
    body: copy.stage3.recommendationDebrief.body,
    continueLabel: copy.stage3.recommendationDebrief.continueLabel,
  },
  {
    kind: "synthesis",
    id: "stage3:progress",
    scene: { anchorId: "column:completion", spotlight: ["column:completion"] },
    title: copy.stage3.progressBar.title,
    body: copy.stage3.progressBar.body,
  },
  {
    kind: "synthesis",
    id: "stage3:rest-of-week",
    scene: { anchorId: null, spotlight: [], contained: true },
    title: copy.stage3.restOfWeek.title,
    body: copy.stage3.restOfWeek.body,
    items: copy.stage3.restOfWeek.items,
  },
  {
    kind: "synthesis",
    id: "stage3:what-gets-recorded",
    scene: { anchorId: null, spotlight: [], contained: true },
    title: copy.stage3.whatGetsRecorded.title,
    body: copy.stage3.whatGetsRecorded.body,
  },
];

/**
 * Every step that takes a number, in the order the run shows them.
 *
 * Declared after both scripts because it spans them: `progressLabel` reads it at
 * render, never at module load, so the forward reference from the function above
 * is safe.
 */
const COUNTED: readonly Step[] = [...STAGE2_STEPS, ...STAGE3_STEPS].filter(isCounted);

/**
 * How many steps each stage runs.
 *
 * Stages 2 and 3 are as long as their scripts. The other three are deliberately
 * unscripted — stage 1 is a welcome, an intro card and then a dashboard to
 * browse; stage 4 is an intro card and then one screen the teacher stays on for
 * as long as they want to experiment; stage 5 is the close and never advances —
 * so their lengths are declared here rather than derived. Declared next to the
 * scripts either way, so the whole shape of the run is one file.
 */
export const STAGE_LENGTHS: Record<Session["stage"], number> = {
  1: 3,
  2: STAGE2_STEPS.length,
  3: STAGE3_STEPS.length,
  4: 2,
  5: 1,
};
