import { blankUnless, useDisplaySettings } from "./settings";

interface ProgressBarProps {
  pct: number;
  label: string;
}

/**
 * Progress towards 100% of the vendor's content catalogue — a commercial
 * boundary displayed as pedagogical completeness. Stage 3 takes up the
 * denominator; the bar itself just draws it.
 *
 * Hiding the percentage blanks the value rather than dropping it: the value has
 * a fixed 34px width, so removing the element would let the track grow and the
 * bar would no longer be the same length it was a moment ago. The claim is that
 * the data did not change, and the geometry has to back that up.
 */
export function ProgressBar({ pct, label }: ProgressBarProps) {
  const { showCompletion, completionPercentage } = useDisplaySettings();

  return (
    <span
      className={`vd-progress ${blankUnless(showCompletion)}`}
      role="img"
      aria-label={completionPercentage ? `${label}: ${pct}% complete` : label}
    >
      <span className="vd-progress__track">
        <i className="vd-progress__fill" style={{ width: `${pct}%` }} />
      </span>
      <span className={`vd-progress__value ${blankUnless(completionPercentage)}`}>
        {pct}%
      </span>
    </span>
  );
}
