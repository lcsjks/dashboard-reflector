import { describe, expect, it } from "vitest";
import { entryFor, isOwnEntry, makeLoadId } from "./history";

describe("history entries", () => {
  it("builds an entry carrying the run position", () => {
    const entry = entryFor("load-1", 3, 2, 5);
    expect(entry).toEqual({
      reflector: true,
      load: "load-1",
      index: 3,
      stage: 2,
      subStep: 5,
    });
  });

  it("makes a distinct load id per call", () => {
    const a = makeLoadId();
    const b = makeLoadId();
    expect(a).not.toBe(b);
    expect(a.length).toBeGreaterThan(0);
  });

  it("recognises its own entries", () => {
    const entry = entryFor("load-1", 0, 1, 0);
    expect(isOwnEntry(entry, "load-1")).toBe(true);
  });

  it("rejects entries from a different page load", () => {
    const entry = entryFor("load-1", 0, 1, 0);
    expect(isOwnEntry(entry, "load-2")).toBe(false);
  });

  it("rejects entries without the reflector marker", () => {
    expect(isOwnEntry(null, "load-1")).toBe(false);
    expect(isOwnEntry(undefined, "load-1")).toBe(false);
    expect(isOwnEntry({}, "load-1")).toBe(false);
    expect(isOwnEntry({ reflector: false, load: "load-1" }, "load-1")).toBe(false);
    expect(isOwnEntry("not-an-object", "load-1")).toBe(false);
  });

  it("rejects entries with a missing load field", () => {
    expect(isOwnEntry({ reflector: true }, "load-1")).toBe(false);
  });
});
