import { describe, expect, it } from "vitest";
import {
  DEFAULT_DISPLAY_SETTINGS,
  VENDOR_DISPLAY_SETTINGS,
  blankUnless,
  goneUnless,
  type DisplayFlag,
  type DisplaySettings,
} from "./settings";
import { sectionOffNote } from "../stages/RedesignPanel";

/** The settings that say how the class is shown. None of them is a measure's. */
const FRAME = ["view", "alphabetical", "aggregatesOnly"];

/** Whether each panel names students. The four panel measures, and only those. */
const NAMES = ["hintNames", "accessTimeNames", "streakNames", "taskTimeNames"] as const;

/**
 * Stage 4 hands the dashboard a settings object; every other stage hands it
 * nothing and gets the context default. These pin that default, because a
 * measure or representation key defaulting to false would silently change what
 * stages 1-3 show — and the whole run up to that point depends on the product
 * looking untouched.
 *
 * Three keys deliberately default to false. The completion reminder is an action
 * rather than a way of drawing a measure, and it belongs to the screen where the
 * teacher can switch it off; the other two would replace the vendor's ranked list.
 * So they are pinned too, from the other side.
 */
describe("default display settings", () => {
  it("ships every measure and every representation on", () => {
    for (const [key, value] of Object.entries(DEFAULT_DISPLAY_SETTINGS)) {
      if (FRAME.includes(key) || key === "completionReminderButton") continue;
      expect(value, key).toBe(true);
    }
  });

  it("withholds the action button until stage 4", () => {
    expect(DEFAULT_DISPLAY_SETTINGS.completionReminderButton).toBe(false);
  });

  it("draws the vendor's ranked list until the teacher picks another view", () => {
    expect(DEFAULT_DISPLAY_SETTINGS.view).toBe("ranking");
  });

  it("lists every student, by score, until the teacher picks otherwise", () => {
    expect(DEFAULT_DISPLAY_SETTINGS.alphabetical).toBe(false);
    expect(DEFAULT_DISPLAY_SETTINGS.aggregatesOnly).toBe(false);
  });

  it("names students in every panel until the teacher switches one off", () => {
    for (const key of NAMES) expect(DEFAULT_DISPLAY_SETTINGS[key], key).toBe(true);
  });

  it("pairs every measure with a representation, and every panel with a names flag", () => {
    const keys = Object.keys(DEFAULT_DISPLAY_SETTINGS);
    const measures = keys.filter((k) => k.startsWith("show"));
    const names = keys.filter((k) => k.endsWith("Names"));
    // What belongs to no measure: the action, and how the class is shown.
    const standalone = ["completionReminderButton", ...FRAME];
    const representations = keys.filter(
      (k) => ![...measures, ...names, ...standalone].includes(k),
    );

    expect(measures).toHaveLength(7);
    expect(representations).toHaveLength(measures.length);
    expect(names.sort()).toEqual([...NAMES].sort());
    expect(keys).toEqual(expect.arrayContaining(standalone));
  });
});

/**
 * What stage 4 opens on and what its Reset restores. It differs from the default
 * in exactly one key — a flag added to one object and not the other would mean
 * Reset handing back something other than the vendor's own dashboard.
 */
describe("vendor display settings", () => {
  it("is the default plus the action button, and nothing else", () => {
    expect(VENDOR_DISPLAY_SETTINGS).toEqual({
      ...DEFAULT_DISPLAY_SETTINGS,
      completionReminderButton: true,
    });
  });
});

/**
 * The line under a folded section of stage 4's panel, which is how the teacher sees
 * what a closed section has switched off. A flag added to the settings without a note
 * would be a decision the panel hides.
 */
describe("the note on a folded section", () => {
  const off = (...keys: DisplayFlag[]): DisplaySettings => ({
    ...VENDOR_DISPLAY_SETTINGS,
    ...Object.fromEntries(keys.map((key) => [key, false])),
  });

  const NOTES: readonly [DisplayFlag, DisplayFlag, string][] = [
    ["showScore", "scoreColors", "colours off"],
    ["showCompletion", "completionPercentage", "percentage off"],
    ["showCompletion", "completionReminderButton", "reminder off"],
    ["showLearningTime", "learningTimeLabel", "called “time on platform”"],
    ["showHints", "hintColors", "colours off"],
    ["showHints", "hintNames", "names off"],
    ["showAccessTime", "nightColors", "late-night highlight off"],
    ["showAccessTime", "accessTimeNames", "names off"],
    ["showStreaks", "streakWarning", "warning off"],
    ["showStreaks", "streakNames", "names off"],
    ["showTaskTime", "taskTimeColors", "colours off"],
    ["showTaskTime", "taskTimeNames", "names off"],
  ];

  it("names each option that is off, and covers every one there is", () => {
    for (const [section, option, note] of NOTES) {
      expect(sectionOffNote(section, off(option), "ranking"), option).toBe(note);
    }

    const options = Object.keys(DEFAULT_DISPLAY_SETTINGS).filter(
      (key) => !key.startsWith("show") && !FRAME.includes(key),
    );
    expect(NOTES.map(([, option]) => option).sort()).toEqual(options.sort());
  });

  it("joins two in the order the section lists them", () => {
    expect(
      sectionOffNote("showAccessTime", off("accessTimeNames", "nightColors"), "ranking"),
    ).toBe("late-night highlight off · names off");
  });

  it("says nothing while every option is on, or while the measure is off", () => {
    for (const [section, option] of NOTES) {
      expect(sectionOffNote(section, VENDOR_DISPLAY_SETTINGS, "ranking"), section).toBe("");
      expect(sectionOffNote(section, off(section, option), "ranking"), section).toBe("");
    }
  });

  it("leaves the hints names out of the view that has no checkbox for them", () => {
    expect(sectionOffNote("showHints", off("hintNames"), "progress")).toBe("");
    expect(sectionOffNote("showHints", off("hintNames", "hintColors"), "progress")).toBe(
      "colours off",
    );
    expect(sectionOffNote("showStreaks", off("streakNames"), "progress")).toBe("names off");
  });
});

describe("blankUnless", () => {
  it("empties a slot without unmounting it", () => {
    expect(blankUnless(false)).toBe("vd-blank");
  });

  it("adds nothing at all while the feature is on", () => {
    expect(blankUnless(true)).toBe("");
  });
});

/**
 * The restructuring counterpart, for the few things stage 4 may take out of the
 * layout. A different class from `blankUnless` on purpose: swapping
 * one for the other is exactly the change the blanking rule exists to stop.
 */
describe("goneUnless", () => {
  it("takes a slot out of the layout without unmounting it", () => {
    expect(goneUnless(false)).toBe("vd-gone");
    expect(goneUnless(false)).not.toBe(blankUnless(false));
  });

  it("adds nothing at all while the slot is shown", () => {
    expect(goneUnless(true)).toBe("");
  });
});
