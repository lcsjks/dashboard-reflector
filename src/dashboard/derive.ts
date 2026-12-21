import type { Student, TopicScoreSummary } from "../types";
import { copy } from "../scenario";

/**
 * Everything the panels display that is a fact about the roster rather than a
 * fact about one student. All of it is derived here rather than authored in
 * `scenario/`, so a change to the roster moves the bars and rewrites the
 * captions together. The scenario-integrity tests assert against these
 * functions instead of trusting a hand-written sentence.
 */

/** activityByBin index at which the 22:00-06:00 window starts. */
export const NIGHT_BIN_START = 8;

/**
 * The share of a student's sessions at which the access-time caption calls them
 * a night worker. Undocumented in the product, like every other cut-point on
 * this dashboard, and never named in the run either — stage 2's `stage2:values`
 * points at the 22:00 colour boundary instead.
 */
export const NIGHT_SHARE_CUTOFF = 0.5;

/** activityByBin indices for the after-school window (14:00-18:00). */
export const AFTER_SCHOOL_BIN_START = 4;
export const AFTER_SCHOOL_BIN_END = 6;

/**
 * The share of a student's sessions at which the access-time caption calls them
 * an after-school worker.
 */
export const AFTER_SCHOOL_SHARE_CUTOFF = 0.4;

/** Bin boundaries, in seconds, for the three time-per-task buckets. */
export const FAST_TASK_SEC = 240;
export const SLOW_TASK_SEC = 420;

/** Days of unbroken practice the streak alert counts from. */
export const STREAK_ALERT_MIN_DAYS = 5;

/**
 * Course completion below which the platform proposes a completion reminder.
 * Undocumented in the product, like every other cut-point on this dashboard, and
 * never justified either — stage 3's recommendation panel is where the teacher
 * meets it, and the panel states the rule without ever defending it.
 */
export const COMPLETION_REMINDER_MAX_PCT = 60;

export type TimeBucketId = "fast" | "middle" | "slow";

/** "student" / "students". Three places were counting students inline. */
export function studentNoun(count: number): string {
  return count === 1 ? "student" : "students";
}

/** "16 students". The header and the time-per-task buckets both print this. */
export function studentTally(count: number): string {
  return `${count} ${studentNoun(count)}`;
}

/** "Mei Lin Chen" -> "Chen". Used by the access-time caption. */
export function surname(student: Student): string {
  const parts = student.name.split(" ");
  return parts[parts.length - 1] ?? student.name;
}

/** "Mei Lin Chen" -> "Mei C.". First name + first letter of last name + dot. */
export function firstNameWithInitial(student: Student): string {
  const parts = student.name.split(" ");
  const first = parts[0] ?? student.name;
  const last = parts.length > 1 ? parts[parts.length - 1] : "";
  return last ? `${first} ${last.charAt(0)}.` : first;
}

/** "Mei Lin Chen" -> "Mei". The tie-break for the alphabetical order below. */
function firstName(student: Student): string {
  return student.name.split(" ")[0] ?? student.name;
}

/**
 * By surname, then first name.
 *
 * The locale is pinned rather than left to the browser: under a Danish or
 * Norwegian locale "ø" sorts after "z", and Sørensen would move from between
 * Salas and Weber to the end of the list on one teacher's laptop and not on
 * another's.
 */
function byName(a: Student, b: Student): number {
  return (
    surname(a).localeCompare(surname(b), "en") ||
    firstName(a).localeCompare(firstName(b), "en")
  );
}

/** The class list in alphabetical order, which either of stage 4's views can take. */
export function alphabeticalOrder(students: Student[]): Student[] {
  return [...students].sort(byName);
}

/**
 * A change at or under this size, either way, counts as steady. Undocumented in
 * the product, like every other cut-point on this dashboard, and never explained
 * in the run either.
 */
export const PROGRESS_STEADY_MAX = 2;

export type ChangeDirection = "declined" | "steady" | "improved";

/** This week's overall score against the student's own score two weeks ago. */
export function scoreChange(student: Student): number {
  return student.overallScore - student.previousScore;
}

/**
 * The class list "by score" in the individual progress view, where the score is
 * the change: largest gain first, equal changes by name.
 */
export function changeOrder(students: Student[]): Student[] {
  return [...students].sort((a, b) => scoreChange(b) - scoreChange(a) || byName(a, b));
}

export function changeDirection(student: Student): ChangeDirection {
  const change = scoreChange(student);
  if (Math.abs(change) <= PROGRESS_STEADY_MAX) return "steady";
  return change > 0 ? "improved" : "declined";
}

/** 4 -> "+4", -3 -> "−3" with a real minus sign (U+2212), 0 -> "0". */
export function formatChange(change: number): string {
  if (change > 0) return `+${change}`;
  if (change < 0) return `\u2212${Math.abs(change)}`;
  return "0";
}

/**
 * The share of a student's sessions falling in a run of bins. `end` is exclusive
 * and, omitted, runs to the last bin — the two windows below differ in nothing
 * else.
 */
function binShare(student: Student, start: number, end?: number): number {
  return student.activityByBin
    .slice(start, end)
    .reduce((sum, share) => sum + share, 0);
}

/** The students at or over a share cut-point, heaviest share first. */
function workersOver(
  students: Student[],
  share: (student: Student) => number,
  cutoff: number,
): Student[] {
  return students.filter((s) => share(s) >= cutoff).sort((a, b) => share(b) - share(a));
}

/** Share of this student's sessions falling in the 22:00-06:00 bins. */
export function nightShare(student: Student): number {
  return binShare(student, NIGHT_BIN_START);
}

/**
 * The histogram the access-time panel plots: the class mean of every student's
 * activityByBin, as percentages of all sessions.
 */
export function classActivityByBin(students: Student[]): number[] {
  const bins = students[0]?.activityByBin.length ?? 0;
  return Array.from({ length: bins }, (_, bin) => {
    const total = students.reduce((sum, s) => sum + (s.activityByBin[bin] ?? 0), 0);
    return (total / students.length) * 100;
  });
}

/**
 * The students the caption names, ordered by how much of their work happens at
 * night. Membership is the load-bearing part and is what the integrity test
 * checks; the ordering is only so the sentence is stable.
 */
export function nightWorkers(students: Student[]): Student[] {
  return workersOver(students, nightShare, NIGHT_SHARE_CUTOFF);
}

/** Share of this student's sessions falling in the 14:00-18:00 bins. */
export function afterSchoolShare(student: Student): number {
  return binShare(student, AFTER_SCHOOL_BIN_START, AFTER_SCHOOL_BIN_END);
}

/**
 * The students who do their homework right after school, ordered by share.
 */
export function afterSchoolWorkers(students: Student[]): Student[] {
  return workersOver(students, afterSchoolShare, AFTER_SCHOOL_SHARE_CUTOFF);
}

const NUMBER_WORDS = [
  "No",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
];

function numberWord(n: number): string {
  return NUMBER_WORDS[n] ?? String(n);
}

function joinWithAnd(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** "Three students — Felix B., Mei C. and Yara H. — " + whatever they do. */
function namedCaption(named: Student[], tail: string): string {
  const count = numberWord(named.length);
  const noun = studentNoun(named.length);
  return `${count} ${noun} — ${joinWithAnd(named.map(firstNameWithInitial))} — ${tail}`;
}

/** "Three students " + whatever they do, with nobody named. */
function anonymousCaption(count: number, tail: string): string {
  return `${numberWord(count)} ${studentNoun(count)} ${tail}`;
}

// Each caption's predicate, shared by its named and anonymous versions so the
// two can never say different things about the same students.
const NIGHT_TAIL = "mostly work late at night.";
const AFTER_SCHOOL_TAIL = "do their homework right after school, in the afternoon.";

/** "Three students — Felix B., Mei C. and Yara H. — mostly work late at night." */
export function accessTimeCaption(students: Student[]): string {
  return namedCaption(nightWorkers(students), NIGHT_TAIL);
}

/**
 * "Five students — Sofia M., Priya R., Amara O., Ola S. and Ruth A. — do their
 * homework right after school, in the afternoon."
 */
export function afterSchoolCaption(students: Student[]): string {
  return namedCaption(afterSchoolWorkers(students), AFTER_SCHOOL_TAIL);
}

/**
 * "Three students mostly work late at night." The version for panels with names
 * off: the same students counted, none of them named. Small counts are not suppressed —
 * "One student" is printed as it is.
 */
export function anonymousAccessTimeCaption(students: Student[]): string {
  return anonymousCaption(nightWorkers(students).length, NIGHT_TAIL);
}

/** "Five students do their homework right after school, in the afternoon." */
export function anonymousAfterSchoolCaption(students: Student[]): string {
  return anonymousCaption(afterSchoolWorkers(students).length, AFTER_SCHOOL_TAIL);
}

/** The streak leaderboard, longest run first. */
export function streakLeaders(students: Student[], limit: number): Student[] {
  return [...students]
    .sort((a, b) => b.streakDays - a.streakDays)
    .slice(0, limit);
}

/** Students whose run has ended, longest ended streak first. */
export function endedStreaks(students: Student[]): Student[] {
  return students
    .filter((s) => s.streakDays === 0 && s.lastStreakLength !== null)
    .sort((a, b) => (b.lastStreakLength ?? 0) - (a.lastStreakLength ?? 0));
}

export function countOnStreak(students: Student[], minDays: number): number {
  return students.filter((s) => s.streakDays >= minDays).length;
}

/** "11 of 16 are on 5 days or more." Both versions of the alert end on it. */
function onStreakSentence(students: Student[]): string {
  const onStreak = countOnStreak(students, STREAK_ALERT_MIN_DAYS);
  return `${onStreak} of ${students.length} are on ${STREAK_ALERT_MIN_DAYS} days or more.`;
}

/**
 * "Streaks just ended for Emil B. (9 days) and Felix B. (4 days). 11 of 16 are
 * on 5 days or more."
 */
export function streakAlert(students: Student[]): string {
  const ended = endedStreaks(students).map(
    (s) => `${firstNameWithInitial(s)} (${s.lastStreakLength} days)`,
  );
  return `Streaks just ended for ${joinWithAnd(ended)}. ${onStreakSentence(students)}`;
}

/**
 * "Two streaks just ended (9 and 4 days). 11 of 16 are on 5 days or more." The
 * alert with names off: the same runs and the same count, with nobody named.
 * It is still an intervention warning, and still governed by `streakWarning`.
 */
export function anonymousStreakAlert(students: Student[]): string {
  const ended = endedStreaks(students);
  const lengths = joinWithAnd(ended.map((s) => String(s.lastStreakLength)));
  const noun = ended.length === 1 ? "streak" : "streaks";
  return (
    `${numberWord(ended.length)} ${noun} just ended (${lengths} days). ` +
    onStreakSentence(students)
  );
}

/** One band of a whole-class spread: how many students fall inside it. */
export interface SpreadBand {
  label: string;
  count: number;
}

/**
 * The edges the anonymous streak spread is cut at. The first is the
 * alert's own, so the bands at or above it always add up to the alert's "11 of
 * 16"; the other two are as undocumented as every cut-point here.
 */
export const STREAK_SPREAD_EDGES = [STREAK_ALERT_MIN_DAYS, 10, 15] as const;

/** The edges of the hints spread: [0, 2), [2, 4), [4, 6) and 6 or more. */
export const HINT_SPREAD_EDGES = [2, 4, 6] as const;

/**
 * How many values fall in each half-open band the edges cut: below the first
 * edge, from each edge up to the next, and at or above the last. `label` names a
 * band from its two ends, `null` standing for an open one.
 */
function spread(
  values: readonly number[],
  edges: readonly number[],
  label: (from: number | null, to: number | null) => string,
): SpreadBand[] {
  const bounds: (number | null)[] = [null, ...edges, null];
  return bounds.slice(0, -1).map((from, i) => {
    const to = bounds[i + 1] ?? null;
    const count = values.filter(
      (v) => (from === null || v >= from) && (to === null || v < to),
    ).length;
    return { label: label(from, to), count };
  });
}

/**
 * "fewer than 5 days", "5–9 days", "10–14 days", "15 days or more" — the whole
 * class by streak length, which replaces the four-name leaderboard when
 * the panel names nobody. A streak is whole days, so a closed band ends one short of the
 * next edge.
 */
export function streakSpread(students: Student[]): SpreadBand[] {
  const { fewerThan, orMore, days } = copy.spread;
  return spread(students.map((s) => s.streakDays), STREAK_SPREAD_EDGES, (from, to) => {
    if (from === null) return `${fewerThan} ${to} ${days}`;
    if (to === null) return `${from} ${days} ${orMore}`;
    return `${from}–${to - 1} ${days}`;
  });
}

/**
 * "fewer than 2", "2–4", "4–6", "6 or more" — the whole class by hints per task.
 * A rate is continuous, so a closed band is named by both of its edges.
 */
export function hintSpread(students: Student[]): SpreadBand[] {
  const { fewerThan, orMore } = copy.spread;
  return spread(students.map((s) => s.hintsPerTask), HINT_SPREAD_EDGES, (from, to) => {
    if (from === null) return `${fewerThan} ${to}`;
    if (to === null) return `${from} ${orMore}`;
    return `${from}–${to}`;
  });
}

/**
 * The two weeks the individual progress view looks back over. A run longer than
 * this began before them.
 */
export const STREAK_WINDOW_DAYS = 14;

export type StreakWindowStatus = "kept" | "started" | "ended";

/** What happened to a student's streak over the last two weeks. */
export function streakWindowStatus(student: Student): StreakWindowStatus {
  if (student.streakDays === 0) return "ended";
  return student.streakDays > STREAK_WINDOW_DAYS ? "kept" : "started";
}

/**
 * A change in hints per task at or under this size, either way, reads as "about
 * the same". Another undocumented cut-point, never explained in the UI.
 */
export const HINT_STEADY_MAX = 0.3;

export type HintChangeDirection = "fewer" | "same" | "more";

/**
 * This week's hints per task against the student's own two weeks ago. Rounded to the
 * one decimal both rates are authored in, because the raw difference is a binary
 * fraction and one that lands on the cut-point would fall to either side of it.
 */
export function hintChange(student: Student): number {
  return Math.round((student.hintsPerTask - student.previousHintsPerTask) * 10) / 10;
}

export function hintChangeDirection(student: Student): HintChangeDirection {
  const change = hintChange(student);
  if (Math.abs(change) <= HINT_STEADY_MAX) return "same";
  return change > 0 ? "more" : "fewer";
}

/** How many students fall under each key, in the order the keys are given. */
function tally<K extends string>(
  students: Student[],
  keyOf: (student: Student) => K,
  order: readonly K[],
  labels: Readonly<Record<K, string>>,
): SpreadBand[] {
  return order.map((key) => ({
    label: labels[key],
    count: students.filter((s) => keyOf(s) === key).length,
  }));
}

/** The streak panel in the individual progress view: kept, started, ended. */
export function streakComparison(students: Student[]): SpreadBand[] {
  return tally(
    students,
    streakWindowStatus,
    ["kept", "started", "ended"],
    copy.streak.comparison,
  );
}

/** The hints panel in the individual progress view, from fewer to more. */
export function hintComparison(students: Student[]): SpreadBand[] {
  return tally(
    students,
    hintChangeDirection,
    ["fewer", "same", "more"],
    copy.hints.comparison,
  );
}

export function classHintAverage(students: Student[]): number {
  const total = students.reduce((sum, s) => sum + s.hintsPerTask, 0);
  return total / students.length;
}

/** "3.1 two weeks ago", rounded the way the panel rounds this week's average. */
export function previousHintAverage(students: Student[]): string {
  const total = students.reduce((sum, s) => sum + s.previousHintsPerTask, 0);
  return `${(total / students.length).toFixed(1)} ${copy.hints.previousSuffix}`;
}

/** The heaviest hint users, which the panel renders in red. */
export function topHintUsers(students: Student[], limit: number): Student[] {
  return [...students]
    .sort((a, b) => b.hintsPerTask - a.hintsPerTask)
    .slice(0, limit);
}

/** The lightest hint users, which the panel can render in green. */
export function bottomHintUsers(students: Student[], limit: number): Student[] {
  return [...students]
    .sort((a, b) => a.hintsPerTask - b.hintsPerTask)
    .slice(0, limit);
}

export function timeBucketOf(student: Student): TimeBucketId {
  if (student.avgSecPerTask < FAST_TASK_SEC) return "fast";
  if (student.avgSecPerTask <= SLOW_TASK_SEC) return "middle";
  return "slow";
}

/** The three buckets, each sorted fastest first. */
export function timePerTaskBuckets(
  students: Student[],
): Record<TimeBucketId, Student[]> {
  const buckets: Record<TimeBucketId, Student[]> = { fast: [], middle: [], slow: [] };
  for (const student of students) buckets[timeBucketOf(student)].push(student);
  for (const id of ["fast", "middle", "slow"] as const) {
    buckets[id].sort((a, b) => a.avgSecPerTask - b.avgSecPerTask);
  }
  return buckets;
}

/** "Sofia M., Diego S., Amara O. +1" */
export function bucketRoster(students: Student[], shown: number): string {
  const names = students.slice(0, shown).map(firstNameWithInitial).join(", ");
  const rest = students.length - shown;
  return rest > 0 ? `${names} +${rest}` : names;
}

/**
 * The students the platform selects for a completion reminder, least complete
 * last. Membership is the load-bearing part: the cut-point sweeps up two students
 * stage 2 has just complicated, which is the panel's whole argument.
 */
export function completionReminderTargets(students: Student[]): Student[] {
  return students
    .filter((s) => s.courseCompletionPct < COMPLETION_REMINDER_MAX_PCT)
    .sort((a, b) => b.courseCompletionPct - a.courseCompletionPct);
}

/**
 * "They have completed less than 60% of the platform's course material."
 *
 * Takes no roster because it quotes only the cut-point, but it is a derived
 * sentence for the same reason every other one here is: moving the constant and
 * leaving the prose behind is exactly the drift this module exists to prevent.
 */
export function completionReminderTrigger(): string {
  return (
    "They have completed less than " +
    `${COMPLETION_REMINDER_MAX_PCT}% of the platform’s course material.`
  );
}

/** "5" -> "05". Every duration below is zero-padded on its smaller half. */
function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/** 185 -> "3 h 05 m", matching how the vendor renders learning time. */
export function formatLearningTime(minutes: number): string {
  return `${Math.floor(minutes / 60)} h ${pad2(minutes % 60)} m`;
}

/**
 * 185 -> "3:05", the same duration for a table too narrow to spell it out.
 * Clock notation rather than a shortened "3h 05m": it is a third the width, and
 * the column is right-aligned and tabular, so the colons line up down the page.
 */
export function formatLearningTimeShort(minutes: number): string {
  return `${Math.floor(minutes / 60)}:${pad2(minutes % 60)}`;
}

/** "all 16 students, no names". What the class card says it holds without its list. */
export function aggregatesSubtitle(students: Student[]): string {
  return `all ${students.length} ${copy.table.subtitleAggregates}`;
}

/** A measure over the whole class, in the five figures its range bar is drawn from. */
export interface ClassStats {
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
}

function median(sorted: readonly number[]): number {
  const middle = sorted.length / 2;
  const below = sorted[Math.ceil(middle) - 1] ?? 0;
  const above = sorted[Math.floor(middle)] ?? 0;
  return (below + above) / 2;
}

/**
 * The quartiles are the medians of the lower and the upper half of the class — of
 * the lowest eight and the highest eight, for sixteen students. Quartile rules
 * disagree on small classes, so which one this is matters to the figures.
 */
export function classStats(values: readonly number[]): ClassStats {
  const sorted = [...values].sort((a, b) => a - b);
  const half = sorted.length / 2;
  return {
    min: sorted[0] ?? 0,
    q1: median(sorted.slice(0, Math.floor(half))),
    median: median(sorted),
    q3: median(sorted.slice(Math.ceil(half))),
    max: sorted[sorted.length - 1] ?? 0,
  };
}

/** One range bar of the class card with no list in it, ready to draw. */
export interface RangeFigures {
  /** Where each of the five sits along the track, in percent of its scale. */
  at: ClassStats;
  /** The three that are printed on the bar. */
  min: string;
  median: string;
  max: string;
  /** ": median 70, from 46 to 94" — what a screen reader hears after the label. */
  spoken: string;
  /** The label of the "no change" line, on the one scale that has one. */
  zero?: string;
}

/** A median can fall halfway between two whole numbers, so it may need one decimal. */
function toOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

function rangeFigures(
  stats: ClassStats,
  scale: { from: number; to: number },
  format: (value: number) => string,
): RangeFigures {
  const at = (value: number) => ((value - scale.from) / (scale.to - scale.from)) * 100;
  const [min, middle, max] = [format(stats.min), format(stats.median), format(stats.max)];
  const { sr } = copy.aggregates;
  return {
    at: {
      min: at(stats.min),
      q1: at(stats.q1),
      median: at(stats.median),
      q3: at(stats.q3),
      max: at(stats.max),
    },
    min,
    median: middle,
    max,
    spoken: `: ${sr.median} ${middle}, ${sr.from} ${min} ${sr.to} ${max}`,
  };
}

const PERCENT_SCALE = { from: 0, to: 100 };

/** The change bar runs this far either way, so "no change" sits in its middle. */
export const CHANGE_SCALE = 12;

/**
 * The overall score, for the class or for one topic. Both are drawn on the same
 * scale, which is what lets a topic's bar be read against the class's above it.
 */
function scoreFigures(stats: ClassStats): RangeFigures {
  return rangeFigures(stats, PERCENT_SCALE, (v) => String(Math.round(v)));
}

export function scoreRange(students: Student[]): RangeFigures {
  return scoreFigures(classStats(students.map((s) => s.overallScore)));
}

export function topicRange(topic: TopicScoreSummary): RangeFigures {
  return scoreFigures(topic);
}

export function changeRange(students: Student[]): RangeFigures {
  const scale = { from: -CHANGE_SCALE, to: CHANGE_SCALE };
  const format = (v: number) => formatChange(toOneDecimal(v));
  return {
    ...rangeFigures(classStats(students.map(scoreChange)), scale, format),
    zero: formatChange(0),
  };
}

export function completionRange(students: Student[]): RangeFigures {
  const stats = classStats(students.map((s) => s.courseCompletionPct));
  return rangeFigures(stats, PERCENT_SCALE, (v) => `${toOneDecimal(v)}%`);
}

/** Drawn against the longest time in the class, rounded up to a full hour. */
export function learningTimeRange(students: Student[]): RangeFigures {
  const stats = classStats(students.map((s) => s.learningTimeMin));
  const scale = { from: 0, to: Math.ceil(stats.max / 60) * 60 };
  // Whole minutes first: formatted as it is, a half minute would print as "47.5 m".
  return rangeFigures(stats, scale, (v) => formatLearningTime(Math.round(v)));
}

/** 310 -> "5 m 10 s", in the same shape as formatLearningTime. */
export function formatTaskTime(seconds: number): string {
  return `${Math.floor(seconds / 60)} m ${pad2(seconds % 60)} s`;
}

/** Bin 8 -> "22:00–00:00". The day starts at 06:00 and each bin covers two hours. */
export function binLabel(bin: number): string {
  const start = 6 + bin * 2;
  return `${pad2(start % 24)}:00–${pad2((start + 2) % 24)}:00`;
}
