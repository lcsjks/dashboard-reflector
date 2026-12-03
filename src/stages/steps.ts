import type { Comparison } from "../types";

/**
 * Where a card points, in one place.
 *
 * Before this file, stage 3 positioned its callouts with hand-tuned `top` and
 * `right` values in CSS, which is why they read as floating near their subject
 * rather than pointing at it. Positioning is a property of the step, not of a
 * stylesheet — so it is declared here and resolved by `StepCard` against the
 * live layout.
 *
 * This file answers *where*. `script.ts` answers *what runs in what order*, and
 * imports from here. Nothing in the other direction.
 */
export interface StepScene {
  /** Element the card sits beside. `null` centres the card over the dashboard. */
  anchorId: string | null;
  /** Anchor ids to light. Everything else anchored on the dashboard dims. */
  spotlight: readonly string[];
  /**
   * Hold the card in the viewport instead of placing it against the anchor.
   *
   * For a step whose control and its effect are further apart than a screen.
   * Stage 4 makes its control panel sticky for exactly this reason — a switch
   * and the thing it switches off have to be visible together however far the
   * teacher scrolls — and the threshold slider is the same shape: it re-colours
   * all sixteen rows, not the two the card is standing next to.
   *
   * `anchorId` is still required and still read. Only the placement is taken
   * over; the arrival scroll and the spotlight are unaffected.
   */
  sticky?: boolean;
  /**
   * Take the step out of the anchored layout altogether: the dashboard is
   * scaled to fit and framed as one bounded object, and the step's text sits
   * in the space that opens around it rather than over it.
   *
   * For a step that is about the product as a whole. An anchor would make a
   * claim about one part of it, and this is what dimming the rest could only
   * assert — a screen the teacher cannot see the whole of does not read as one
   * thing no matter how far it fades.
   *
   * `anchorId` must be null and `spotlight` empty: nothing is lit because
   * nothing is being singled out. `ContainedShell` renders these, not
   * `StepCard`, so no placement is measured at all.
   */
  contained?: boolean;
}

export const studentAnchor = (id: string) => `student:${id}`;

/**
 * Every anchor id the dashboard actually renders. `StepCard` fails silently
 * when an id has no matching `data-anchor` — the card just falls back to the
 * corner — so `script.test.ts` checks every scene against this set instead.
 * Adding a `useAnchor` call in `dashboard/` means adding its id here.
 */
export const KNOWN_ANCHORS: ReadonlySet<string> = new Set([
  "column:score",
  "column:completion",
  "column:learning-time",
  "panel:access-time",
  "panel:streak",
  "panel:hints",
  "panel:time-per-task",
  "bar:night-start",
  "caption:after-school",
  "caption:night",
]);

/**
 * The panel that carries each comparison's visible difference. Getting this
 * wrong points the teacher at the wrong evidence, which is why `mechanism` was
 * renamed off `timePerTask` when comparison 1 became the score boundary.
 */
const MECHANISM_ANCHOR: Record<Comparison["mechanism"], string> = {
  scoreBoundary: "column:score",
  hints: "panel:hints",
  timing: "panel:access-time",
};

/**
 * Mechanisms whose panel names both students itself. The hints panel lists each
 * one's hint rate and the access-time captions name them by surname, so the
 * panel *is* the comparison — lighting the two rows as well adds no number the
 * teacher cannot already see, and drags the card away from the evidence to a
 * table row half a screen above it.
 *
 * `scoreBoundary` is not in here, and lights the rows and nothing else. Its
 * panel is `column:score`, which is the subject of the synthesis two steps
 * later; tinting all sixteen score cells under a question about two of them
 * made the compare and its reveal look like they were about the column. The
 * rows are the exhibit, so the horizontal highlight is the whole of it.
 */
const PANEL_NAMES_BOTH: ReadonlySet<Comparison["mechanism"]> = new Set(["hints", "timing"]);

/**
 * Where the difference is visible, and nothing else. A pair's compare step and
 * its reveal share this, so the reveal lands on exactly the elements the teacher
 * was looking at when they committed.
 */
export function comparisonScene(comparison: Comparison): StepScene {
  if (PANEL_NAMES_BOTH.has(comparison.mechanism)) {
    const panel = MECHANISM_ANCHOR[comparison.mechanism];
    return { anchorId: panel, spotlight: [panel] };
  }

  return {
    anchorId: studentAnchor(comparison.nudgedId),
    spotlight: [studentAnchor(comparison.nudgedId), studentAnchor(comparison.otherId)],
  };
}

/** The card sits beside `panel`, with the two students' rows lit alongside it. */
export function panelWithRows(panel: string, ...studentIds: string[]): StepScene {
  return { anchorId: panel, spotlight: [panel, ...studentIds.map(studentAnchor)] };
}
