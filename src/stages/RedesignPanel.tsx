import { useState } from "react";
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
 * One option of a measure that is being collected: whether the dashboard interprets
 * it, whether its panel names students, or — for "Course completion" — whether the
 * product offers to act on it.
 */
interface OptionControl {
  key: DisplayFlag;
  label: string;
  /**
   * The label in a view that draws this verdict layer differently. A flag keeps
   * its meaning in every view, so the switch is the same switch; what it is
   * called follows what it now colours.
   */
  labelByView?: Partial<Record<DashboardView, string>>;
  /** The accessible name, where several sections share one visible label. */
  spoken?: string;
  /** What the folded section says about this option while it is off. */
  offNote: string;
  /** The view in which the option has nothing to act on, so it is not offered. */
  hiddenIn?: DashboardView;
}

/** One section per feature: whether the measure exists and, folded under it, how. */
interface FeatureControl {
  /** The measure itself. Off empties its slot without moving anything. */
  data: DisplayFlag;
  options: readonly OptionControl[];
  name: string;
}

const features = copy.stage4.features;
const { offNotes } = features;

/** "Name students", which reads the same in all four panel sections. */
function namesOption(key: DisplayFlag, panel: string): OptionControl {
  return {
    key,
    label: features.names,
    spoken: `${features.namesIn} ${panel}`,
    offNote: offNotes.names,
  };
}

/**
 * In the order the doc lists them, which is roughly the order the dashboard
 * reads in: the three table columns, then the panels.
 */
const CONTROLS: readonly FeatureControl[] = [
  {
    data: "showScore",
    name: features.score.name,
    options: [
      {
        key: "scoreColors",
        label: features.score.representation,
        labelByView: { progress: features.score.representationProgress },
        offNote: offNotes.colours,
      },
    ],
  },
  {
    data: "showCompletion",
    name: features.completion.name,
    options: [
      {
        key: "completionPercentage",
        label: features.completion.representation,
        offNote: offNotes.percentage,
      },
      {
        key: "completionReminderButton",
        label: "Completion reminder",
        offNote: offNotes.reminder,
      },
    ],
  },
  {
    data: "showLearningTime",
    name: features.learningTime.name,
    options: [
      {
        key: "learningTimeLabel",
        label: features.learningTime.representation,
        offNote: offNotes.timeOnPlatform,
      },
    ],
  },
  {
    data: "showHints",
    name: features.hints.name,
    options: [
      { key: "hintColors", label: features.hints.representation, offNote: offNotes.colours },
      // The individual progress view counts changes in hint use and names nobody.
      { ...namesOption("hintNames", features.hints.name), hiddenIn: "progress" },
    ],
  },
  {
    data: "showAccessTime",
    name: features.accessTime.name,
    options: [
      {
        key: "nightColors",
        label: features.accessTime.representation,
        offNote: offNotes.lateNight,
      },
      namesOption("accessTimeNames", features.accessTime.name),
    ],
  },
  {
    data: "showStreaks",
    name: features.streaks.name,
    options: [
      {
        key: "streakWarning",
        label: features.streaks.representation,
        offNote: offNotes.warning,
      },
      namesOption("streakNames", features.streaks.name),
    ],
  },
  {
    data: "showTaskTime",
    name: features.taskTime.name,
    options: [
      {
        key: "taskTimeColors",
        label: features.taskTime.representation,
        offNote: offNotes.colours,
      },
      namesOption("taskTimeNames", features.taskTime.name),
    ],
  },
];

function optionsIn(control: FeatureControl, view: DashboardView): readonly OptionControl[] {
  return control.options.filter((option) => option.hiddenIn !== view);
}

/**
 * "late-night highlight off · names off" — which of a section's options are off, for
 * the line under its name while it is folded. Empty when none is, and when the
 * measure itself is off: its options are not in question then.
 *
 * It says what one section is set to and nothing more. No line here adds sections
 * up, because nothing in this run counts the teacher's choices.
 */
export function sectionOffNote(
  section: DisplayFlag,
  settings: DisplaySettings,
  view: DashboardView,
): string {
  const control = CONTROLS.find((c) => c.data === section);
  if (!control || !settings[section]) return "";
  return optionsIn(control, view)
    .filter((option) => !settings[option.key])
    .map((option) => option.offNote)
    .join(" · ");
}

/** What the last section's button opens. One panel, so one id. */
const VIEWS_ID = "redesign-views-options";

/**
 * Everything that unfolds here does so inside a list that scrolls, so near its foot
 * a click can look like it did nothing but turn the chevron. Bring what it opened
 * into view — after React has drawn it, instantly, since nothing on this screen
 * animates, and `nearest` so a list that already shows it does not move.
 */
function revealOnceDrawn(id: string) {
  window.requestAnimationFrame(() =>
    document.getElementById(id)?.scrollIntoView({ block: "nearest" }),
  );
}

/** Points right while folded and down while open; the button's own state turns it. */
function Chevron() {
  return (
    <svg
      className="redesign-chevron"
      width="14"
      height="14"
      viewBox="0 0 16 16"
      aria-hidden="true"
    >
      <path d="M4 6l4 4 4-4" />
    </svg>
  );
}

interface SegmentsProps<T extends string> {
  /** The radio group's name, unique in the panel. */
  name: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onPick: (value: T) => void;
}

/**
 * Native radios, drawn as a segmented control the same way the switches are drawn:
 * the input stays focusable and announced, and the face beside it is what gets
 * painted. The fieldset around it supplies the group's name.
 */
function Segments<T extends string>({ name, options, value, onPick }: SegmentsProps<T>) {
  return (
    <div className="redesign-segments">
      {options.map((option) => (
        <label key={option.value} className="redesign-segment">
          <input
            type="radio"
            className="redesign-segment__input"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onPick(option.value)}
          />
          <span className="redesign-segment__face">{option.label}</span>
        </label>
      ))}
    </div>
  );
}

export function RedesignPanel({
  settings,
  onChange,
  onViewChange,
  onReset,
  onClose,
  onFinish,
}: RedesignPanelProps) {
  const labels = copy.stage4;
  const { views, detail, order } = labels;
  const { view, alphabetical, aggregatesOnly } = settings;

  /**
   * What is unfolded: which of the seven sections, and the one under them. The
   * panel's own UI state rather than settings, because it is not part of what the
   * dashboard shows: it is kept out of `DisplaySettings` — Reset changes the settings
   * and leaves these alone — and, like everything else in this stage, out of
   * `Session`. The panel mounts with the controls, so everything starts folded every
   * time the stage opens.
   */
  const [openSections, setOpenSections] = useState<ReadonlySet<DisplayFlag>>(new Set());
  const [viewsOpen, setViewsOpen] = useState(false);

  const toggleSection = (section: DisplayFlag, optionsId: string) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (!next.delete(section)) next.add(section);
      return next;
    });
    revealOnceDrawn(optionsId);
  };

  const listOrder = alphabetical ? order.summary.alphabetical : order.summary.score;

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
          // A section stays marked open while its measure is off, so switching the
          // measure back on finds it as the teacher left it.
          const open = collected && openSections.has(control.data);
          const note = open ? "" : sectionOffNote(control.data, settings, view);
          const optionsId = `redesign-${control.data}-options`;
          const noteId = `redesign-${control.data}-note`;
          return (
            <section key={control.data} className="redesign-feature">
              <div className="redesign-feature__head">
                {/* `aria-disabled` and not `disabled`: with the measure off there is
                    nothing to unfold, but the teacher tabbing through the list should
                    still meet the section and hear that it is unavailable. */}
                <button
                  type="button"
                  className="redesign-feature__toggle"
                  aria-label={`${control.name} ${features.optionsSuffix}`}
                  aria-expanded={open}
                  aria-controls={optionsId}
                  aria-describedby={note ? noteId : undefined}
                  aria-disabled={!collected}
                  onClick={() => {
                    if (collected) toggleSection(control.data, optionsId);
                  }}
                >
                  <Chevron />
                  <span className="redesign-feature__titles">
                    <span
                      className={`redesign-feature__name ${
                        collected ? "" : "redesign-feature__name--off"
                      }`}
                    >
                      {control.name}
                    </span>
                    {note && (
                      <span id={noteId} className="redesign-feature__note">
                        {note}
                      </span>
                    )}
                  </span>
                </button>
                {/* The switch carries no visible text, so it borrows the metric's. */}
                <label className="redesign-switch">
                  <input
                    type="checkbox"
                    className="redesign-switch__input"
                    aria-label={control.name}
                    checked={collected}
                    onChange={(event) => onChange(control.data, event.target.checked)}
                  />
                  <span className="redesign-switch__track">
                    <i className="redesign-switch__knob" />
                  </span>
                </label>
              </div>

              {/*
                The options go with the measure and with the fold, but the flags
                behind them do not: onChange only ever writes the key it was handed,
                so a teacher who switches a measure back on finds the interpretive
                layer exactly as they left it.
              */}
              {open && (
                <div id={optionsId} className="redesign-feature__options">
                  {optionsIn(control, view).map((option) => (
                    <label key={option.key} className="redesign-check">
                      <input
                        type="checkbox"
                        className="redesign-check__input"
                        aria-label={option.spoken}
                        checked={settings[option.key]}
                        onChange={(event) => onChange(option.key, event.target.checked)}
                      />
                      <i className="redesign-check__box" />
                      {option.labelByView?.[view] ?? option.label}
                    </label>
                  ))}
                </div>
              )}
            </section>
          );
        })}

        {/*
          How the class is shown, last in the list: the view, whether it lists
          students, and in what order. None of it is a feature like the seven above —
          it changes how all of them are drawn, not whether one of them is — so it
          sits under them rather than among them. Folded, one line still says what is
          on, so the teacher can always tell which frame they are looking at.
        */}
        <section className="redesign-views">
          <button
            type="button"
            className="redesign-views__toggle"
            aria-expanded={viewsOpen}
            aria-controls={VIEWS_ID}
            onClick={() => {
              setViewsOpen((open) => !open);
              revealOnceDrawn(VIEWS_ID);
            }}
          >
            <Chevron />
            <span className="redesign-views__titles">
              <span className="redesign-views__heading">{views.heading}</span>
              <span className="redesign-views__current">
                {views.summary[view]} · {aggregatesOnly ? detail.summary : listOrder}
              </span>
            </span>
          </button>

          {viewsOpen && (
            <div id={VIEWS_ID} className="redesign-views__body">
              <fieldset className="redesign-views__view">
                <legend className="redesign-views__legend">{views.legend}</legend>
                <Segments
                  name="redesign-view"
                  options={[
                    { value: "ranking", label: views.options.ranking },
                    { value: "progress", label: views.options.progress },
                  ]}
                  value={view}
                  onPick={onViewChange}
                />
              </fieldset>

              <fieldset className="redesign-views__detail">
                <legend className="redesign-views__legend">{detail.legend}</legend>
                <Segments
                  name="redesign-detail"
                  options={[
                    { value: "each", label: detail.options.each },
                    { value: "aggregates", label: detail.options.aggregates },
                  ]}
                  value={aggregatesOnly ? "aggregates" : "each"}
                  onPick={(picked) => {
                    onChange("aggregatesOnly", picked === "aggregates");
                    revealOnceDrawn(VIEWS_ID);
                  }}
                />
              </fieldset>

              {/* A question about the list, so it hangs under "Every student" and goes
                  when there is no list. The setting behind it is left alone. */}
              {!aggregatesOnly && (
                <fieldset className="redesign-views__order">
                  <legend className="redesign-views__order-legend">{order.legend}</legend>
                  <Segments
                    name="redesign-order"
                    options={[
                      { value: "score", label: order.options.score },
                      { value: "alphabetical", label: order.options.alphabetical },
                    ]}
                    value={alphabetical ? "alphabetical" : "score"}
                    onPick={(picked) => onChange("alphabetical", picked === "alphabetical")}
                  />
                </fieldset>
              )}
            </div>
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
