import { useEffect, useRef, useState } from "react";
import type { DashboardView, DisplayFlag, DisplaySettings } from "../dashboard";
import { copy } from "../scenario";

interface RedesignPanelProps {
  settings: DisplaySettings;
  /** The on/off settings only. The view is not a switch, and has its own way in. */
  onChange: (key: DisplayFlag, value: boolean) => void;
  onViewChange: (view: DashboardView) => void;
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
  key: DisplayFlag;
  label: string;
  /**
   * The label in a view that draws this verdict layer differently. A flag keeps
   * its meaning in every view, so the switch is the same switch; what it is
   * called follows what it now colours.
   */
  labelByView?: Partial<Record<DashboardView, string>>;
}

interface FeatureControl {
  /** The measure itself. Off empties its slot without moving anything. */
  data: DisplayFlag;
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
    representations: [
      {
        key: "scoreColors",
        label: features.score.representation,
        labelByView: {
          progress: features.score.representationProgress,
          topics: features.score.representationTopics,
        },
      },
    ],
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

/** In the order the control sets them out, the vendor's own first. */
const VIEWS: readonly DashboardView[] = ["ranking", "progress", "topics"];

/** The fieldset the fold button opens. One panel on screen, so one id. */
const VIEWS_ID = "redesign-views-options";

export function RedesignPanel({
  settings,
  onChange,
  onViewChange,
  onReset,
  onClose,
  onFinish,
}: RedesignPanelProps) {
  const labels = copy.stage4;
  const views = labels.views;

  /**
   * Whether the view section is unfolded. The panel's own UI state rather than a
   * setting: it is not part of what the dashboard shows, so it is kept out of
   * `DisplaySettings` — Reset changes the settings and leaves this alone — and,
   * like everything else in this stage, out of `Session`. The panel mounts with
   * the controls, so the section starts folded every time the stage opens.
   */
  const [viewsOpen, setViewsOpen] = useState(false);
  const viewsRef = useRef<HTMLFieldSetElement>(null);

  /**
   * The section is last in a list that scrolls, so on a laptop-height screen it
   * opens below the list's visible edge and the click looks like it did nothing
   * but turn the chevron. Bring the options into view as they open — instantly,
   * since nothing on this screen animates, and `nearest` so a list that already
   * shows them does not move.
   */
  useEffect(() => {
    if (viewsOpen) viewsRef.current?.scrollIntoView({ block: "nearest" });
  }, [viewsOpen]);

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
                      {rep.labelByView?.[settings.view] ?? rep.label}
                    </label>
                  ))}
                </div>
              )}
            </section>
          );
        })}

        {/*
          The frame the class is drawn in, last in the list and folded. It is not
          a feature like the seven above it — it changes how all of them are
          shown, not whether one of them is — so it sits under them rather than
          among them. Folded, it still names the view that is on, so the teacher
          can always tell which frame they are looking at.
        */}
        <section className="redesign-views">
          <button
            type="button"
            className="redesign-views__toggle"
            aria-expanded={viewsOpen}
            aria-controls={VIEWS_ID}
            onClick={() => setViewsOpen((open) => !open)}
          >
            <span className="redesign-views__titles">
              <span className="redesign-views__heading">{views.heading}</span>
              <span className="redesign-views__current">
                {views.options[settings.view].join(" ")}
              </span>
            </span>
            <svg
              className="redesign-views__chevron"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              aria-hidden="true"
            >
              <path d="M4 6l4 4 4-4" />
            </svg>
          </button>

          {/* Native radios, drawn as a segmented control the same way the
              switches above are drawn: the input stays focusable and announced,
              and the face beside it is what gets painted. */}
          {viewsOpen && (
            <fieldset id={VIEWS_ID} ref={viewsRef} className="redesign-views__options">
              <legend className="redesign-views__legend">{views.legend}</legend>
              <div className="redesign-segments">
                {VIEWS.map((view) => {
                  const [first, second] = views.options[view];
                  return (
                    <label key={view} className="redesign-segment">
                      <input
                        type="radio"
                        className="redesign-segment__input"
                        name="redesign-view"
                        value={view}
                        checked={settings.view === view}
                        onChange={() => onViewChange(view)}
                      />
                      {/* One child, so the face can centre it and the line
                          break still breaks: a bare <br> in a flex box is a
                          flex item of its own. */}
                      <span className="redesign-segment__face">
                        <span>
                          {first}
                          <br />
                          {second}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
              <p className="redesign-views__hint">{views.hints[settings.view]}</p>
            </fieldset>
          )}
        </section>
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
