import type { DisplaySettings } from "../dashboard";
import { copy } from "../scenario";

interface RedesignPanelProps {
  settings: DisplaySettings;
  onChange: (key: keyof DisplaySettings, value: boolean) => void;
  onReset: () => void;
  /** The panel puts itself away at every width now, so this is reachable in both. */
  onClose: () => void;
  /**
   * The same handler the corner card's Finish carries. Two buttons, one exit: the
   * card is on screen only while the panel is shut, so whichever of the two the
   * teacher can see is the only one there is.
   */
  onFinish: () => void;
}

/**
 * One row per feature: whether the measure exists, and — nested under it —
 * whether the dashboard interprets it. For most features there is exactly one
 * interpretive device; "Course completion" has two (percentage and reminder button).
 */
interface RepresentationControl {
  key: keyof DisplaySettings;
  label: string;
}

interface FeatureControl {
  /** The measure itself. Off empties its slot without moving anything. */
  data: keyof DisplaySettings;
  /** One or more devices that turn the measure into a verdict. */
  representations: readonly RepresentationControl[];
  copy: { name: string; representation?: string };
}

const features = copy.stage4.features;

/**
 * In the order the doc lists them, which is roughly the order the dashboard
 * reads in: the three table columns, then the panels.
 */
const CONTROLS: readonly FeatureControl[] = [
  {
    data: "showScore",
    representations: [{ key: "scoreColors", label: features.score.representation }],
    copy: features.score,
  },
  {
    data: "showCompletion",
    representations: [
      { key: "completionPercentage", label: features.completion.representation },
      { key: "completionReminderButton", label: "Completion reminder" },
    ],
    copy: features.completion,
  },
  {
    data: "showLearningTime",
    representations: [{ key: "learningTimeLabel", label: features.learningTime.representation }],
    copy: features.learningTime,
  },
  {
    data: "showHints",
    representations: [{ key: "hintColors", label: features.hints.representation }],
    copy: features.hints,
  },
  {
    data: "showAccessTime",
    representations: [{ key: "nightColors", label: features.accessTime.representation }],
    copy: features.accessTime,
  },
  {
    data: "showStreaks",
    representations: [{ key: "streakWarning", label: features.streaks.representation }],
    copy: features.streaks,
  },
  {
    data: "showTaskTime",
    representations: [{ key: "taskTimeColors", label: features.taskTime.representation }],
    copy: features.taskTime,
  },
];

export function RedesignPanel({
  settings,
  onChange,
  onReset,
  onClose,
  onFinish,
}: RedesignPanelProps) {
  const labels = copy.stage4;

  return (
    <aside className="redesign-panel" aria-label={labels.kicker}>
      <div className="redesign-panel__head">
        <span className="redesign-panel__title">{labels.panelTitle}</span>
        <button type="button" className="redesign-panel__reset" onClick={onReset}>
          {labels.resetLabel}
        </button>
      </div>

      <div className="redesign-panel__list">
        {CONTROLS.map((control) => {
          const collected = settings[control.data];
          return (
            <section key={control.data} className="redesign-feature">
              <div className="redesign-feature__head">
                <span
                  className={`redesign-feature__name ${
                    collected ? "" : "redesign-feature__name--off"
                  }`}
                >
                  {control.copy.name}
                </span>
                {/* The switch carries no visible text, so it borrows the metric's. */}
                <label className="redesign-switch">
                  <input
                    type="checkbox"
                    className="redesign-switch__input"
                    aria-label={control.copy.name}
                    checked={collected}
                    onChange={(event) => onChange(control.data, event.target.checked)}
                  />
                  <span className="redesign-switch__track">
                    <i className="redesign-switch__knob" />
                  </span>
                </label>
              </div>

              {/*
                The representation goes with the measure, but the flag behind it
                does not: onChange only ever writes the key it was handed, so a
                teacher who switches a measure back on finds the interpretive
                layer exactly as they left it.
              */}
              {collected && (
                <div className="redesign-feature__representations">
                  {control.representations.map((rep) => (
                    <label key={rep.key} className="redesign-check">
                      <input
                        type="checkbox"
                        className="redesign-check__input"
                        checked={settings[rep.key]}
                        onChange={(event) => onChange(rep.key, event.target.checked)}
                      />
                      <i className="redesign-check__box" />
                      {rep.label}
                    </label>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/*
        Pinned under the list rather than after it. The switches scroll inside the
        panel now, so the two things the teacher can do with the panel as a whole
        stay at the foot of it however far into the seven features they have read —
        and in the drawer layout, where the panel is over the product, Finish is
        the last thing in the column instead of something behind it.
      */}
      <div className="redesign-panel__foot">
        <button type="button" className="redesign-panel__close" onClick={onClose}>
          {labels.closePanelLabel}
        </button>
        <button type="button" className="redesign-panel__finish" onClick={onFinish}>
          {labels.finishLabel}
        </button>
      </div>
    </aside>
  );
}
