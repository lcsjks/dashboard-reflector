import type { TopicScoreSummary } from "../types";

/**
 * The class's overall score by topic, for the bars stage 4 opens under the overall
 * score when it shows aggregates only.
 *
 * Authored, like every score here, and not a breakdown of the roster: there is no
 * per-topic score for any student and no mapping from a student to a topic, so
 * nothing drawn from this can name anyone even by accident.
 *
 * Logarithms is the topic most of the class has not got yet — a need the whole
 * class shares, which a list of sixteen rows sorted by score has no way to show.
 * The names are in `copy.ts`, keyed by id.
 */
export const topics: TopicScoreSummary[] = [
  { id: "systems", min: 52, q1: 66, median: 78, q3: 88, max: 98 },
  { id: "quadratics", min: 45, q1: 62, median: 72, q3: 84, max: 96 },
  { id: "polynomials", min: 38, q1: 55, median: 66, q3: 79, max: 94 },
  { id: "exponentials", min: 44, q1: 61, median: 70, q3: 80, max: 95 },
  { id: "logarithms", min: 30, q1: 50, median: 61, q3: 72, max: 90 },
];
