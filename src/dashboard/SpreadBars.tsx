import type { SpreadBand } from "./derive";

interface SpreadBarsProps {
  caption: string;
  bands: readonly SpreadBand[];
  /** The fill modifier for the band at `index`. */
  fill: (index: number) => string;
}

/**
 * A whole-class spread: how many students fall in each band, from one end of a
 * measure to the other. Stage 4's by-topic view draws the streak and hints
 * panels this way, where every other view draws named bars.
 *
 * The rows are `.vd-bars`, the same list the leaderboards use, so the panel
 * keeps its look. What changes is what a bar is: a count of students rather than
 * one student, which is what lets the view say something about the class
 * without saying anything about a child. Small bands are drawn as they are —
 * there is no minimum group size.
 */
export function SpreadBars({ caption, bands, fill }: SpreadBarsProps) {
  const largest = Math.max(...bands.map((band) => band.count), 1);

  return (
    <>
      <p className="vd-spread__caption">{caption}</p>
      <ul className="vd-bars">
        {bands.map((band, i) => (
          <li key={band.label} className="vd-bars__row">
            <span className="vd-bars__label">{band.label}</span>
            <span className="vd-bars__track">
              <i
                className={`vd-bars__fill ${fill(i)}`}
                style={{ width: `${(band.count / largest) * 100}%` }}
              />
            </span>
            <span className="vd-bars__count">{band.count}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
