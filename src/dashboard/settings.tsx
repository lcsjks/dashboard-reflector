import { createContext, useContext } from "react";
import type { ReactNode } from "react";

/**
 * What the dashboard is currently willing to show, and how.
 *
 * This is the same contract as `anchor.tsx`, for the same reason: stage 4 lets a
 * teacher switch parts of the product off, and no component may learn that a
 * stage is doing it. A panel asks whether its own feature is on and renders
 * accordingly — it is never told which stage is running or why.
 *
 * Three kinds of flag, and the difference between the first two is the whole
 * pedagogical point:
 *
 * - `show*` — whether the measure is produced at all. Off means the contents go
 *   blank while the slot stays exactly where it was.
 * - the representation flags — whether the interpretive layer on top of an
 *   unchanged measure is drawn. Off means the same numbers, minus the verdict.
 * - `completionReminderButton` — neither. It is an *action* the product offers
 *   rather than a way of drawing a measure, which is why it is the one flag the
 *   context default leaves off; see `DEFAULT_DISPLAY_SETTINGS` below.
 *
 * And one setting that is not a flag at all. `view` is not a measure, a
 * representation or an action: it is the reference frame the product draws in —
 * every student against the class, every student against their own last week, or
 * the class by topic with nobody named. The vendor picked the first one without
 * saying it had picked anything. Every flag above keeps its meaning in every
 * view: a collect switch blanks whatever form its measure takes there, and a
 * representation flag governs whatever verdict layer that view draws.
 */
export type DashboardView = "ranking" | "progress" | "topics";

export interface DisplaySettings {
  view: DashboardView;

  showScore: boolean;
  scoreColors: boolean;

  showCompletion: boolean;
  completionPercentage: boolean;

  completionReminderButton: boolean;

  showLearningTime: boolean;
  learningTimeLabel: boolean;

  showHints: boolean;
  hintColors: boolean;

  showAccessTime: boolean;
  nightColors: boolean;

  showStreaks: boolean;
  streakWarning: boolean;

  showTaskTime: boolean;
  taskTimeColors: boolean;
}

/** Every key above that is an on/off switch — everything except `view`. */
export type DisplayFlag = {
  [K in keyof DisplaySettings]: DisplaySettings[K] extends boolean ? K : never;
}[keyof DisplaySettings];

/**
 * The product as stages 1-3 show it. Every measure and every representation on,
 * and the one action off.
 *
 * This is the context default, so those stages render without a provider. Their
 * dashboard describes the class and does nothing to it — the completion reminder
 * is the platform's proposal in stage 3 and the teacher's switch in stage 4, and
 * an action button standing in the table header from stage 1 onwards pre-empts
 * the first and is unearned before the second.
 *
 * `settings.test.ts` pins the fourteen measure and representation flags to true,
 * because that is what guarantees the first three stages are untouched by this
 * module existing, and pins the action flag to false, because that is this
 * split's whole content. It pins the view to the vendor's ranked list for the
 * same reason as the fourteen.
 */
export const DEFAULT_DISPLAY_SETTINGS: DisplaySettings = {
  view: "ranking",

  showScore: true,
  scoreColors: true,

  showCompletion: true,
  completionPercentage: true,

  completionReminderButton: false,

  showLearningTime: true,
  learningTimeLabel: true,

  showHints: true,
  hintColors: true,

  showAccessTime: true,
  nightColors: true,

  showStreaks: true,
  streakWarning: true,

  showTaskTime: true,
  taskTimeColors: true,
};

/**
 * The product as the vendor ships it. Every flag on, the action included.
 *
 * Stage 4 opens on this and its Reset restores it, so the teacher can always get
 * the whole product back — including the button, which is theirs to take off
 * because this is the first screen on which taking it off is a decision.
 */
export const VENDOR_DISPLAY_SETTINGS: DisplaySettings = {
  ...DEFAULT_DISPLAY_SETTINGS,
  completionReminderButton: true,
};

const DisplaySettingsContext = createContext<DisplaySettings>(DEFAULT_DISPLAY_SETTINGS);

interface DisplaySettingsProviderProps {
  settings: DisplaySettings;
  children: ReactNode;
}

export function DisplaySettingsProvider({
  settings,
  children,
}: DisplaySettingsProviderProps) {
  return (
    <DisplaySettingsContext.Provider value={settings}>
      {children}
    </DisplaySettingsContext.Provider>
  );
}

export function useDisplaySettings(): DisplaySettings {
  return useContext(DisplaySettingsContext);
}

/**
 * The class that empties a slot without collapsing it.
 *
 * `vd-blank` is `visibility: hidden`, not an unmount. A panel that stops being
 * rendered takes its height with it — `.vd-panel` has no min-height, so three
 * emptied panels would collapse the grid row they sit in, and an emptied score
 * cell would shrink every table row by the pill's padding. Hiding instead of
 * unmounting keeps the geometry to the pixel, which is the exhibit: the shape of
 * the dashboard is unchanged and the knowledge it claimed is gone.
 *
 * It also keeps every `useAnchor` call unconditional, so hook order is stable
 * and the anchor scanner in `stages/script.test.ts` still finds every id.
 */
export function blankUnless(shown: boolean): string {
  return shown ? "" : "vd-blank";
}

/**
 * The class that takes something out of the layout, for the three places stage 4
 * is allowed to restructure the product rather than blank it: the student table
 * while the by-topic view stands in its place, the panel row once all three of
 * its panels are off, and the time-per-task card once it is off.
 *
 * `vd-gone` is `display: none` and still not an unmount, for the second of the
 * two reasons `blankUnless` gives: every `useAnchor` call stays unconditional and
 * the anchor scanner still finds every id. A single measure switched off inside a
 * view is still `blankUnless`, never this.
 */
export function goneUnless(shown: boolean): string {
  return shown ? "" : "vd-gone";
}
