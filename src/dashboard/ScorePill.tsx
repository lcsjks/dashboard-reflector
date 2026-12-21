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
 * With the band colours switched off the pill stays, in neutral grey with no dot
 * and no verdict. Its height and type size do not change, so the row does not move
 * and the only thing the teacher loses is the dashboard's opinion.
 *
 * The pill blanks itself rather than letting the cell around it go: a hidden
 * table cell stops painting the row's background, and the striped header and the
 * hover tint would come out full of holes.
 *
 * In the individual progress view the cell reads "35 → 46" and the same pill
 * carries the change between the two: a signed number and, while the colours are
 * on, a direction tone. The two scores never take a colour. No verdict word: "+4"
 * is a fact about one student against themselves, and a label would turn it back
 * into a band. A decline is blue rather than red: the frame is the student's own
 * trajectory, and red is the colour this product uses for a child it has judged.
 *
 * All three numbers are the score, so the score's own switch blanks them together.
 */
export function ScorePill({ student, band }: ScorePillProps) {
  const { view, showScore, scoreColors } = useDisplaySettings();
  const blank = blankUnless(showScore);

  if (view === "progress") {
    const sr = copy.table.scoreWeeksSr;
    return (
      <span className={`vd-weeks ${blank}`}>
        <span className="vd-weeks__scores">
          <span className="vd-sr-only">{`${sr.previous} `}</span>
          <span className="vd-weeks__previous">{student.previousScore}</span>
          <span className="vd-weeks__arrow" aria-hidden="true">
            →
          </span>
          <span className="vd-sr-only">{`, ${sr.thisWeek} `}</span>
          <b className="vd-weeks__now">{student.overallScore}</b>
          <span className="vd-sr-only">{`, ${sr.change} `}</span>
        </span>
        <span className={`vd-pill vd-pill--${scoreColors ? changeDirection(student) : "plain"}`}>
          {scoreColors && <i className="vd-pill__dot" aria-hidden="true" />}
          <b className="vd-pill__score">{formatChange(scoreChange(student))}</b>
        </span>
      </span>
    );
  }

  if (!scoreColors) {
    return (
      <span className={`vd-pill vd-pill--plain ${blank}`}>
        <b className="vd-pill__score">{student.overallScore}</b>
      </span>
    );
  }

  return (
    <span className={`vd-pill vd-pill--${band} ${blank}`}>
      <i className="vd-pill__dot" aria-hidden="true" />
      <b className="vd-pill__score">{student.overallScore}</b>
      <span className="vd-pill__band">{copy.bands[band]}</span>
    </span>
  );
}
