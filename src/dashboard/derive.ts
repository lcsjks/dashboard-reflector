import type { Student } from "../types";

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

/** "Three students — Felix B., Mei C. and Yara H. — mostly work late at night." */
export function accessTimeCaption(students: Student[]): string {
  return namedCaption(nightWorkers(students), "mostly work late at night.");
}

/**
 * "Five students — Sofia M., Priya R., Amara O., Ola S. and Ruth A. — do their
 * homework right after school, in the afternoon."
 */
export function afterSchoolCaption(students: Student[]): string {
  return namedCaption(
    afterSchoolWorkers(students),
    "do their homework right after school, in the afternoon.",
  );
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

/**
 * "Streaks just ended for Emil B. (9 days) and Felix B. (4 days). 11 of 16 are
 * on 5 days or more."
 */
export function streakAlert(students: Student[]): string {
  const ended = endedStreaks(students).map(
    (s) => `${firstNameWithInitial(s)} (${s.lastStreakLength} days)`,
  );
  const onStreak = countOnStreak(students, STREAK_ALERT_MIN_DAYS);
  return (
    `Streaks just ended for ${joinWithAnd(ended)}. ` +
    `${onStreak} of ${students.length} are on ${STREAK_ALERT_MIN_DAYS} days or more.`
  );
}

export function classHintAverage(students: Student[]): number {
  const total = students.reduce((sum, s) => sum + s.hintsPerTask, 0);
  return total / students.length;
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

/** 310 -> "5 m 10 s", in the same shape as formatLearningTime. */
export function formatTaskTime(seconds: number): string {
  return `${Math.floor(seconds / 60)} m ${pad2(seconds % 60)} s`;
}

/** Bin 8 -> "22:00–00:00". The day starts at 06:00 and each bin covers two hours. */
export function binLabel(bin: number): string {
  const start = 6 + bin * 2;
  return `${pad2(start % 24)}:00–${pad2((start + 2) % 24)}:00`;
}
