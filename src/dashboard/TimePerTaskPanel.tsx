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
import { blankUnless, goneUnless, useDisplaySettings } from "./settings";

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
 *
 * The by-topic view keeps the three groups and the dots and drops the names: no
 * roster under a heading, no name in a tooltip, and no space held open for the
 * rosters either, so the dots sit right under each heading.
 */
export function TimePerTaskPanel({ students }: TimePerTaskPanelProps) {
  const panel = useAnchor("panel:time-per-task");
  const { view, showTaskTime, taskTimeColors } = useDisplaySettings();
  const buckets = timePerTaskBuckets(students);
  const anonymous = view === "topics";

  // Switched off, the card is a full-width empty box with nothing beside it to
  // hold a place for, so it leaves the layout rather than blanking in it.
  return (
    <section
      {...panel}
      className={`vd-card vd-panel vd-panel--wide ${panel.className} ${goneUnless(showTaskTime)}`}
    >
      <div className={`vd-panel__body ${blankUnless(showTaskTime)}`}>
        <h2 className="vd-card__title">{copy.timePerTask.title}</h2>
        <p className="vd-card__subtitle">{copy.timePerTask.subtitle}</p>

        <div className={`vd-buckets ${anonymous ? "vd-buckets--anonymous" : ""}`}>
          {BUCKETS.map((id) => {
            const members = buckets[id];
            return (
              <div
                key={id}
                className={`vd-bucket vd-bucket--${taskTimeColors ? id : "neutral"}`}
              >
                <h3 className="vd-bucket__title">{copy.timePerTask.buckets[id]}</h3>
                {!anonymous && (
                  <p className="vd-bucket__roster">{bucketRoster(members, NAMES_SHOWN)}</p>
                )}
                {/* Not aria-hidden: each dot names a student and their actual
                    time, so the caption's "one dot per student" is inspectable.
                    In the by-topic view it carries the time alone. */}
                <div className="vd-bucket__dots">
                  {members.map((student) => {
                    const time = formatTaskTime(student.avgSecPerTask);
                    const tip = anonymous ? time : `${firstNameWithInitial(student)} · ${time}`;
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
