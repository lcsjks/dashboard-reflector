import { describe, expect, it } from "vitest";
import { students } from "../scenario";
import {
  DOT_DELAY_MS,
  DOT_MS,
  DOT_SELECTOR,
  DOT_STAGGER_MS,
  HBAR_DELAY_MS,
  HBAR_MS,
  HBAR_SELECTOR,
  HBAR_STAGGER_MS,
  NUM_DELAY_MS,
  NUM_MS,
  NUM_SELECTOR,
  NUM_STAGGER_MS,
  familyEnd,
  parseNumeric,
  zeroForm,
} from "./reveal";

/**
 * `playReveal` fails silently when a selector names a class the dashboard no
 * longer renders: `querySelectorAll` returns nothing, that family of the
 * animation simply does not happen and the rest of the reveal plays on. Nothing
 * throws, so a rename in `dashboard/` would take a limb off stage 1's entrance
 * and no test would notice. These turn that into a failure — the same job
 * `script.test.ts` does for anchor ids, done the same way.
 *
 * The exclusions fail just as silently in the other direction, and worse: a
 * panel class added back to a selector animates perfectly, below the fold, where
 * nobody is looking. So they are pinned too.
 */

/** Every class name the dashboard's own source attaches to an element. */
function renderedClasses(): Set<string> {
  const sources = import.meta.glob("../dashboard/*.tsx", {
    query: "?raw",
    import: "default",
    eager: true,
  }) as Record<string, string>;

  const names = new Set<string>();
  for (const source of Object.values(sources)) {
    for (const m of source.matchAll(/vd-[a-z0-9_-]+/g)) names.add(m[0]);
  }
  return names;
}

function classesIn(selector: string): string[] {
  return selector.split(",").map((s) => s.trim().replace(/^\./, ""));
}

const FAMILIES = {
  "horizontal bars": HBAR_SELECTOR,
  dots: DOT_SELECTOR,
  readouts: NUM_SELECTOR,
};

describe("the reveal's selectors", () => {
  const rendered = renderedClasses();

  for (const [family, selector] of Object.entries(FAMILIES)) {
    it(`names classes the dashboard actually renders (${family})`, () => {
      for (const name of classesIn(selector)) {
        expect(rendered, `${name} is not rendered by dashboard/`).toContain(name);
      }
    });
  }

  it("leaves the panels below the fold alone", () => {
    // The dashboard is two to three screen-heights tall, so the browse screen's
    // first sight of it ends somewhere in the class table. Everything these five
    // classes draw — the access-time histogram, the streak and hint
    // leaderboards, the class hint average, the time buckets — sits under it and
    // would animate where nobody is looking. Re-adding one is a one-line edit
    // that would look right on the developer's tall monitor and be over before
    // the teacher scrolled to it.
    const panels = [
      "vd-bars__fill",
      "vd-bars__value",
      "vd-stat__value",
      "vd-hist__bar",
      "vd-bucket__dot",
    ];
    for (const selector of Object.values(FAMILIES)) {
      for (const name of panels) {
        expect(selector, `${name} is below the fold`).not.toContain(name);
      }
    }
  });

  it("leaves the rank column alone", () => {
    // Rank is the score restated as an order — an index, not a measurement, and
    // it has nothing to count up from. A different exclusion from the panels':
    // this one is on screen and still does not belong.
    expect(NUM_SELECTOR).not.toContain("rank");
  });

  it("gives every family a distinct set of classes", () => {
    const all = Object.values(FAMILIES).flatMap(classesIn);
    expect(new Set(all).size).toBe(all.length);
  });
});

describe("parseNumeric", () => {
  it("accepts the readouts the dashboard draws", () => {
    // A score pill, a completion percentage, a hint rate, a streak length.
    expect(parseNumeric("77")?.value).toBe(77);
    expect(parseNumeric("62%")?.value).toBe(62);
    expect(parseNumeric("6.2")?.value).toBe(6.2);
    expect(parseNumeric("5 d")?.value).toBe(5);
  });

  it("rejects anything that reads as a label rather than a quantity", () => {
    // Both of these sit inside the dashboard and neither should ever be counted
    // up: one is a composite duration, the other a sentence with a number in it.
    expect(parseNumeric("4h 20m")).toBeNull();
    expect(parseNumeric("3 students")).toBeNull();
    expect(parseNumeric("")).toBeNull();
    expect(parseNumeric("—")).toBeNull();
  });

  it("zeroes a readout without changing its shape", () => {
    const zero = (text: string) => zeroForm(parseNumeric(text)!);
    expect(zero("77")).toBe("0");
    expect(zero("62%")).toBe("0%");
    expect(zero("6.2")).toBe("0.0");
    expect(zero("5 d")).toBe("0 d");
  });
});

describe("the reveal's pace", () => {
  const FAMILY_PACE = {
    hbars: [HBAR_DELAY_MS, HBAR_STAGGER_MS, HBAR_MS],
    dots: [DOT_DELAY_MS, DOT_STAGGER_MS, DOT_MS],
    nums: [NUM_DELAY_MS, NUM_STAGGER_MS, NUM_MS],
  } as const;

  it("holds the authored pace of every family", () => {
    // The study's own sets of numbers. A re-paced family has to say so out loud
    // here rather than quietly stretching the entrance — the same reason
    // `collapse.test.ts` pins the collapse.
    expect(FAMILY_PACE).toEqual({
      hbars: [80, 16, 640],
      dots: [200, 18, 380],
      nums: [60, 12, 700],
    });
  });

  it("is over well inside a second and a half", () => {
    // The teacher is looking at a dashboard three screens tall with no
    // instruction on it. An entrance that outlasts their first scroll stops
    // being an entrance and becomes something they are waiting for.
    //
    // Now that the reveal is the score and completion columns, every family is
    // the roster and nothing else: one completion fill and one band dot per
    // student, and two readouts. So `students.length * 3` is a bound with
    // headroom rather than a tight one — it was tight when the leaderboards and
    // the class average counted too, and the slack is deliberate, since a
    // sixteenth row is a roster edit and re-pacing is not.
    const bound = students.length * 3;

    for (const [family, [delay, stagger, duration]] of Object.entries(FAMILY_PACE)) {
      expect(familyEnd(delay, stagger, duration, bound), family).toBeLessThan(1500);
    }
  });

  it("starts the readouts first", () => {
    // The count-up is the longest of the three and the earliest to start, so it
    // spans the reveal rather than trailing off the end of it: every element the
    // other two families move sits next to a number, and a bar that landed long
    // before its own value stopped climbing would read as two animations rather
    // than one.
    expect(NUM_DELAY_MS).toBeLessThan(Math.min(HBAR_DELAY_MS, DOT_DELAY_MS));
    expect(NUM_MS).toBeGreaterThan(Math.max(HBAR_MS, DOT_MS));
  });

  it("counts nothing up when there is nothing to count", () => {
    expect(familyEnd(NUM_DELAY_MS, NUM_STAGGER_MS, NUM_MS, 0)).toBe(0);
  });
});
