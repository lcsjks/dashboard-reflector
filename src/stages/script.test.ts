import { describe, expect, it } from "vitest";
import { comparisons, students } from "../scenario";
import { STAGE2_STEPS, STAGE3_STEPS, STAGE_LENGTHS, progressLabel, sceneOf } from "./script";
import type { Step } from "./script";
import { KNOWN_ANCHORS } from "./steps";

/**
 * `StepCard` fails silently when a scene names an anchor the dashboard does not
 * render: `querySelector` misses, `placement` stays null and the card drops to
 * the corner instead of pointing at anything. Nothing throws, so a typo in a
 * scene survives a run and only shows up as a card that looks oddly placed.
 * These turn that into a test failure.
 */

/** Every anchor id the dashboard actually renders, read out of its own source. */
function renderedAnchors(): Set<string> {
  const sources = import.meta.glob("../dashboard/*.tsx", {
    query: "?raw",
    import: "default",
    eager: true,
  }) as Record<string, string>;

  const ids = new Set<string>();
  for (const [path, source] of Object.entries(sources)) {
    // anchor.tsx's ids are examples in its own doc comment, not markup.
    if (path.endsWith("anchor.tsx")) continue;
    for (const m of source.matchAll(/useAnchor\("([^"]+)"\)/g)) ids.add(m[1]!);
    for (const m of source.matchAll(/data-anchor="([^"{]+)"/g)) ids.add(m[1]!);
  }
  return ids;
}

const ALL_STEPS: readonly Step[] = [...STAGE2_STEPS, ...STAGE3_STEPS];

const STUDENT_PREFIX = "student:";

/**
 * `StudentRow` builds its id from a template literal, so a row anchor is never
 * a string constant the dashboard source can be scanned for. Check it against
 * the roster instead — which also catches a scene naming a student who left it.
 */
function isKnownAnchor(id: string): boolean {
  if (KNOWN_ANCHORS.has(id)) return true;
  if (!id.startsWith(STUDENT_PREFIX)) return false;
  return students.some((s) => s.id === id.slice(STUDENT_PREFIX.length));
}

describe("anchors", () => {
  it("keeps KNOWN_ANCHORS in step with what the dashboard renders", () => {
    expect([...renderedAnchors()].sort()).toEqual([...KNOWN_ANCHORS].sort());
  });

  it("points every scene at an anchor that exists", () => {
    for (const step of ALL_STEPS) {
      const scene = sceneOf(step);
      if (!scene) continue;
      const { anchorId, spotlight } = scene;

      if (anchorId !== null) {
        expect(isKnownAnchor(anchorId), `${step.id} anchorId ${anchorId}`).toBe(true);
      }

      // Every id in the run now names something the dashboard renders. A
      // sentinel that deliberately matched nothing used to be tolerated here,
      // which meant this test could not tell a sentinel from a typo.
      for (const id of spotlight) {
        expect(isKnownAnchor(id), `${step.id} spotlight ${id}`).toBe(true);
      }
    }
  });

  /**
   * The two closing steps of stage 3 are about the product as a whole, and say
   * so by containing it: `ContainedShell` shrinks the dashboard into a frame
   * and puts the text in the space around it. Nothing about that fails loudly —
   * a step that lost its `contained` flag would fall through to `StepShell` and
   * render as an ordinary card centred over a full-bleed dashboard, which is
   * exactly the staging this replaced.
   *
   * The two conditions are one fact: a contained step has no anchor to point at
   * and nothing to light, because it is about all of it.
   */
  it("contains the dashboard on stage 3's two unanchored steps", () => {
    const unanchored = STAGE3_STEPS.filter((s) => sceneOf(s)?.anchorId === null);
    expect(unanchored).toHaveLength(2);
    for (const step of unanchored) {
      const scene = sceneOf(step);
      expect(scene?.contained, step.id).toBe(true);
      expect(scene?.spotlight, step.id).toEqual([]);
    }
  });

  // And the converse, so the flag cannot spread quietly: containing the product
  // is the answer for a step about the whole of it, never a way to get a roomier
  // card for a step that is about one row.
  it("contains nothing outside those two steps", () => {
    const contained = ALL_STEPS.filter((s) => sceneOf(s)?.contained);
    expect(contained.map((s) => s.id)).toEqual([
      "stage3:rest-of-week",
      "stage3:what-gets-recorded",
    ]);
  });

  // `sticky` takes over where the card sits, and nothing else: the arrival
  // scroll and the ring still go through the anchor. A sticky scene that dropped
  // its anchorId would land the teacher wherever the previous step left them,
  // with nothing lit and no error.
  it("keeps an anchor on every sticky scene", () => {
    for (const step of [...STAGE2_STEPS, ...STAGE3_STEPS]) {
      const scene = sceneOf(step);
      if (!scene?.sticky) continue;
      expect(scene.anchorId, step.id).not.toBeNull();
    }
  });

  // On an anchored step an empty spotlight reads as "not spotlighting at all" —
  // the dashboard stays at full strength and the card points into a screen that
  // has not moved. A contained step is the one place the emptiness is the
  // declaration: it lights nothing because it singles nothing out, and it is not
  // rendered by `StepCard` at all.
  it("never leaves a spotlight empty — that reads as 'not spotlighting at all'", () => {
    for (const step of ALL_STEPS) {
      const scene = sceneOf(step);
      if (!scene || scene.contained) continue;
      expect(scene.spotlight.length, step.id).toBeGreaterThan(0);
    }
  });
});

describe("stage 2 rhythm", () => {
  it("asks each comparison once, in scenario order", () => {
    const asked = STAGE2_STEPS.filter((s) => s.kind === "compare").map((s) =>
      s.kind === "compare" ? s.comparison.id : "",
    );
    expect(asked).toEqual(comparisons.map((c) => c.id));
  });

  it("resolves every pair immediately after asking it", () => {
    STAGE2_STEPS.forEach((step, i) => {
      if (step.kind !== "compare") return;
      const next = STAGE2_STEPS[i + 1];
      expect(next?.kind, `after ${step.id}`).toBe("reveal");
      expect(next?.kind === "reveal" && next.comparison.id).toBe(step.comparison.id);
    });
  });

  it("follows every reveal with at least one synthesis", () => {
    STAGE2_STEPS.forEach((step, i) => {
      if (step.kind !== "reveal") return;
      const next = STAGE2_STEPS[i + 1];
      expect(next && (next.kind === "synthesis" || next.kind === "threshold"), step.id).toBe(
        true,
      );
    });
  });

  it("opens on exactly one intro", () => {
    expect(STAGE2_STEPS[0]?.kind).toBe("intro");
    expect(STAGE2_STEPS.filter((s) => s.kind === "intro")).toHaveLength(1);
  });

  it("puts the threshold slider on the pair the teacher just judged", () => {
    const step = STAGE2_STEPS.find((s) => s.kind === "threshold");
    expect(step).toBeDefined();
    const scene = sceneOf(step!);
    expect(scene?.spotlight).toContain("student:duarte");
    expect(scene?.spotlight).toContain("student:lindqvist");
    // Pair 1 rings the pair it asked about and nobody else.
    expect(scene?.spotlight).not.toContain("student:weber");
  });

  it("lights only the two rows on pair 1's compare and reveal", () => {
    // The score column is the synthesis three steps later. A tint over all sixteen
    // score cells here would claim more than a question about two of them asks.
    for (const id of ["stage2:compare:scoreBoundary", "stage2:reveal:scoreBoundary"]) {
      const scene = sceneOf(STAGE2_STEPS.find((s) => s.id === id)!);
      expect(scene?.spotlight, id).toEqual(["student:duarte", "student:lindqvist"]);
    }
  });
});

describe("step ids", () => {
  it("gives every step a unique key, so StepCard re-measures on each advance", () => {
    const ids = ALL_STEPS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("progress line", () => {
  /**
   * Stages 2 and 3 used to compute this separately and disagree about it, and
   * then agree while still restarting the count — stage 3's first card read
   * "1 of 3" straight after stage 2's "10 of 10". They are one argument and are
   * numbered as one, 1 to 14, which is what these pin.
   */
  it("labels stage 2 from 1 of 14, skipping its intro", () => {
    expect(progressLabel(STAGE2_STEPS, 0)).toBe(null);
    expect(progressLabel(STAGE2_STEPS, 1)).toBe("1 of 14");
    expect(progressLabel(STAGE2_STEPS, 4)).toBe("4 of 14");
    expect(progressLabel(STAGE2_STEPS, STAGE2_STEPS.length - 1)).toBe("10 of 14");
  });

  it("carries straight on into stage 3, skipping its recommendation", () => {
    expect(progressLabel(STAGE3_STEPS, 0)).toBe(null);
    expect(progressLabel(STAGE3_STEPS, 1)).toBe("11 of 14");
    expect(progressLabel(STAGE3_STEPS, 2)).toBe("12 of 14");
    expect(progressLabel(STAGE3_STEPS, STAGE3_STEPS.length - 1)).toBe("14 of 14");
  });

  it("ends the run on 'N of N', and never restarts the count", () => {
    const labels = [
      ...STAGE2_STEPS.map((_, i) => progressLabel(STAGE2_STEPS, i)),
      ...STAGE3_STEPS.map((_, i) => progressLabel(STAGE3_STEPS, i)),
    ].filter((label): label is string => label !== null);

    const total = labels.length;
    expect(labels).toEqual(
      Array.from({ length: total }, (_, i) => `${i + 1} of ${total}`),
    );
    expect(labels[total - 1]).toBe(`${total} of ${total}`);
  });

  it("has no label for an index past the end", () => {
    expect(progressLabel(STAGE3_STEPS, STAGE3_STEPS.length)).toBe(null);
  });
});

/**
 * The one place the product speaks for itself rather than being described. It is
 * the platform selecting students and naming what to do about them, so it takes
 * no number, and the step that names what just happened has to be the very next
 * one — a claim about a recommendation is not the same claim a screen later.
 */
describe("stage 3 recommendation", () => {
  it("opens the stage, uncounted, and is resolved by the step straight after it", () => {
    expect(STAGE3_STEPS[0]?.kind).toBe("recommendation");
    expect(STAGE3_STEPS.filter((s) => s.kind === "recommendation")).toHaveLength(1);
    expect(progressLabel(STAGE3_STEPS, 0)).toBe(null);

    expect(STAGE3_STEPS[1]?.kind).toBe("debrief");
    expect(STAGE3_STEPS.filter((s) => s.kind === "debrief")).toHaveLength(1);
  });

  it("carries no scene — it is over the whole product, not beside one part", () => {
    expect(sceneOf(STAGE3_STEPS[0]!)).toBeNull();
  });

  /**
   * The debrief's own button says "Examine course completion". Pointing anywhere
   * but the column it hands off to would break the promise on the button, and
   * the step after it lights the same column.
   */
  it("hands the debrief off to the column the next step is about", () => {
    const debrief = STAGE3_STEPS[1]!;
    const next = STAGE3_STEPS[2]!;
    expect(sceneOf(debrief)).toEqual({
      anchorId: "column:completion",
      spotlight: ["column:completion"],
    });
    expect(sceneOf(next)).toEqual(sceneOf(debrief));
    expect(debrief.kind === "debrief" && debrief.continueLabel.length).toBeGreaterThan(0);
  });
});

describe("stage lengths", () => {
  it("matches the scripts for the two scripted stages", () => {
    expect(STAGE_LENGTHS[2]).toBe(STAGE2_STEPS.length);
    expect(STAGE_LENGTHS[3]).toBe(STAGE3_STEPS.length);
  });

  it("keeps the three unscripted stages at their declared lengths", () => {
    // Stage 1 is the welcome screen, intro card then the dashboard to browse.
    // Stage 4 is an intro card and then the screen of controls the teacher stays
    // on, and stage 5 is the close and never advances. None is scripted, so all
    // three are declared.
    expect(STAGE_LENGTHS[1]).toBe(3);
    expect(STAGE_LENGTHS[4]).toBe(2);
    expect(STAGE_LENGTHS[5]).toBe(1);
  });

  it("adds up to the 24-click run", () => {
    // Every advance is one click, including the recommendation's — Accept and
    // Reject are that step's Continue, and there is no third way past it.
    const continues = Object.values(STAGE_LENGTHS).reduce((a, b) => a + b, 0) - 1;
    const picks = STAGE2_STEPS.filter((s) => s.kind === "compare").length;
    expect(continues + picks).toBe(24);
  });
});
