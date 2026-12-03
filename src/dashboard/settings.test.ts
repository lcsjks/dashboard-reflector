import { describe, expect, it } from "vitest";
import {
  DEFAULT_DISPLAY_SETTINGS,
  VENDOR_DISPLAY_SETTINGS,
  blankUnless,
} from "./settings";

/**
 * Stage 4 hands the dashboard a settings object; every other stage hands it
 * nothing and gets the context default. These pin that default, because a
 * measure or representation key defaulting to false would silently change what
 * stages 1-3 show — and the whole run up to that point depends on the product
 * looking untouched.
 *
 * One key deliberately does default to false: the completion reminder is an
 * action rather than a way of drawing a measure, and it belongs to the screen
 * where the teacher can switch it off. So it is pinned too, from the other side.
 */
describe("default display settings", () => {
  it("ships every measure and every representation on", () => {
    for (const [key, value] of Object.entries(DEFAULT_DISPLAY_SETTINGS)) {
      if (key === "completionReminderButton") continue;
      expect(value, key).toBe(true);
    }
  });

  it("withholds the action button until stage 4", () => {
    expect(DEFAULT_DISPLAY_SETTINGS.completionReminderButton).toBe(false);
  });

  it("pairs every measure with exactly one representation flag, plus one standalone", () => {
    const keys = Object.keys(DEFAULT_DISPLAY_SETTINGS);
    const shown = keys.filter((k) => k.startsWith("show"));
    expect(shown).toHaveLength(7);
    // 7 show* keys + 7 representation keys + 1 standalone (completionReminderButton)
    expect(keys).toHaveLength(shown.length * 2 + 1);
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

describe("blankUnless", () => {
  it("empties a slot without unmounting it", () => {
    expect(blankUnless(false)).toBe("vd-blank");
  });

  it("adds nothing at all while the feature is on", () => {
    expect(blankUnless(true)).toBe("");
  });
});
