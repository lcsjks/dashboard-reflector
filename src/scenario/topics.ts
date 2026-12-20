import type { TopicResult } from "../types";

/**
 * The class by topic, for stage 4's "By topic, no names" view. Counts of
 * students, never students: there is no mapping from a student to a topic
 * anywhere in the scenario, so the view cannot name anyone even by accident.
 *
 * Each row adds up to the roster. Logarithms is the topic most of the class has
 * not got yet — a need the whole class shares, which a list of sixteen rows
 * sorted by score has no way to show. The names are in `copy.ts`, keyed by id.
 */
export const topics: TopicResult[] = [
  { id: "systems", secure: 9, developing: 5, notYet: 2 },
  { id: "quadratics", secure: 7, developing: 6, notYet: 3 },
  { id: "polynomials", secure: 5, developing: 6, notYet: 5 },
  { id: "exponentials", secure: 6, developing: 7, notYet: 3 },
  { id: "logarithms", secure: 3, developing: 6, notYet: 7 },
];
