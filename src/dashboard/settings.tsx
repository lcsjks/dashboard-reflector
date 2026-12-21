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
 * Four kinds of flag, and the difference between the first two is the whole
 * pedagogical point. The first three belong to a measure:
 *
 * - `show*` — whether the measure is produced at all. Off means the contents go
 *   blank while the slot stays exactly where it was.
 * - the representation flags — whether the interpretive layer on top of an
 *   unchanged measure is drawn. Off means the same numbers, minus the verdict.
 * - `*Names` — whether a panel names students. Off, it says the same things about
 *   the class with nobody named. One flag per panel rather than one for all of
 *   them, because the panels are not equally sensitive. Only the four panel
 *   measures have one: the class list names every student it lists.
 * - `completionReminderButton` — none of these. It is an *action* the product
 *   offers rather than a way of drawing a measure, which is why it is the one of
 *   them the context default leaves off; see `DEFAULT_DISPLAY_SETTINGS` below.
 *
 * And three settings about how the class is shown rather than about any measure:
 *
 * - `view` — the reference frame: every student against the class, or every
 *   student against their own result two weeks ago. The vendor picked the first
 *   one without saying it had picked anything.
 * - `alphabetical` — the order of the class list: by the score the view shows, or
 *   by surname. It never reaches the panels.
 * - `aggregatesOnly` — whether the class card lists students at all, or shows the
 *   whole class as ranges. It never reaches the panels either.
 *
 * Every flag above keeps its meaning whatever these three are set to: a collect
 * switch blanks whatever form its measure takes there, and a representation flag
 * governs whatever verdict layer is drawn there.
 */
export type DashboardView = "ranking" | "progress";

export interface DisplaySettings {
  view: DashboardView;
  alphabetical: boolean;
  aggregatesOnly: boolean;

  showScore: boolean;
  scoreColors: boolean;

  showCompletion: boolean;
  completionPercentage: boolean;

  completionReminderButton: boolean;

  showLearningTime: boolean;
  learningTimeLabel: boolean;

  showHints: boolean;
  hintColors: boolean;
  hintNames: boolean;

  showAccessTime: boolean;
  nightColors: boolean;
  accessTimeNames: boolean;

  showStreaks: boolean;
  streakWarning: boolean;
  streakNames: boolean;

  showTaskTime: boolean;
  taskTimeColors: boolean;
  taskTimeNames: boolean;
}

/** Every key above that is an on/off switch — everything except `view`. */
export type DisplayFlag = {
  [K in keyof DisplaySettings]: DisplaySettings[K] extends boolean ? K : never;
}[keyof DisplaySettings];

/**
 * The product as stages 1-3 show it. Every measure, every representation and
 * every name on, and the one action off.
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
 * split's whole content. It pins the vendor's ranked list, every student in it,
 * and the four names flags for the same reason as the fourteen.
 */
export const DEFAULT_DISPLAY_SETTINGS: DisplaySettings = {
  view: "ranking",
  alphabetical: false,
  aggregatesOnly: false,

  showScore: true,
  scoreColors: true,

  showCompletion: true,
  completionPercentage: true,

  completionReminderButton: false,

  showLearningTime: true,
  learningTimeLabel: true,

  showHints: true,
  hintColors: true,
  hintNames: true,

  showAccessTime: true,
  nightColors: true,
  accessTimeNames: true,

  showStreaks: true,
  streakWarning: true,
  streakNames: true,

  showTaskTime: true,
  taskTimeColors: true,
  taskTimeNames: true,
};

/**
 * The product as the vendor ships it: the default with the action switched on.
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
 * The class that takes something out of the layout, for the three things stage 4
 * is allowed to remove rather than blank: the panel row once all three of its
 * panels are off, the time-per-task card once it is off, and the student table
 * while `aggregatesOnly` shows the whole class in its place.
 *
 * `vd-gone` is `display: none` and still not an unmount, for the second of the
 * two reasons `blankUnless` gives: every `useAnchor` call stays unconditional and
 * the anchor scanner still finds every id. A single measure switched off inside a
 * view is still `blankUnless`, never this.
 */
export function goneUnless(shown: boolean): string {
  return shown ? "" : "vd-gone";
}
