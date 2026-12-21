export type Band = "green" | "amber" | "red";

export interface Student {
  id: string;
  name: string;
  initials: string;
  overallScore: number;
  /**
   * The overall score two weeks earlier. Authored, not derived — and never from
   * `nextTestScore`, which is an authoring note the run does not render. Stage 4's
   * individual-progress view compares a student with this rather than with the
   * class.
   */
  previousScore: number;
  courseCompletionPct: number;
  learningTimeMin: number;
  hintsPerTask: number;
  /** Hints per task two weeks earlier, to one decimal. Authored, like `previousScore`. */
  previousHintsPerTask: number;
  avgSecPerTask: number;
  /** 12 values, share of this student's sessions, 2-hour bins 06:00 -> 06:00, summing to 1. */
  activityByBin: number[];
  /** Current run, 0 if it has ended. */
  streakDays: number;
  /** Length of the ended streak, for the alert copy. */
  lastStreakLength: number | null;
  nextTestScore: number;
}

/**
 * The class's overall scores on one topic: lowest, quartiles, median, highest.
 * Class level only. Nothing maps a student to a topic, so what is drawn from this
 * cannot identify anyone by construction.
 */
export interface TopicScoreSummary {
  id: string;
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
}

export interface Thresholds {
  green: number;
  amber: number;
}

export interface Comparison {
  id: string;
  mechanism: "scoreBoundary" | "hints" | "timing";
  /** Rendered on the left, listed first. */
  nudgedId: string;
  otherId: string;
  /**
   * Authored, and deliberately never rendered. No reveal states who was right —
   * that the dashboard cannot tell you is the point, and nothing in the run
   * counts the teacher against it. This is an authoring note, kept so the
   * scenario records which student the pair was built around.
   */
  actuallyBetterId: string;
  vignette: { nudged: string; other: string };
  debrief: string;
}

export interface Session {
  stage: 1 | 2 | 3 | 4 | 5;
  /**
   * 0-2 in stage 1, 0-10 in stage 2, 0-4 in stage 3, 0-1 in stage 4, 0 in stage 5.
   *
   * Stage 3 opens on the completion recommendation. Whether the teacher accepted
   * or rejected it is local to that stage, not session state — the debrief echoes
   * it back one step later and nothing else ever reads it.
   *
   * Stage 4 advances once, from its intro card to the controls, and then stays:
   * the rest of its state is the seven display settings, and those are local to
   * the stage rather than session state — the threshold slider works the same
   * way, and for the same reason.
   */
  subStep: number;
  /**
   * comparisonId -> chosen studentId. Kept for one reason: the reveal step
   * echoes "You picked: ..." back. Nothing counts or scores it.
   */
  choices: Record<string, string>;
}
