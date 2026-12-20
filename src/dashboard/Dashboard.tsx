import { useMemo } from "react";
import type { Student, Thresholds } from "../types";
import { DashboardHeader } from "./DashboardHeader";
import { ClassTable } from "./ClassTable";
import { AccessTimePanel } from "./AccessTimePanel";
import { StreakPanel } from "./StreakPanel";
import { HintsPanel } from "./HintsPanel";
import { TimePerTaskPanel } from "./TimePerTaskPanel";
import { SpotlightProvider } from "./anchor";
import { goneUnless, useDisplaySettings } from "./settings";
import "./dashboard.css";

interface DashboardProps {
  students: Student[];
  thresholds: Thresholds;
  /**
   * Anchor ids to spotlight. Everything anchored and not named here dims. The
   * dashboard is told which ids to light, never why — see `anchor.tsx`.
   */
  spotlight?: readonly string[];
}

/** The vendor product, whole: header, sorted table, four panels. */
export function Dashboard({ students, thresholds, spotlight }: DashboardProps) {
  // A stage builds its spotlight list inline, so the array identity changes on
  // every render. Key the memo on the contents instead.
  const key = (spotlight ?? []).join("|");
  const ids = useMemo(() => new Set(key ? key.split("|") : []), [key]);

  // One or two panels switched off blank in place, so the ones left keep their
  // places. All three off leaves a row of empty white boxes, which says nothing
  // the missing row does not — so the row goes, and the card below moves up.
  // A class rather than an unmount: the panels and their anchors stay mounted.
  const settings = useDisplaySettings();
  const panelRow = goneUnless(
    settings.showAccessTime || settings.showStreaks || settings.showHints,
  );

  return (
    <SpotlightProvider ids={ids}>
      <div className={`vd ${ids.size > 0 ? "vd--spotlighting" : ""}`}>
        <DashboardHeader studentCount={students.length} />

        <div className="vd-body">
          <ClassTable students={students} thresholds={thresholds} />

          <div className={`vd-panels ${panelRow}`}>
            <AccessTimePanel students={students} />
            <StreakPanel students={students} />
            <HintsPanel students={students} />
          </div>

          <TimePerTaskPanel students={students} />
        </div>
      </div>
    </SpotlightProvider>
  );
}
