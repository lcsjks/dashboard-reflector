import type { Band, Student } from "../types";
import { copy } from "../scenario";
import { changeDirection, formatChange, scoreChange } from "./derive";
import { blankUnless, useDisplaySettings } from "./settings";

interface ScorePillProps {
  student: Student;
  band: Band;
}

/**
 * The composite rendered as a fact about a child: a number, a colour and a
 * verdict, with nothing on screen about what went into it.
 *
 * With the band colours switched off the same number stays, alone. The padding
 * and type size do not change, so the row keeps its height and the only thing
 * the teacher loses is the dashboard's opinion.
 *
 * The pill blanks itself rather than letting the cell around it go: a hidden
 * table cell stops painting the row's background, and the striped header and the
 * hover tint would come out full of holes.
 *
 * In the individual progress view the same pill carries the change since last
 * week instead: a signed number and, while the colours are on, a direction tone.
 * No verdict word — "+4" is a fact about one student against themselves, and a
 * label would turn it back into a band. A decline is blue rather than red: the
 * frame is the student's own trajectory, and red is the colour this product uses
 * for a child it has judged.
 *
 * The change restates the score, so the score's own switch blanks it.
 */
export function ScorePill({ student, band }: ScorePillProps) {
  const { view, showScore, scoreColors } = useDisplaySettings();
  const blank = blankUnless(showScore);
  const progress = view === "progress";
  const value = progress ? formatChange(scoreChange(student)) : student.overallScore;

  if (!scoreColors) {
    return (
      <span className={`vd-pill vd-pill--plain ${blank}`}>
        <b className="vd-pill__score">{value}</b>
      </span>
    );
  }

  if (progress) {
    return (
      <span className={`vd-pill vd-pill--${changeDirection(student)} ${blank}`}>
        <i className="vd-pill__dot" aria-hidden="true" />
        <b className="vd-pill__score">{value}</b>
      </span>
    );
  }

  return (
    <span className={`vd-pill vd-pill--${band} ${blank}`}>
      <i className="vd-pill__dot" aria-hidden="true" />
      <b className="vd-pill__score">{value}</b>
      <span className="vd-pill__band">{copy.bands[band]}</span>
    </span>
  );
}
