import { describe, expect, it } from "vitest";
import { copy } from "../scenario";
import {
  FOLD_MS,
  HANDOFF_MS,
  HOLD_MS,
  QUESTION_DELAY_MS,
  QUESTION_MS,
  QUESTION_STAGGER_MS,
  OPEN_MS,
  RISE_MS,
  SINK_FADE_MS,
  UNFOLD_MS,
  SINK_MS,
  SINK_VH,
  recentreShift,
  sinkOriginY,
} from "./collapse";

/**
 * The collapse is the one animation in the run that is handed from one stage to
 * another: stage 4 plays it, stage 5 finishes it, and neither can see the other.
 * What holds them together is arithmetic between constants — so the arithmetic
 * is what is pinned here. Nothing else in this file is testable without a
 * browser, and nothing else needs to be.
 */

describe("the handoff", () => {
  it("hands over once the dashboard has gone and the beat is done", () => {
    expect(HANDOFF_MS).toBe(FOLD_MS + SINK_MS + HOLD_MS);
  });

  it("keeps the run's authored pace", () => {
    // 150ms fold and centre, 250ms shrink, ~900ms of empty ground, 300ms open.
    // If one of those is tuned, this is the line that says the pace moved.
    expect([FOLD_MS, SINK_MS, HOLD_MS, OPEN_MS]).toEqual([150, 250, 900, 300]);
    expect(HANDOFF_MS).toBe(1300);
  });

  it("keeps the arrival's, which is the same gesture reversed", () => {
    expect([RISE_MS, UNFOLD_MS]).toEqual([340, 250]);
  });

  it("takes longer to unfold than to fold", () => {
    // The symmetry is in the direction, not the clock. Leaving can be brisk;
    // arriving is the half the teacher has to read, and an arrival quicker than
    // its own exit is what this pace was chosen against.
    expect(UNFOLD_MS).toBeGreaterThan(FOLD_MS);
  });

  it("finishes fading the dashboard out before it hands over", () => {
    // The fade is delayed by its own duration, so it ends inside the sink
    // rather than after it — a dashboard still visible at the handoff would
    // be cut off mid-collapse by the stage swap.
    const fadeEnds = FOLD_MS + SINK_FADE_MS + SINK_FADE_MS;
    expect(fadeEnds).toBeLessThanOrEqual(FOLD_MS + SINK_MS);
  });

  it("starts every question while the card is still opening", () => {
    // The questions are what the card brought with it, not what arrives after
    // it: the last one must be under way before the card has finished opening,
    // and they all finish after it. A shorter open is what would break this.
    //
    // The list's last row is the one that unfolds the questions held back, and
    // it is staggered with them — so the count is the questions plus it, and
    // the last index is the length rather than one less.
    const lastIndex = copy.stage5.reflectionQuestions.length;
    const lastQuestionStarts = QUESTION_DELAY_MS + lastIndex * QUESTION_STAGGER_MS;
    expect(lastQuestionStarts).toBeLessThan(OPEN_MS);
    expect(lastQuestionStarts + QUESTION_MS).toBeGreaterThan(OPEN_MS);
  });
});

describe("sinkOriginY", () => {
  it("puts the origin at the sink point, in the element's own coordinates", () => {
    // An element flush with the top of the viewport: the sink is straight down.
    expect(sinkOriginY(0, 1000)).toBe(820);
    expect(SINK_VH).toBeCloseTo(0.82);
  });

  it("is unmoved by scroll — the sink is a point on the screen", () => {
    // Stage 4 is two screens down and stage 5 is at the top; the two elements
    // have wildly different rects and must still collapse into the same pixel.
    expect(sinkOriginY(-1400, 1000)).toBe(820 + 1400);
    expect(sinkOriginY(240, 1000)).toBe(820 - 240);
  });
});

describe("recentreShift", () => {
  it("centres the dashboard on the wrapper's axis once the panel has gone", () => {
    // The full-width stage 4 grid: 1180 dashboard, 22 gap, 260 panel.
    expect(recentreShift({ left: 100, width: 1180 }, { left: 100, width: 1462 })).toBe(141);
  });

  it("shrinks with the grid rather than assuming the panel's full width", () => {
    expect(recentreShift({ left: 0, width: 700 }, { left: 0, width: 982 })).toBe(141);
    expect(recentreShift({ left: 0, width: 900 }, { left: 0, width: 900 })).toBe(0);
  });
});
