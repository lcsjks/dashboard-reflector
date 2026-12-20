import type { Student, TopicResult } from "../types";
import { copy, topics } from "../scenario";
import {
  classMedian,
  classRange,
  completionSummary,
  learningTimeScaleMax,
  learningTimeSummary,
} from "./derive";
import { blankUnless, useDisplaySettings } from "./settings";

interface TopicOverviewProps {
  students: Student[];
}

type Segment = keyof Omit<TopicResult, "id">;

const SEGMENTS: readonly Segment[] = ["secure", "developing", "notYet"];

/** The modifier each segment's colour hangs off, in the stylesheet's own case. */
const SEGMENT_CLASS: Record<Segment, string> = {
  secure: "vd-topics__seg--secure",
  developing: "vd-topics__seg--developing",
  notYet: "vd-topics__seg--not-yet",
};

const TOPIC_NAMES: Readonly<Record<string, string>> = copy.topics.names;

/**
 * Stage 4's "By topic, no names" view: the class grouped by topic, where the
 * student table was. Nobody is named, by construction rather than by care — the
 * topic results are class counts, and nothing in the scenario maps a student to
 * a topic.
 *
 * The topic results are read from `scenario` directly, the way `copy` is. They
 * are class-level and the same in every stage, so threading them through a prop
 * would only move the import.
 *
 * It restates the score — the same assessments, broken down by topic — so the
 * score's switch blanks the whole topic table and the score's colours are what
 * colour it. Without them the segments fall back to three shades of the
 * product's own accent, which still tells them apart and says nothing about
 * which end is the problem. There are no threshold lines on the bars: where
 * "secure" starts is the platform's call and it is not drawn as a fact.
 *
 * The class summary under it restates completion and learning time as a range
 * and a median, and answers to their switches the same way the table columns do.
 */
export function TopicOverview({ students }: TopicOverviewProps) {
  const settings = useDisplaySettings();
  const cols = copy.table.columns;

  return (
    <div className={`vd-topics ${settings.scoreColors ? "" : "vd-topics--neutral"}`}>
      <table className={`vd-topics__table ${blankUnless(settings.showScore)}`}>
        <thead>
          <tr>
            <th scope="col" className="vd-topics__th vd-topics__th--name">
              {copy.topics.columnTopic}
            </th>
            <td className="vd-topics__th vd-topics__th--bar" />
            {SEGMENTS.map((segment) => (
              <th key={segment} scope="col" className="vd-topics__th vd-topics__th--count">
                <span className="vd-topics__key">
                  <i
                    className={`vd-topics__swatch ${SEGMENT_CLASS[segment]}`}
                    aria-hidden="true"
                  />
                  {copy.topics.segments[segment]}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {topics.map((topic) => (
            <tr key={topic.id} className="vd-topics__row">
              <th scope="row" className="vd-topics__name">
                {TOPIC_NAMES[topic.id] ?? topic.id}
              </th>
              <td className="vd-topics__cell">
                {/* The counts beside it say the same thing in words. */}
                <span className="vd-topics__bar" aria-hidden="true">
                  {SEGMENTS.map((segment) => (
                    <i
                      key={segment}
                      className={`vd-topics__seg ${SEGMENT_CLASS[segment]}`}
                      style={{ flex: `${topic[segment]} 1 0` }}
                    />
                  ))}
                </span>
              </td>
              {SEGMENTS.map((segment) => (
                <td key={segment} className="vd-topics__count">
                  {topic[segment]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="vd-summary">
        <table className="vd-summary__table">
          <tbody>
            <tr>
              <th scope="row" className="vd-summary__label">
                <span className={blankUnless(settings.showCompletion)}>{cols.completion}</span>
              </th>
              <td className="vd-summary__cell">
                <RangeBar
                  values={students.map((s) => s.courseCompletionPct)}
                  scale={100}
                  shown={settings.showCompletion}
                />
              </td>
              <td className="vd-summary__figures">
                {/* Percentage off blanks the figures and keeps the bar, the same
                    as the progress bars it summarises. */}
                <span className={blankUnless(settings.showCompletion)}>
                  <span className={blankUnless(settings.completionPercentage)}>
                    {completionSummary(students)}
                  </span>
                </span>
              </td>
            </tr>
            <tr>
              <th scope="row" className="vd-summary__label">
                <span className={blankUnless(settings.showLearningTime)}>
                  {settings.learningTimeLabel ? cols.learningTime : cols.learningTimeNeutral}
                </span>
              </th>
              <td className="vd-summary__cell">
                <RangeBar
                  values={students.map((s) => s.learningTimeMin)}
                  scale={learningTimeScaleMax(students)}
                  shown={settings.showLearningTime}
                />
              </td>
              <td className="vd-summary__figures">
                <span className={blankUnless(settings.showLearningTime)}>
                  {learningTimeSummary(students)}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface RangeBarProps {
  values: readonly number[];
  scale: number;
  shown: boolean;
}

/** Lowest to highest as a fill on the track, and the median as a tick across it. */
function RangeBar({ values, scale, shown }: RangeBarProps) {
  const { min, max } = classRange(values);
  const at = (value: number) => `${(value / scale) * 100}%`;

  return (
    <span className={`vd-summary__track ${blankUnless(shown)}`} aria-hidden="true">
      <i className="vd-summary__fill" style={{ left: at(min), width: at(max - min) }} />
      <i className="vd-summary__median" style={{ left: at(classMedian(values)) }} />
    </span>
  );
}
