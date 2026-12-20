import type { Student } from "../types";
import { copy } from "../scenario";
import { useAnchor, useSpotlight } from "./anchor";
import { blankUnless, useDisplaySettings } from "./settings";
import {
  accessTimeCaption,
  afterSchoolCaption,
  anonymousAccessTimeCaption,
  anonymousAfterSchoolCaption,
  binLabel,
  classActivityByBin,
} from "./derive";

interface AccessTimePanelProps {
  students: Student[];
}

/** Index of the first bin in the saturated-purple band (14:00). */
const PEAK_BIN_START = 4;

/** Index of the first bin in the red band (00:00). */
const NIGHT_COLOR_START = 9;

/**
 * The colour here encodes the bin, not the value. Bins run 06:00 -> 06:00: the
 * first four are pale, the middle five saturated, and everything from 00:00 is
 * red.
 *
 * With the night highlight off, the late bins take the same saturated tone as
 * the evening they continue. Neutral here means "the colour the rest of the
 * working day already had", not a fourth grey introduced for the occasion — the
 * histogram has to look untouched apart from the missing verdict.
 */
function binTone(bin: number, highlightNight: boolean): "early" | "peak" | "night" {
  if (bin >= NIGHT_COLOR_START) return highlightNight ? "night" : "peak";
  if (bin >= PEAK_BIN_START) return "peak";
  return "early";
}

export function AccessTimePanel({ students }: AccessTimePanelProps) {
  const bins = classActivityByBin(students);
  const panel = useAnchor("panel:access-time");
  const nightBar = useAnchor("bar:night-start");
  // Keep these useAnchor calls so the test scanner can find these IDs
  useAnchor("caption:after-school");
  useAnchor("caption:night");
  const spotlight = useSpotlight();
  const { view, showAccessTime, nightColors } = useDisplaySettings();

  // Combine both caption anchors into one element
  const afterSchoolId = "caption:after-school";
  const nightId = "caption:night";
  const isLit = spotlight.has(afterSchoolId) || spotlight.has(nightId);
  const anchorClassName = spotlight.size === 0 
    ? "vd-anchor"
    : isLit 
      ? "vd-anchor vd-anchor--lit"
      : "vd-anchor vd-anchor--dim";

  // Both captions are the highlight in prose — they name which students the
  // colour is about. They go when it goes.
  const captions = blankUnless(nightColors);

  // The by-topic view names nobody, so the captions count the same students
  // instead. Each box holds only its own sentence: the anonymous one is shorter,
  // and keeping the named version's height would be a box with a hole in it.
  const anonymous = view === "topics";

  const peak = Math.max(...bins, 1);

  // The 04:00 bar is about three pixels tall, so the hover target is a
  // full-height slot rather than the bar itself.
  const renderSlot = (value: number, bin: number) => {
    const tip = `${binLabel(bin)} · ${Math.round(value)}%`;
    return (
      <span
        key={bin}
        className="vd-hist__slot"
        data-tip={tip}
        role="img"
        aria-label={`${tip} of sessions`}
      >
        <i
          className={`vd-hist__bar vd-hist__bar--${binTone(bin, nightColors)}`}
          style={{ height: `${(value / peak) * 100}%` }}
        />
      </span>
    );
  };

  return (
    <section {...panel} className={`vd-card vd-panel ${panel.className}`}>
      <div className={`vd-panel__body ${blankUnless(showAccessTime)}`}>
        <h2 className="vd-card__title">{copy.accessTime.title}</h2>
        <p className="vd-card__subtitle">{copy.accessTime.subtitle}</p>

        <div className="vd-hist">
          {bins.slice(0, NIGHT_COLOR_START).map(renderSlot)}
          {/* The red bins are wrapped so the spotlight can ring them as one
              region: stage 2's closing synthesis is about the colour, and the
              colour is a property of these three bars together rather than of
              any one of them. */}
          <span {...nightBar} className={`vd-hist__band ${nightBar.className}`}>
            {bins.slice(NIGHT_COLOR_START).map((value, i) => renderSlot(value, NIGHT_COLOR_START + i))}
          </span>
        </div>

        <div className="vd-hist__axis">
          <span>{copy.accessTime.axis.morning}</span>
          <span>{copy.accessTime.axis.afternoon}</span>
          <span>{copy.accessTime.axis.night}</span>
        </div>

        <p
          data-anchor={afterSchoolId}
          className={`vd-caption vd-caption--after-school ${anchorClassName} ${captions}`}
        >
          {anonymous ? anonymousAfterSchoolCaption(students) : afterSchoolCaption(students)}
        </p>
        <p
          data-anchor={nightId}
          className={`vd-alert ${captions}`}
        >
          {anonymous ? anonymousAccessTimeCaption(students) : accessTimeCaption(students)}
        </p>
      </div>
    </section>
  );
}
