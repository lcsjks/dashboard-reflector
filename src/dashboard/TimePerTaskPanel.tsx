import type { Student } from "../types";
import { copy } from "../scenario";
import {
  bucketRoster,
  firstNameWithInitial,
  formatTaskTime,
  studentTally,
  timePerTaskBuckets,
  type TimeBucketId,
} from "./derive";

import { useAnchor } from "./anchor";
import { blankUnless, useDisplaySettings } from "./settings";

interface TimePerTaskPanelProps {
  students: Student[];
}

const NAMES_SHOWN = 3;

const BUCKETS: readonly TimeBucketId[] = ["fast", "middle", "slow"];

/**
 * Three buckets, green through red, over a mean that cannot tell a student who
 * clicks through without reading from one who works steadily — they land in the
 * same bucket at the same number. The panel also has the polarity backwards for
 * the two students in the hints comparison, for free.
 *
 * The bucket labels were always neutral: "under 4 min" says nothing about
 * whether four minutes is good. All the judgement is in the green and the red,
 * so switching the colours off leaves the same three groups with no ranking
 * between them.
 */
export function TimePerTaskPanel({ students }: TimePerTaskPanelProps) {
  const panel = useAnchor("panel:time-per-task");
  const { showTaskTime, taskTimeColors } = useDisplaySettings();
  const buckets = timePerTaskBuckets(students);

  return (
    <section {...panel} className={`vd-card vd-panel vd-panel--wide ${panel.className}`}>
      <div className={`vd-panel__body ${blankUnless(showTaskTime)}`}>
        <h2 className="vd-card__title">{copy.timePerTask.title}</h2>
        <p className="vd-card__subtitle">{copy.timePerTask.subtitle}</p>

        <div className="vd-buckets">
          {BUCKETS.map((id) => {
            const members = buckets[id];
            return (
              <div
                key={id}
                className={`vd-bucket vd-bucket--${taskTimeColors ? id : "neutral"}`}
              >
                <h3 className="vd-bucket__title">{copy.timePerTask.buckets[id]}</h3>
                <p className="vd-bucket__roster">{bucketRoster(members, NAMES_SHOWN)}</p>
                {/* Not aria-hidden: each dot names a student and their actual
                    time, so the caption's "one dot per student" is inspectable. */}
                <div className="vd-bucket__dots">
                  {members.map((student) => {
                    const tip = `${firstNameWithInitial(student)} · ${formatTaskTime(student.avgSecPerTask)}`;
                    return (
                      <i
                        key={student.id}
                        className="vd-bucket__dot"
                        data-tip={tip}
                        role="img"
                        aria-label={tip}
                      />
                    );
                  })}
                </div>
                <p className="vd-bucket__count">{studentTally(members.length)}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
