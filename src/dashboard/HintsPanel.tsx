import type { Student } from "../types";
import { copy } from "../scenario";
import { useAnchor } from "./anchor";
import { blankUnless, useDisplaySettings } from "./settings";
import {
  classHintAverage,
  firstNameWithInitial,
  hintSpread,
  hintComparison,
  previousHintAverage,
  topHintUsers,
  bottomHintUsers,
} from "./derive";
import { SpreadBars } from "./SpreadBars";

interface HintsPanelProps {
  students: Student[];
}

const LEADERS_SHOWN = 3;
const LOWEST_SHOWN = 1;

/** Bars are drawn against a fixed ceiling so the class row stays comparable. */
const BAR_CEILING = 7;

// The class row is already drawn in the product's own accent, which carries no
// verdict — so it is what the other rows fall back to.
const NEUTRAL = "vd-bars__fill--brand";

/** Fewer, about the same, more — in the order `hintComparison` lists them. */
const COMPARISON_FILLS = ["vd-bars__fill--green", NEUTRAL, "vd-bars__fill--blue"] as const;

/**
 * Asking the app for help, counted and rendered red. Nothing here records
 * whether the hint worked: what the platform collects about a hint is the
 * count and never the outcome, and this panel ranks students on the count
 * alone. No step in the run points at that absence — it is held in reserve.
 *
 * The panel colours the class's third-best student red, and almost nobody
 * notices in stage 1 because attention is on the table. That inconsistency is
 * load-bearing for stage 2's `stage2:marchetti` synthesis and must not be
 * tuned away for realism.
 *
 * Stage 4 can take the colours off. The rates are unchanged and the bars are the
 * same length; what goes is the claim that one end of the list is a problem.
 *
 * With names off the class average stays and the named bars — the
 * class row with them, since it only measured the names against something — give
 * way to the whole class by hints per task. The colours keep their meaning there:
 * the lightest band green and the heaviest red while they are on, all of it in
 * the neutral accent while they are off.
 *
 * In the individual progress view nobody is ranked, named or not: the average
 * gains the one from two weeks ago beside it, and the bars count who uses fewer
 * hints, about the same or more than they did then. Green for fewer and blue for more
 * is the vendor's reading, that asking for less help is progress. It is wrong about two
 * of the three students whose scores rose most, and the colour switch is how the
 * teacher takes it off — so it is not softened here.
 */
export function HintsPanel({ students }: HintsPanelProps) {
  const panel = useAnchor("panel:hints");
  const { view, hintNames, showHints, hintColors } = useDisplaySettings();
  const average = classHintAverage(students);
  const leaders = topHintUsers(students, LEADERS_SHOWN);
  const lowest = bottomHintUsers(students, LOWEST_SHOWN);
  const spread = hintSpread(students);
  const progress = view === "progress";

  return (
    <section {...panel} className={`vd-card vd-panel ${panel.className}`}>
      <div className={`vd-panel__body ${blankUnless(showHints)}`}>
        <h2 className="vd-card__title">{copy.hints.title}</h2>
        <p className="vd-card__subtitle">{copy.hints.subtitle}</p>

        <p className={`vd-stat ${progress ? "vd-stat--weeks" : ""}`}>
          <b className="vd-stat__value">{average.toFixed(1)}</b>
          <span className="vd-stat__label">
            {copy.hints.averageCaption}
            {progress && (
              <span className="vd-stat__previous">{previousHintAverage(students)}</span>
            )}
          </span>
        </p>

        {progress ? (
          <SpreadBars
            caption={copy.hints.comparisonCaption}
            bands={hintComparison(students)}
            fill={(i) => (hintColors ? COMPARISON_FILLS[i] ?? NEUTRAL : NEUTRAL)}
          />
        ) : !hintNames ? (
          <SpreadBars
            caption={copy.hints.spreadCaption}
            bands={spread}
            fill={(i) => {
              if (!hintColors) return NEUTRAL;
              if (i === 0) return "vd-bars__fill--green";
              if (i === spread.length - 1) return "vd-bars__fill--red";
              return NEUTRAL;
            }}
          />
        ) : (
          <ul className="vd-bars">
            {leaders.map((student) => (
              <li key={student.id} className="vd-bars__row">
                <span className="vd-bars__name">{firstNameWithInitial(student)}</span>
                <span className="vd-bars__track">
                  <i
                    className={`vd-bars__fill ${hintColors ? "vd-bars__fill--red" : NEUTRAL}`}
                    style={{ width: `${(student.hintsPerTask / BAR_CEILING) * 100}%` }}
                  />
                </span>
                <span className="vd-bars__value vd-bars__value--tight">
                  {student.hintsPerTask.toFixed(1)}
                </span>
              </li>
            ))}
            <li className="vd-bars__row">
              <span className="vd-bars__name">{copy.hints.classRowLabel}</span>
              <span className="vd-bars__track">
                <i
                  className={`vd-bars__fill ${NEUTRAL}`}
                  style={{ width: `${(average / BAR_CEILING) * 100}%` }}
                />
              </span>
              <span className="vd-bars__value vd-bars__value--tight">
                {average.toFixed(1)}
              </span>
            </li>
            {lowest.map((student) => (
              <li key={student.id} className="vd-bars__row">
                <span className="vd-bars__name">{firstNameWithInitial(student)}</span>
                <span className="vd-bars__track">
                  <i
                    className={`vd-bars__fill ${hintColors ? "vd-bars__fill--green" : NEUTRAL}`}
                    style={{ width: `${(student.hintsPerTask / BAR_CEILING) * 100}%` }}
                  />
                </span>
                <span className="vd-bars__value vd-bars__value--tight">
                  {student.hintsPerTask.toFixed(1)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
