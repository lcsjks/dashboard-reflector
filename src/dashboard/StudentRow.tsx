import type { Student, Thresholds } from "../types";
import { classify } from "../grading";
import { copy } from "../scenario";
import { ScorePill } from "./ScorePill";
import { ProgressBar } from "./ProgressBar";
import { firstNameWithInitial, formatLearningTime, formatLearningTimeShort } from "./derive";
import { useAnchor } from "./anchor";
import { blankUnless, useDisplaySettings } from "./settings";

interface StudentRowProps {
  student: Student;
  /** Its place in the order the list is showing, from 1. */
  rank: number;
  thresholds: Thresholds;
}

/**
 * `data-label` on each cell is what the stacked mobile layout prints as the
 * field name once the header row is gone — see dashboard.css.
 *
 * A cell whose measure is switched off keeps its box and blanks what is inside
 * it, so the row keeps its height and the table keeps its shape while the
 * knowledge drains out of it. The cell itself must stay visible: a hidden table
 * cell stops painting the row background behind it, and the hover tint would
 * come out with holes in it.
 */
export function StudentRow({ student, rank, thresholds }: StudentRowProps) {
  const cols = copy.table.columns;
  const anchor = useAnchor(`student:${student.id}`);
  const settings = useDisplaySettings();

  // The header and the stacked mobile layout have to name the column the same
  // way, so both read this rather than reaching for the copy directly. The
  // stacked layout only ever paints below 760px, where the short form is the
  // one wanted — and an attribute cannot carry both, the way the cells can.
  const timeLabel = settings.learningTimeLabel
    ? cols.learningTimeShort
    : cols.learningTimeNeutralShort;

  const progress = settings.view === "progress";

  return (
    <tr {...anchor} className={`vd-row ${anchor.className}`}>
      <td className="vd-cell vd-cell--rank">
        {/* A place in the alphabet is not a rank, so there it blanks in place, like
            the score it restates. */}
        <span className={blankUnless(settings.showScore && !settings.alphabetical)}>{rank}</span>
      </td>
      <td className="vd-cell vd-cell--student">
        <span className="vd-student">
          <i className="vd-avatar" aria-hidden="true">
            {student.initials}
          </i>
          {/*
            Both forms are rendered and the dashboard's own width picks one —
            see `.vd-wide-only` / `.vd-tight-only` in dashboard.css. The
            abbreviation is `firstNameWithInitial`, which the panels already
            use, and is unique across all sixteen: none of the pairs the run
            turns on collapses into another.
          */}
          <b className="vd-student__name">
            <span className="vd-wide-only">{student.name}</span>
            <span className="vd-tight-only">{firstNameWithInitial(student)}</span>
          </b>
        </span>
      </td>
      <td
        className="vd-cell vd-cell--score"
        data-label={progress ? cols.scoreWeeksShort : cols.scoreShort}
      >
        <ScorePill student={student} band={classify(student, thresholds)} />
      </td>
      <td className="vd-cell vd-cell--progress" data-label={cols.completionShort}>
        <ProgressBar pct={student.courseCompletionPct} label={cols.completion} />
      </td>
      <td className="vd-cell vd-cell--time" data-label={timeLabel}>
        {/* Both spellings stay inside the blanking wrapper, so a switched-off
            measure takes them both with it and needs no rule of its own. */}
        <span className={blankUnless(settings.showLearningTime)}>
          <span className="vd-wide-only">{formatLearningTime(student.learningTimeMin)}</span>
          <span className="vd-tight-only">
            {formatLearningTimeShort(student.learningTimeMin)}
          </span>
        </span>
      </td>
    </tr>
  );
}
