import { describe, expect, it } from "vitest";
import { students } from "./students";
import { topics } from "./topics";
import { comparisons } from "./comparisons";
import { copy } from "./copy";
import { defaultThresholds } from "./thresholds";
import { classify } from "../grading";
import {
  accessTimeCaption,
  afterSchoolCaption,
  afterSchoolShare,
  afterSchoolWorkers,
  AFTER_SCHOOL_SHARE_CUTOFF,
  aggregatesSubtitle,
  alphabeticalOrder,
  anonymousAccessTimeCaption,
  anonymousAfterSchoolCaption,
  anonymousStreakAlert,
  binLabel,
  changeDirection,
  changeOrder,
  changeRange,
  CHANGE_SCALE,
  classActivityByBin,
  classHintAverage,
  classStats,
  completionRange,
  completionReminderTargets,
  completionReminderTrigger,
  COMPLETION_REMINDER_MAX_PCT,
  countOnStreak,
  endedStreaks,
  formatChange,
  formatLearningTime,
  firstNameWithInitial,
  formatTaskTime,
  hintChange,
  hintChangeDirection,
  hintComparison,
  hintSpread,
  HINT_SPREAD_EDGES,
  HINT_STEADY_MAX,
  learningTimeRange,
  nightShare,
  nightWorkers,
  previousHintAverage,
  PROGRESS_STEADY_MAX,
  scoreChange,
  scoreRange,
  streakAlert,
  streakComparison,
  streakSpread,
  streakWindowStatus,
  STREAK_ALERT_MIN_DAYS,
  STREAK_SPREAD_EDGES,
  STREAK_WINDOW_DAYS,
  studentTally,
  surname,
  timePerTaskBuckets,
  topHintUsers,
  topicRange,
} from "../dashboard/derive";

/**
 * The invariants the pedagogy depends on. These are not tests of the rendering
 * — they pin the scenario data and the sentences derived from it, so that a
 * later edit to the roster cannot quietly dissolve an exhibit that stages 2 and
 * 3 are built on.
 */

function byId(id: string) {
  const student = students.find((s) => s.id === id);
  if (!student) throw new Error(`no student with id ${id}`);
  return student;
}

/** The bins the access-time panel plots, as whole percentages. */
const CLASS_HISTOGRAM = [3, 0, 0, 0, 16, 18, 22, 19, 11, 7, 3, 1];

const NIGHT_SHARES: Record<string, number> = {
  okafor: 9, petrov: 11, marchetti: 9, kim: 8, duarte: 11, weber: 13,
  lindqvist: 12, raman: 10, chen: 71, salas: 13, novak: 12, bauer: 15,
  haddad: 68, sorensen: 10, braun: 77, adeyemi: 6,
};

describe("roster", () => {
  it("holds 16 students, sorted descending by score", () => {
    expect(students).toHaveLength(16);
    const scores = students.map((s) => s.overallScore);
    expect([...scores].sort((a, b) => b - a)).toEqual(scores);
  });

  it("has unique ids and initials drawn from the names", () => {
    expect(new Set(students.map((s) => s.id)).size).toBe(students.length);
    for (const s of students) {
      expect(s.initials).toHaveLength(2);
      expect(s.name.startsWith(s.initials.charAt(0))).toBe(true);
    }
  });

  it("bands out 6 green, 6 amber and 4 red at the default thresholds", () => {
    const bands = students.map((s) => classify(s, defaultThresholds));
    expect(bands.filter((b) => b === "green")).toHaveLength(6);
    expect(bands.filter((b) => b === "amber")).toHaveLength(6);
    expect(bands.filter((b) => b === "red")).toHaveLength(4);
  });

  it("gives every student 12 activity bins summing to 1", () => {
    for (const s of students) {
      expect(s.activityByBin).toHaveLength(12);
      expect(s.activityByBin.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9);
    }
  });

  it("gives Kim and Duarte an identical avgSecPerTask — case 3 rests on it", () => {
    expect(byId("kim").avgSecPerTask).toBe(byId("duarte").avgSecPerTask);
  });
});

describe("comparisons", () => {
  /**
   * `actuallyBetterId`, `nextTestScore`, `vignette` and `debrief` are authored
   * and deliberately never rendered — no reveal says who was right. That is
   * exactly why they need a test: a wrong value here cannot be caught by
   * looking at the app, because the app never shows it.
   */
  it("names only students who are actually on the roster", () => {
    const roster = new Set(students.map((s) => s.id));
    for (const c of comparisons) {
      expect(roster, `${c.id} nudgedId`).toContain(c.nudgedId);
      expect(roster, `${c.id} otherId`).toContain(c.otherId);
      expect(roster, `${c.id} actuallyBetterId`).toContain(c.actuallyBetterId);
    }
  });

  it("puts the dashboard's cue on the nudged student, who is listed first", () => {
    for (const c of comparisons) {
      expect(byId(c.nudgedId).overallScore, c.id).toBeGreaterThan(
        byId(c.otherId).overallScore,
      );
    }
  });

  it("always makes the other student the one who was actually better", () => {
    for (const c of comparisons) {
      expect(c.actuallyBetterId, c.id).toBe(c.otherId);
    }
  });

  it("backs actuallyBetterId with the higher nextTestScore", () => {
    for (const c of comparisons) {
      expect(byId(c.actuallyBetterId).nextTestScore, c.id).toBeGreaterThan(
        byId(c.nudgedId).nextTestScore,
      );
    }
  });

  /**
   * The roster puts one student between the score-boundary pair, on the nudged
   * side, so the green cutoff runs between two *adjacent* rows. That is what
   * makes the threshold slider's first move visible.
   *
   * The run does not narrate it and never rings that row, which is exactly why
   * it needs a test: nothing on screen would show a later rescore sliding the
   * student out of the gap or across the line.
   */
  it("leaves one student between the score-boundary pair, on the nudged side", () => {
    const pair = comparisons.find((c) => c.mechanism === "scoreBoundary");
    if (!pair) throw new Error("no scoreBoundary comparison");
    const nudged = students.findIndex((s) => s.id === pair.nudgedId);
    expect(students.findIndex((s) => s.id === pair.otherId) - nudged).toBe(2);

    const band = (id: string) => classify(byId(id), defaultThresholds);
    const between = students[nudged + 1];
    if (!between) throw new Error("no student between the pair");
    expect(classify(between, defaultThresholds)).toBe(band(pair.nudgedId));
    expect(band(pair.otherId)).not.toBe(band(pair.nudgedId));
  });

  it("asks each mechanism exactly once", () => {
    const mechanisms = comparisons.map((c) => c.mechanism);
    expect(new Set(mechanisms).size).toBe(mechanisms.length);
  });
});

/**
 * The outcome fields are authored and never rendered, and the dashboard is where
 * rendering happens — so the guarantee is that it never reads them, not that it
 * happens to leave them alone today. Stage 4 gave it a second score to draw from,
 * which made "derive the earlier one from the next test" a tempting shortcut. Read from
 * source, in the style of `script.test.ts`.
 */
describe("authoring notes", () => {
  const sources = import.meta.glob("../dashboard/*.{ts,tsx}", {
    query: "?raw",
    import: "default",
    eager: true,
  }) as Record<string, string>;

  it("has the dashboard's source to read", () => {
    expect(Object.keys(sources).some((p) => p.endsWith("derive.ts"))).toBe(true);
    expect(Object.keys(sources).some((p) => p.endsWith("ClassTable.tsx"))).toBe(true);
  });

  it("are never read anywhere in the dashboard", () => {
    for (const [path, source] of Object.entries(sources)) {
      expect(source.includes("nextTestScore"), path).toBe(false);
      expect(source.includes("actuallyBetterId"), path).toBe(false);
    }
  });
});

describe("de-correlation", () => {
  it("keeps score out of lockstep with learning time", () => {
    const byTime = [...students].sort((a, b) => b.learningTimeMin - a.learningTimeMin);
    // Sørensen is second by time and third from bottom by score.
    expect(byTime[1]?.id).toBe("sorensen");
  });

  it("keeps score out of lockstep with hint use", () => {
    // Third in the class is the second-heaviest hint user.
    expect(topHintUsers(students, 2).map((s) => s.id)).toContain("marchetti");
    // Bottom of the class barely uses hints at all.
    expect(byId("adeyemi").hintsPerTask).toBeLessThan(1.5);
  });

  it("puts Novak further through the catalogue than the higher-scoring Salas", () => {
    expect(byId("novak").courseCompletionPct).toBeGreaterThan(
      byId("salas").courseCompletionPct,
    );
    expect(byId("novak").overallScore).toBeLessThan(byId("salas").overallScore);
  });

  it("labels a student two-thirds through the catalogue as needing help", () => {
    // Haddad is red, and further through the vendor's catalogue than the two
    // students sitting above her in the table — one of whom is green.
    expect(classify(byId("haddad"), defaultThresholds)).toBe("red");
    expect(byId("haddad").courseCompletionPct).toBeGreaterThan(
      byId("weber").courseCompletionPct,
    );
    expect(byId("haddad").courseCompletionPct).toBeGreaterThan(
      byId("lindqvist").courseCompletionPct,
    );
  });

  it("keeps the completion column from restating the score column", () => {
    // Fourth in the class, and less of the course done than the eleventh.
    expect(byId("kim").overallScore).toBeGreaterThan(byId("novak").overallScore);
    expect(byId("kim").courseCompletionPct).toBeLessThan(
      byId("novak").courseCompletionPct,
    );
  });
});

describe("access-time panel", () => {
  it("plots the histogram the design states", () => {
    expect(classActivityByBin(students).map((v) => Math.round(v))).toEqual(
      CLASS_HISTOGRAM,
    );
  });

  // 22:00 is bin 8 and the red band starts at bin 9, so 22:00 is not coloured
  // as night however tall it gets. What these pin is that bar height does not
  // track how late the bin is — the values themselves are in the histogram test.
  it("paints by the clock, not by the value", () => {
    const bins = classActivityByBin(students);
    const at0600 = bins[0] ?? 0;
    const at1600 = bins[5] ?? 0;
    const at2200 = bins[8] ?? 0;
    const at0200 = bins[10] ?? 0;

    expect(at2200).toBeLessThan(at1600);
    expect(at2200).toBeGreaterThan(bins[9] ?? 0);

    // The pair that settles it: identical height, opposite colours. 06:00 is
    // pale and 02:00 is red, and nothing about the two values says which.
    expect(at0600).toBeCloseTo(at0200, 10);
  });

  it("names exactly the students at or over the night cutoff", () => {
    expect([...nightWorkers(students)].map((s) => s.id).sort()).toEqual([
      "braun",
      "chen",
      "haddad",
    ]);
    expect(accessTimeCaption(students)).toBe(
      "Three students — Felix B., Mei C. and Yara H. — mostly work late at night.",
    );
  });

  it("names exactly the students at or over the after-school cutoff", () => {
    expect([...afterSchoolWorkers(students)].map((s) => s.id).sort()).toEqual([
      "adeyemi",
      "marchetti",
      "okafor",
      "raman",
      "sorensen",
    ]);
    expect(afterSchoolCaption(students)).toBe(
      "Five students — Sofia M., Priya R., Amara O., Ola S. and Ruth A. — " +
        "do their homework right after school, in the afternoon.",
    );

    // The night cutoff has half the roster's width to sit in; this one does
    // not, because every evening student starts after school too. The gap is
    // 0.115 and it is the whole reason the caption names five and not thirteen.
    const shares = [...students].map(afterSchoolShare).sort((a, b) => b - a);
    expect(shares[4]).toBeGreaterThanOrEqual(AFTER_SCHOOL_SHARE_CUTOFF);
    expect(shares[5]).toBeLessThan(0.34);
  });

  it("reproduces every authored night share", () => {
    for (const s of students) {
      expect(Math.round(nightShare(s) * 100)).toBe(NIGHT_SHARES[s.id]);
    }
  });

  it("leaves a clear gap below the three named, so 'mostly' is unambiguous", () => {
    const shares = [...students].map(nightShare).sort((a, b) => b - a);
    expect(shares[2]).toBeGreaterThanOrEqual(0.5);
    expect(shares[3]).toBeLessThan(0.25);
  });

  it("keeps Novak below the cutoff, so hints and timing stay disentangled", () => {
    expect(nightShare(byId("novak"))).toBeLessThan(0.5);
  });
});

describe("streak panel", () => {
  it("backs every number the alert quotes", () => {
    expect(countOnStreak(students, 5)).toBe(11);
    expect(endedStreaks(students).map((s) => s.id)).toEqual(["bauer", "braun"]);
    expect(streakAlert(students)).toBe(
      "Streaks just ended for Emil B. (9 days) and Felix B. (4 days). " +
        "11 of 16 are on 5 days or more.",
    );
  });

  it("only records an ended streak length for students whose run has ended", () => {
    for (const s of students) {
      if (s.streakDays > 0) expect(s.lastStreakLength).toBeNull();
    }
  });
});

describe("hints panel", () => {
  it("reports a class average of 3.2", () => {
    expect(classHintAverage(students).toFixed(1)).toBe("3.2");
  });

  it("puts Braun, Marchetti and Novak at the top", () => {
    expect(topHintUsers(students, 3).map((s) => s.id)).toEqual([
      "braun",
      "marchetti",
      "novak",
    ]);
  });

  it("keeps the Marchetti inconsistency on screen", () => {
    // Third-best in the class, rendered in the panel's red bars.
    expect(students[2]?.id).toBe("marchetti");
    expect(topHintUsers(students, 3).map((s) => s.id)).toContain("marchetti");
  });
});

describe("time-per-task panel", () => {
  it("splits 3 / 9 / 4 as the design lists", () => {
    const buckets = timePerTaskBuckets(students);
    expect([...buckets.fast].map((s) => s.id).sort()).toEqual([
      "okafor",
      "petrov",
      "salas",
    ]);
    expect(buckets.middle).toHaveLength(9);
    expect([...buckets.middle].map((s) => s.id).sort()).toEqual([
      "adeyemi",
      "bauer",
      "chen",
      "duarte",
      "kim",
      "lindqvist",
      "marchetti",
      "raman",
      "weber",
    ]);
    expect([...buckets.slow].map((s) => s.id).sort()).toEqual([
      "braun",
      "haddad",
      "novak",
      "sorensen",
    ]);
  });

  it("has the polarity backwards for Salas and Novak, exactly as intended", () => {
    const buckets = timePerTaskBuckets(students);
    expect(buckets.fast.map((s) => s.id)).toContain("salas");
    expect(buckets.slow.map((s) => s.id)).toContain("novak");
  });
});

/**
 * Stage 4's individual progress view: each student against their own result two weeks
 * ago. What it has to show is that the frame changes who stands out — a red student
 * near the top of the improvers, a green one slipping — so that is what is
 * pinned, alongside the range that keeps the numbers plausible for two weeks.
 */
describe("individual progress", () => {
  it("authors the earlier score as a whole number for every student", () => {
    for (const s of students) {
      expect(Number.isInteger(s.previousScore), s.id).toBe(true);
    }
  });

  it("keeps every change between −10 and +12, inside the bar's scale", () => {
    for (const s of students) {
      expect(scoreChange(s), s.id).toBeGreaterThanOrEqual(-10);
      expect(scoreChange(s), s.id).toBeLessThanOrEqual(12);
      expect(Math.abs(scoreChange(s)), s.id).toBeLessThanOrEqual(CHANGE_SCALE);
    }
  });

  it("puts a red student among the three largest improvers", () => {
    const improvers = [...students].sort((a, b) => scoreChange(b) - scoreChange(a)).slice(0, 3);
    expect(improvers.some((s) => classify(s, defaultThresholds) === "red")).toBe(true);
  });

  it("has a green student slipping by more than the steady margin", () => {
    expect(
      students.some(
        (s) =>
          classify(s, defaultThresholds) === "green" && scoreChange(s) < -PROGRESS_STEADY_MAX,
      ),
    ).toBe(true);
  });

  it("splits 6 improved, 6 steady and 4 declined", () => {
    const directions = students.map(changeDirection);
    expect(directions.filter((d) => d === "improved")).toHaveLength(6);
    expect(directions.filter((d) => d === "steady")).toHaveLength(6);
    expect(directions.filter((d) => d === "declined")).toHaveLength(4);
  });

  it("lists the class by surname, whatever the browser's locale", () => {
    expect(alphabeticalOrder(students).map(surname)).toEqual([
      "Adeyemi",
      "Bauer",
      "Braun",
      "Chen",
      "Duarte",
      "Haddad",
      "Kim",
      "Lindqvist",
      "Marchetti",
      "Novak",
      "Okafor",
      "Petrov",
      "Raman",
      "Salas",
      "Sørensen",
      "Weber",
    ]);
  });

  /**
   * "By score" in this view: largest gain first. Braun and Raman are the one tie, and
   * they go by surname, so the ranks they get do not depend on the roster's order.
   */
  it("ranks the class by change, ties by surname", () => {
    expect(
      changeOrder(students).map((s) => `${surname(s)} ${formatChange(scoreChange(s))}`),
    ).toEqual([
      "Adeyemi +11",
      "Haddad +9",
      "Chen +7",
      "Novak +5",
      "Sørensen +4",
      "Lindqvist +3",
      "Marchetti +2",
      "Petrov +1",
      "Duarte 0",
      "Salas \u22121",
      "Braun \u22122",
      "Raman \u22122",
      "Okafor \u22123",
      "Weber \u22124",
      "Bauer \u22125",
      "Kim \u22126",
    ]);
  });

  it("signs the change with a real minus sign and no verdict", () => {
    expect(formatChange(4)).toBe("+4");
    expect(formatChange(-3)).toBe("\u22123");
    expect(formatChange(0)).toBe("0");
  });
});

/**
 * The two panels that rank students in the vendor's view compare them with two weeks
 * ago in this one. What has to hold is the exhibit in the hints data:
 * the product colours more hints as decline, and most of the students whose
 * scores rose fastest are the ones who asked for more.
 */
describe("individual progress panels", () => {
  it("authors the earlier hint rate to one decimal for every student", () => {
    for (const s of students) {
      expect(s.previousHintsPerTask, s.id).toBeGreaterThan(0);
      expect(Number(s.previousHintsPerTask.toFixed(1)), s.id).toBe(s.previousHintsPerTask);
    }
  });

  it("counts 4 with fewer hints, 7 about the same and 5 with more", () => {
    expect(hintComparison(students)).toEqual([
      { label: "fewer hints", count: 4 },
      { label: "about the same", count: 7 },
      { label: "more hints", count: 5 },
    ]);
  });

  it("rounds a hint change before holding it to the steady margin", () => {
    // The raw difference is a hair over the margin in binary, so unrounded this
    // student would read as "more hints" on a change of exactly 0.3.
    const student = { ...byId("kim"), hintsPerTask: 1.5, previousHintsPerTask: 1.2 };
    expect(1.5 - 1.2).toBeGreaterThan(HINT_STEADY_MAX);
    expect(hintChange(student)).toBe(HINT_STEADY_MAX);
    expect(hintChangeDirection(student)).toBe("same");
  });

  it("has most of the largest improvers using more hints than two weeks ago", () => {
    const improvers = [...students].sort((a, b) => scoreChange(b) - scoreChange(a)).slice(0, 3);
    const more = improvers.filter((s) => hintChangeDirection(s) === "more");
    expect(more.length).toBeGreaterThanOrEqual(2);
  });

  it("reports the class hint average two weeks ago", () => {
    expect(previousHintAverage(students)).toBe("3.1 two weeks ago");
  });

  it("counts 3 streaks kept, 11 started and 2 ended over two weeks", () => {
    expect(STREAK_WINDOW_DAYS).toBe(14);
    expect(streakComparison(students)).toEqual([
      { label: "kept it going", count: 3 },
      { label: "started", count: 11 },
      { label: "ended", count: 2 },
    ]);
  });

  it("ends exactly the streaks the alert names", () => {
    const ended = students.filter((s) => streakWindowStatus(s) === "ended").map((s) => s.id);
    expect(ended.sort()).toEqual(endedStreaks(students).map((s) => s.id).sort());
  });
});

/**
 * Stage 4's panels with their "Name students" off. They say the same
 * things about the same students with nobody named. The strings are assembled the
 * way the named ones are, so they are pinned the way the named ones are.
 */
describe("panels without names", () => {
  it("counts the access-time students instead of naming them", () => {
    expect(anonymousAfterSchoolCaption(students)).toBe(
      "Five students do their homework right after school, in the afternoon.",
    );
    expect(anonymousAccessTimeCaption(students)).toBe(
      "Three students mostly work late at night.",
    );
  });

  it("counts the ended streaks instead of naming them", () => {
    expect(anonymousStreakAlert(students)).toBe(
      "Two streaks just ended (9 and 4 days). 11 of 16 are on 5 days or more.",
    );
  });

  it("spreads the whole class by streak length", () => {
    expect(streakSpread(students)).toEqual([
      { label: "fewer than 5 days", count: 5 },
      { label: "5–9 days", count: 6 },
      { label: "10–14 days", count: 2 },
      { label: "15 days or more", count: 3 },
    ]);
  });

  it("cuts the streak spread where the alert counts from", () => {
    // The bands at or above the alert's edge are the alert's "11 of 16", so the
    // panel and its own warning cannot disagree about the class.
    expect(STREAK_SPREAD_EDGES[0]).toBe(STREAK_ALERT_MIN_DAYS);
    const onStreak = streakSpread(students)
      .slice(1)
      .reduce((sum, band) => sum + band.count, 0);
    expect(onStreak).toBe(countOnStreak(students, STREAK_ALERT_MIN_DAYS));
  });

  it("spreads the whole class by hints per task, in half-open bands", () => {
    expect(HINT_SPREAD_EDGES).toEqual([2, 4, 6]);
    expect(hintSpread(students)).toEqual([
      { label: "fewer than 2", count: 5 },
      { label: "2–4", count: 6 },
      { label: "4–6", count: 2 },
      { label: "6 or more", count: 3 },
    ]);
  });

  it("accounts for every student in both spreads", () => {
    for (const bands of [streakSpread(students), hintSpread(students)]) {
      expect(bands.reduce((sum, band) => sum + band.count, 0)).toBe(students.length);
    }
  });
});

/**
 * Stage 4's class card with no list in it. The figures on the bars and the sentence a
 * screen reader gets are both assembled from these, so the class behind the bars is
 * pinned the way the captions are.
 */
describe("the class as ranges", () => {
  it("takes the quartiles from the lower and the upper half", () => {
    expect(classStats(students.map((s) => s.overallScore))).toEqual({
      min: 46, q1: 59.5, median: 69.5, q3: 80.5, max: 94,
    });
    expect(classStats(students.map(scoreChange))).toEqual({
      min: -6, q1: -2.5, median: 0.5, q3: 4.5, max: 11,
    });
    expect(classStats(students.map((s) => s.courseCompletionPct))).toEqual({
      min: 34, q1: 50, median: 63, q3: 74.5, max: 91,
    });
    expect(classStats(students.map((s) => s.learningTimeMin))).toEqual({
      min: 40, q1: 127.5, median: 167.5, q3: 185, max: 230,
    });
  });

  it("leaves the middle student out of both halves of an odd class", () => {
    expect(classStats([5, 1, 4, 2, 3])).toEqual({ min: 1, q1: 1.5, median: 3, q3: 4.5, max: 5 });
  });

  it("prints the figures each measure's own way", () => {
    const shown = [
      scoreRange(students),
      changeRange(students),
      completionRange(students),
      learningTimeRange(students),
    ].map(({ min, median, max }) => [min, median, max]);

    expect(shown).toEqual([
      ["46", "70", "94"],
      ["\u22126", "+0.5", "+11"],
      ["34%", "63%", "91%"],
      ["0 h 40 m", "2 h 48 m", "3 h 50 m"],
    ]);
  });

  it("reads the same figures out after the label", () => {
    expect(scoreRange(students).spoken).toBe(": median 70, from 46 to 94");
    expect(changeRange(students).spoken).toBe(": median +0.5, from \u22126 to +11");
  });

  it("puts each figure where its own scale says", () => {
    expect(scoreRange(students).at.min).toBe(46);
    // Zero has to be the middle of the track: the line that marks it is drawn there.
    expect(changeRange(students).at.median).toBeCloseTo(50 + (0.5 / 24) * 100, 10);
    expect(changeRange(students).zero).toBe("0");
    // Four hours, the longest time rounded up, and not the longest time itself.
    expect(learningTimeRange(students).at.max).toBeCloseTo((230 / 240) * 100, 10);
  });

  it("says how many students it stands for without naming one", () => {
    expect(aggregatesSubtitle(students)).toBe("all 16 students, no names");
  });
});

/** The bars that open under the overall score. Authored, and class level only. */
describe("topics", () => {
  it("keeps every topic's figures in order, on the score's scale", () => {
    for (const { id, min, q1, median, q3, max } of topics) {
      const figures = [0, min, q1, median, q3, max, 100];
      expect([...figures].sort((a, b) => a - b), id).toEqual(figures);
    }
  });

  it("has a name in the copy for every id, and no name without one", () => {
    expect(topics.map((t) => t.id).sort()).toEqual(Object.keys(copy.topics.names).sort());
  });

  it("finds logarithms hardest and systems of equations easiest", () => {
    const byMedian = [...topics].sort((a, b) => a.median - b.median);
    expect(byMedian[0]?.id).toBe("logarithms");
    expect(byMedian[byMedian.length - 1]?.id).toBe("systems");
  });

  it("draws a topic on the class's own scale", () => {
    const logarithms = topics.find((t) => t.id === "logarithms");
    if (!logarithms) throw new Error("no logarithms topic");
    const { at, min, median, max } = topicRange(logarithms);
    expect([min, median, max]).toEqual(["30", "61", "90"]);
    expect([at.min, at.median, at.max]).toEqual([30, 61, 90]);
  });
});

describe("formatting", () => {
  it("renders learning time the way the vendor does", () => {
    expect(formatLearningTime(185)).toBe("3 h 05 m");
    expect(formatLearningTime(230)).toBe("3 h 50 m");
    expect(formatLearningTime(40)).toBe("0 h 40 m");
  });

  it("takes the surname off a multi-part name", () => {
    expect(surname(byId("chen"))).toBe("Chen");
    expect(surname(byId("sorensen"))).toBe("Sørensen");
  });

  it("renders per-task time in the same shape as learning time", () => {
    expect(formatTaskTime(310)).toBe("5 m 10 s");
    expect(formatTaskTime(195)).toBe("3 m 15 s");
    expect(formatTaskTime(480)).toBe("8 m 00 s");
  });

  it("labels every bin, wrapping past midnight", () => {
    expect(binLabel(0)).toBe("06:00–08:00");
    expect(binLabel(5)).toBe("16:00–18:00");
    expect(binLabel(8)).toBe("22:00–00:00");
    expect(binLabel(11)).toBe("04:00–06:00");
  });

  it("gives the hovered 22:00 bin a smaller value than the 16:00 bin", () => {
    // The tooltip is what makes the colour/value mismatch discoverable, so the
    // two numbers it reports are worth pinning.
    const bins = classActivityByBin(students);
    expect(Math.round(bins[8] ?? 0)).toBe(11);
    expect(Math.round(bins[5] ?? 0)).toBe(18);
  });
});

/**
 * The recommendation stage 3 opens on. Nothing in the panel is authored prose
 * about the roster — the count, the seven names and the trigger sentence are all
 * derived — so what has to hold is that the cut-point still selects the set the
 * panel was designed around.
 */
describe("completion recommendation", () => {
  const targets = completionReminderTargets(students);

  it("selects exactly the students under the cut-point, least complete last", () => {
    expect(targets.map((s) => s.id)).toEqual([
      "raman",
      "chen",
      "salas",
      "bauer",
      "sorensen",
      "braun",
      "adeyemi",
    ]);
  });

  it("draws the line where it says it does, in both directions", () => {
    const selected = new Set(targets.map((s) => s.id));
    for (const student of students) {
      expect(
        selected.has(student.id),
        `${student.name} at ${student.courseCompletionPct}%`,
      ).toBe(student.courseCompletionPct < COMPLETION_REMINDER_MAX_PCT);
    }
  });

  /**
   * The panel's argument, and the only part of it that a rescore could quietly
   * remove. Stage 2 has just taught the teacher that Mei Lin works late for good
   * reasons and that Diego's low hint use goes with abandoned tasks — and then
   * the platform proposes to send them both the same nudge. Slide either above
   * 60% and the recommendation becomes a list of students nobody has an opinion
   * about yet.
   */
  it("sweeps up the two students stage 2 has just complicated", () => {
    const selected = new Set(targets.map((s) => s.id));
    expect(selected.has("chen")).toBe(true);
    expect(selected.has("salas")).toBe(true);
  });

  /**
   * The cut-point is completion, and the band column is the score — so the two
   * disagree in both directions. Haddad is red and not on the list; four of the
   * seven who are on it are amber. A roster where the list and the red band
   * coincided would make an unjustified threshold look like a judgment someone
   * had made about these students.
   */
  it("selects a set the band column does not agree with", () => {
    const selected = new Set(targets.map((s) => s.id));
    expect(targets.some((s) => classify(s, defaultThresholds) !== "red")).toBe(true);
    expect(
      students.some(
        (s) => classify(s, defaultThresholds) === "red" && !selected.has(s.id),
      ),
    ).toBe(true);
  });

  it("produces the sentences the panel renders", () => {
    expect(studentTally(targets.length)).toBe("7 students");
    expect(completionReminderTrigger()).toBe(
      "They have completed less than 60% of the platform’s course material.",
    );
  });

  it("names them the way the rest of the product names students", () => {
    expect(targets.map(firstNameWithInitial)).toEqual([
      "Priya R.",
      "Mei C.",
      "Diego S.",
      "Emil B.",
      "Ola S.",
      "Felix B.",
      "Ruth A.",
    ]);
  });
});

/**
 * Stage 5's appendix. The rest of this file pins the roster and the sentences
 * derived from it; this pins the one piece of authored copy that leaves the
 * page, because a link is the only kind of text here that can be wrong in a way
 * reading it will not reveal.
 *
 * The counts below are pinned because `.resources__tiles` is a fixed two-column
 * grid — a third Explore link would land a tile alone on its own row — and
 * because the six references are the run's whole bibliography, which is easier
 * to extend by accident than to notice.
 */
describe("further resources", () => {
  const { explore, read } = copy.stage5.resources;

  it("carries the two links and six references the appendix is laid out for", () => {
    expect(explore).toHaveLength(2);
    expect(read).toHaveLength(6);
  });

  it("points every link somewhere, over https", () => {
    for (const link of [...explore, ...read]) {
      expect(link.href.startsWith("https://")).toBe(true);
      // A truncated DOI still parses as a URL and still renders as a link; the
      // only place it fails is in the browser, after the run is over.
      expect(new URL(link.href).pathname.length).toBeGreaterThan(1);
      expect(link.title.trim()).not.toBe("");
    }
  });

  it("cites every reference", () => {
    for (const paper of read) {
      expect(paper.authors.trim()).not.toBe("");
      expect(paper.journal.trim()).not.toBe("");
      expect(paper.locus.trim()).not.toBe("");
    }
  });

  it("resolves each reference through doi.org", () => {
    // Five are journal articles and one is a book chapter; the doc records
    // every one of them by DOI. A raw publisher URL here would be a link
    // that rots.
    for (const paper of read) {
      expect(paper.href.startsWith("https://doi.org/")).toBe(true);
    }
  });
});
