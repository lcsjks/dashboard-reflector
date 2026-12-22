import { copy } from "../scenario";
import { studentTally } from "./derive";

interface DashboardHeaderProps {
  studentCount: number;
}

const iconPaths = {
  book:
    "M12 6C10 4 6 3.5 2 4.5v15c4-1 8-.5 10 1.5 2-2 6-2.5 10-1.5v-15C18 3.5 14 4 12 6Zm0 0v15",
  users:
    "M14 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM16 3.5a4 4 0 0 1 0 7.5m2 3a5 5 0 0 1 4 5v2",
  calendar:
    "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm2-3v6m10-6v6M3 11h18",
} as const;

function HeaderIcon({ name, size }: { name: keyof typeof iconPaths; size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={iconPaths[name]} />
    </svg>
  );
}

/**
 * Labels for the current view, and nothing to press. The class name is an `h2`
 * because the page's `h1` is the tool's own name, on the welcome screen.
 */
export function DashboardHeader({ studentCount }: DashboardHeaderProps) {
  return (
    <header className="vd-header">
      <h2 className="vd-header__title">
        <HeaderIcon name="book" size={23} />
        {copy.className}
      </h2>
      <span className="vd-header__count">
        <HeaderIcon name="users" size={16} />
        {studentTally(studentCount)}
      </span>
      <span className="vd-header__period">
        <HeaderIcon name="calendar" size={18} />
        {copy.header.rangeThisWeek}
      </span>
    </header>
  );
}
