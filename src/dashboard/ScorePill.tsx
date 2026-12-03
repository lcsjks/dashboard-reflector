import type { Band } from "../types";
import { copy } from "../scenario";
import { blankUnless, useDisplaySettings } from "./settings";

interface ScorePillProps {
  score: number;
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
 */
export function ScorePill({ score, band }: ScorePillProps) {
  const { showScore, scoreColors } = useDisplaySettings();
  const blank = blankUnless(showScore);

  if (!scoreColors) {
    return (
      <span className={`vd-pill vd-pill--plain ${blank}`}>
        <b className="vd-pill__score">{score}</b>
      </span>
    );
  }

  return (
    <span className={`vd-pill vd-pill--${band} ${blank}`}>
      <i className="vd-pill__dot" aria-hidden="true" />
      <b className="vd-pill__score">{score}</b>
      <span className="vd-pill__band">{copy.bands[band]}</span>
    </span>
  );
}
