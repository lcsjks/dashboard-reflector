import type { ReactNode } from "react";
import type { Student } from "../types";
import { copy, topics } from "../scenario";
import {
  changeRange,
  completionRange,
  learningTimeRange,
  scoreRange,
  topicRange,
  type RangeFigures,
} from "./derive";
import { blankUnless, useDisplaySettings } from "./settings";

interface ClassAggregatesProps {
  students: Student[];
  topicsOpen: boolean;
  onToggleTopics: () => void;
}

const TOPICS_ID = "vd-aggregates-topics";

const TOPIC_NAMES: Readonly<Record<string, string>> = copy.topics.names;

interface RangeRowProps {
  label: string;
  figures: RangeFigures;
  /** Off blanks the numbers, spoken ones included, and leaves the bar. */
  figuresShown?: boolean;
  /** Off blanks the whole row in place. */
  shown?: boolean;
  /** Anything that shares the label's cell. */
  children?: ReactNode;
}

/**
 * One measure over the whole class: lowest to highest, the middle half, the median.
 *
 * The three numbers sit on the bar, each over the point it names. They are the same
 * numbers `spoken` reads out after the label, so the bar as a whole is hidden from
 * a screen reader rather than said twice.
 */
function RangeRow({
  label,
  figures,
  figuresShown = true,
  shown = true,
  children,
}: RangeRowProps) {
  const { at, zero } = figures;
  const numbers = blankUnless(figuresShown);

  return (
    <div
      className={`vd-range-row ${zero ? "vd-range-row--zero" : ""} ${blankUnless(shown)}`}
    >
      <div className="vd-range-row__label">
        <span>
          {label}
          <span className={`vd-sr-only ${numbers}`}>{figures.spoken}</span>
        </span>
        {children}
      </div>
      <div className="vd-range-row__bar" aria-hidden="true">
        <span className="vd-range-bar">
          <i
            className="vd-range-bar__range"
            style={{ left: `${at.min}%`, width: `${at.max - at.min}%` }}
          />
          <i
            className="vd-range-bar__middle"
            style={{ left: `${at.q1}%`, width: `${at.q3 - at.q1}%` }}
          />
          {zero && (
            <>
              <i className="vd-range-bar__zero" />
              <span className="vd-range-bar__zero-label">{zero}</span>
            </>
          )}
          <i className="vd-range-bar__median" style={{ left: `${at.median}%` }} />
          <span className={`vd-range-bar__figure ${numbers}`} style={{ left: `${at.min}%` }}>
            {figures.min}
          </span>
          <b className={`vd-range-bar__figure ${numbers}`} style={{ left: `${at.median}%` }}>
            {figures.median}
          </b>
          <span className={`vd-range-bar__figure ${numbers}`} style={{ left: `${at.max}%` }}>
            {figures.max}
          </span>
        </span>
      </div>
    </div>
  );
}

/**
 * The class card with nobody in it: the same three measures the table has columns
 * for, each drawn once for the whole class. `ClassTable` puts it where the list was.
 *
 * Every row answers to its own measure's switch and blanks in place, as the column
 * would. The colour switch has nothing to do here: the bars carry no verdict, and no
 * band cut-off is drawn on them, because a line nobody explains is a verdict too.
 *
 * In the overall score view the score opens into one bar per topic. Those figures are
 * authored for the class and read from `scenario` directly, the way `copy` is; there
 * is no per-topic change, so the individual progress view has nothing to open.
 */
export function ClassAggregates({
  students,
  topicsOpen,
  onToggleTopics,
}: ClassAggregatesProps) {
  const settings = useDisplaySettings();
  const cols = copy.table.columns;
  const { key, rows, byTopic, topicsHeading } = copy.aggregates;
  const progress = settings.view === "progress";

  return (
    <div className="vd-aggregates">
      <div className="vd-aggregates__key" aria-hidden="true">
        <div className="vd-aggregates__key-items">
          {(["range", "middle", "median"] as const).map((part) => (
            <span key={part} className="vd-aggregates__key-item">
              <i className={`vd-aggregates__swatch vd-aggregates__swatch--${part}`} />
              {key[part]}
            </span>
          ))}
        </div>
      </div>

      {progress ? (
        <RangeRow
          label={rows.change}
          figures={changeRange(students)}
          shown={settings.showScore}
        />
      ) : (
        <>
          <RangeRow
            label={rows.score}
            figures={scoreRange(students)}
            shown={settings.showScore}
          >
            <button
              type="button"
              className="vd-topics-toggle"
              aria-expanded={topicsOpen}
              aria-controls={TOPICS_ID}
              onClick={onToggleTopics}
            >
              {byTopic}
              <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M4 6l4 4 4-4" />
              </svg>
            </button>
          </RangeRow>

          {topicsOpen && (
            <div
              id={TOPICS_ID}
              role="group"
              aria-label={topicsHeading}
              className={`vd-topics ${blankUnless(settings.showScore)}`}
            >
              <div className="vd-topics__heading">{topicsHeading}</div>
              {topics.map((topic) => (
                <RangeRow
                  key={topic.id}
                  label={TOPIC_NAMES[topic.id] ?? topic.id}
                  figures={topicRange(topic)}
                />
              ))}
            </div>
          )}
        </>
      )}

      <RangeRow
        label={cols.completion}
        figures={completionRange(students)}
        figuresShown={settings.completionPercentage}
        shown={settings.showCompletion}
      />
      <RangeRow
        label={settings.learningTimeLabel ? cols.learningTime : cols.learningTimeNeutral}
        figures={learningTimeRange(students)}
        shown={settings.showLearningTime}
      />
    </div>
  );
}
