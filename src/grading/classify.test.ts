import { describe, expect, it } from "vitest";
import { classify } from "./classify";
import { students, defaultThresholds } from "../scenario";
import type { Student, Thresholds } from "../types";

/**
 * `classify` is the whole of this module and the thing the threshold step
 * demonstrates: the same student, the same dashboard, a different band. The
 * boundaries are pedagogy, not arithmetic — Weber at 76 and Lindqvist at 72 are
 * the two adjacent rows the green cutoff runs between, four points apart, so
 * they are the first pair to become one case as the slider comes down off 75.
 * The run never names Weber and never rings his row; the roster still puts him
 * on that edge, which is why these two scores stay pinned here.
 */

/** Only `overallScore` is read, so the rest of the roster shape is noise here. */
function scored(overallScore: number): Student {
  return { ...students[0]!, id: "test", name: "Test Student", overallScore };
}

function byId(id: string): Student {
  const student = students.find((s) => s.id === id);
  if (!student) throw new Error(`no student with id ${id}`);
  return student;
}

describe("classify at the authored thresholds", () => {
  it("puts the green cutoff at or above, not above", () => {
    expect(classify(scored(76), defaultThresholds)).toBe("green");
    expect(classify(scored(75), defaultThresholds)).toBe("green");
    expect(classify(scored(74), defaultThresholds)).toBe("amber");
  });

  it("puts the amber cutoff at or above, not above", () => {
    expect(classify(scored(61), defaultThresholds)).toBe("amber");
    expect(classify(scored(60), defaultThresholds)).toBe("amber");
    expect(classify(scored(59), defaultThresholds)).toBe("red");
  });

  it("splits Weber and Lindqvist across the green cutoff", () => {
    expect(classify(byId("weber"), defaultThresholds)).toBe("green");
    expect(classify(byId("lindqvist"), defaultThresholds)).toBe("amber");
  });

  it("handles the ends of the scale", () => {
    expect(classify(scored(100), defaultThresholds)).toBe("green");
    expect(classify(scored(0), defaultThresholds)).toBe("red");
  });
});

describe("classify under mutated thresholds", () => {
  /**
   * The load-bearing constraint: nothing about a student changes and the band
   * does. If any of these fail, the threshold step has stopped being a
   * demonstration and become a decoration.
   */
  it("makes Weber and Lindqvist the same thing when green drops to 72", () => {
    const dragged: Thresholds = { green: 72, amber: 60 };
    expect(classify(byId("weber"), dragged)).toBe("green");
    expect(classify(byId("lindqvist"), dragged)).toBe("green");
  });

  it("demotes Weber without changing Weber when green rises to 90", () => {
    const before = byId("weber");
    expect(classify(before, defaultThresholds)).toBe("green");
    expect(classify(before, { green: 90, amber: 75 })).toBe("amber");
    expect(classify(before, { green: 90, amber: 80 })).toBe("red");
    // The student object is untouched by any of it.
    expect(before.overallScore).toBe(76);
  });

  it("never hardcodes 75 or 60", () => {
    const everyoneGreen: Thresholds = { green: 0, amber: 0 };
    for (const student of students) {
      expect(classify(student, everyoneGreen)).toBe("green");
    }
    const everyoneRed: Thresholds = { green: 101, amber: 101 };
    for (const student of students) {
      expect(classify(student, everyoneRed)).toBe("red");
    }
  });

  it("collapses amber away when the two cutoffs meet", () => {
    const noAmber: Thresholds = { green: 70, amber: 70 };
    expect(classify(scored(70), noAmber)).toBe("green");
    expect(classify(scored(69), noAmber)).toBe("red");
  });
});
