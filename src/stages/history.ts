import type { Session } from "../types";

/**
 * Browser history entries for the run.
 *
 * Every Continue pushes one entry carrying the new position, so browser Back
 * and Forward move one step at a time. The entries carry state only — no URL
 * change, no persistence — and a reload starts a fresh run exactly as before.
 *
 * The `load` id is made once per page load. An entry from before a reload is
 * not ours, and the popstate listener bounces past it rather than putting the
 * run on a step the new page load never visited.
 */

export interface HistoryEntry {
  reflector: true;
  load: string;
  index: number;
  stage: Session["stage"];
  subStep: number;
}

/** One id per page load, built without `crypto.randomUUID` — unavailable on `file://`. */
export function makeLoadId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function entryFor(
  load: string,
  index: number,
  stage: Session["stage"],
  subStep: number,
): HistoryEntry {
  return { reflector: true, load, index, stage, subStep };
}

/** Whether a popstate event's state is an entry this page load wrote. */
export function isOwnEntry(state: unknown, load: string): state is HistoryEntry {
  return (
    typeof state === "object" &&
    state !== null &&
    (state as HistoryEntry).reflector === true &&
    (state as HistoryEntry).load === load
  );
}
