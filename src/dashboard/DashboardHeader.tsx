import { copy } from "../scenario";
import { studentTally } from "./derive";

interface DashboardHeaderProps {
  studentCount: number;
}

/**
 * The range toggle and the share button render and are inert. They exist
 * because their absence would make the dashboard read as a prototype, and
 * stage 1 depends on it not reading as one.
 */
export function DashboardHeader({ studentCount }: DashboardHeaderProps) {
  return (
    <header className="vd-header">
      <h1 className="vd-header__title">{copy.className}</h1>
      <span className="vd-header__count">{studentTally(studentCount)}</span>
      <span className="vd-spacer" />

      <span className="vd-range" role="group" aria-label="Date range">
        <span className="vd-range__opt vd-range__opt--on">
          {copy.header.rangeThisWeek}
        </span>
        <span className="vd-range__opt">{copy.header.rangeLastFour}</span>
      </span>

      <span className="vd-share">{copy.header.share}</span>
    </header>
  );
}
