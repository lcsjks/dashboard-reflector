import type { Student } from "../types";
import { copy } from "../scenario";
import { useAnchor } from "./anchor";
import { blankUnless, useDisplaySettings } from "./settings";
import {
  anonymousStreakAlert,
  firstNameWithInitial,
  streakAlert,
  streakLeaders,
  streakSpread,
  streakComparison,
} from "./derive";
import { SpreadBars } from "./SpreadBars";

interface StreakPanelProps {
  students: Student[];
}

const LEADERS_SHOWN = 4;

/**
 * A leaderboard for consecutive days of practice, which measures showing up and
 * nothing else. The alert quotes a class-wide count, so it is assembled from
 * the roster rather than written out — see `streakAlert`.
 *
 * The alert is one sentence doing two jobs: it reports how many students are on
 * a run, and it tells the teacher to go and talk to the ones who are not. Stage
 * 4 takes the whole line, because the sentence cannot be half-said.
 *
 * With names off, four nameless bars would still be a ranking with
 * the labels torn off. So the panel shows the whole class by streak length
 * instead, and the alert counts the ended runs rather than naming them.
 *
 * The individual progress view ranks nobody against anybody, so the leaderboard
 * goes there whether or not this panel names students: what is left is how many
 * kept, started or ended a run over the last two weeks.
 */
export function StreakPanel({ students }: StreakPanelProps) {
  const panel = useAnchor("panel:streak");
  const { view, streakNames, showStreaks, streakWarning } = useDisplaySettings();
  const leaders = streakLeaders(students, LEADERS_SHOWN);
  const longest = leaders[0]?.streakDays ?? 1;

  return (
    <section {...panel} className={`vd-card vd-panel ${panel.className}`}>
      <div className={`vd-panel__body ${blankUnless(showStreaks)}`}>
        <h2 className="vd-card__title">{copy.streak.title}</h2>
        <p className="vd-card__subtitle">{copy.streak.subtitle}</p>

        {view === "progress" ? (
          <SpreadBars
            caption={copy.streak.comparisonCaption}
            bands={streakComparison(students)}
            fill={() => "vd-bars__fill--green"}
          />
        ) : !streakNames ? (
          <SpreadBars
            caption={copy.streak.spreadCaption}
            bands={streakSpread(students)}
            fill={() => "vd-bars__fill--green"}
          />
        ) : (
          <ul className="vd-bars">
            {leaders.map((student) => (
              <li key={student.id} className="vd-bars__row">
                <span className="vd-bars__name">{firstNameWithInitial(student)}</span>
                <span className="vd-bars__track">
                  <i
                    className="vd-bars__fill vd-bars__fill--green"
                    style={{ width: `${(student.streakDays / longest) * 100}%` }}
                  />
                </span>
                <span className="vd-bars__value">
                  {student.streakDays} {copy.streak.unit}
                </span>
              </li>
            ))}
          </ul>
        )}

        <p className={`vd-alert ${blankUnless(streakWarning)}`}>
          {streakNames ? streakAlert(students) : anonymousStreakAlert(students)}
        </p>
      </div>
    </section>
  );
}
