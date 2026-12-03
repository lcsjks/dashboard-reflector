import { useState } from "react";
import type { Session } from "./types";
import { students, defaultThresholds } from "./scenario";
import { STAGE_LENGTHS } from "./stages/script";
import { Stage1ClassOverview } from "./stages/Stage1ClassOverview";
import { Stage2CaseResolution } from "./stages/Stage2CaseResolution";
import { Stage3ClassLevel } from "./stages/Stage3ClassLevel";
import { Stage4Redesign } from "./stages/Stage4Redesign";
import { Stage5Reflection } from "./stages/Stage5Reflection";

/**
 * Session state machine for the five-stage flow.
 *
 * Stage 1: class overview
 * Stage 2: case resolution — three pairs of Compare -> Reveal -> Synthesis
 * Stage 3: class level — three claims about the product itself
 * Stage 4: critical platform redesign
 * Stage 5: reflection
 *
 * One `advance` drives all of it: step forward inside the stage, or roll into
 * the next stage at its end. Sequencing and stage lengths both live in
 * `stages/script.ts`, so adding a step to stage 2 or 3 needs no change here.
 */
export function App() {
  const [session, setSession] = useState<Session>({
    stage: 1,
    subStep: 0,
    choices: {},
  });

  const advance = () => {
    setSession((prev) => {
      const last = prev.subStep >= STAGE_LENGTHS[prev.stage] - 1;
      if (!last) return { ...prev, subStep: prev.subStep + 1 };
      if (prev.stage === 5) return prev;
      return { ...prev, stage: (prev.stage + 1) as Session["stage"], subStep: 0 };
    });
  };

  /**
   * Back to Start, from stage 5. A plain state reset: choices and the stage 4
   * settings go with it, unread and unreported. The scroll matters because
   * stage 5 is a long page and stage 1 opens on a fixed card over a dashboard
   * that would otherwise still be scrolled down.
   */
  const restart = () => {
    setSession({ stage: 1, subStep: 0, choices: {} });
    window.scrollTo(0, 0);
  };

  const handleComparisonChoice = (comparisonId: string, studentId: string) => {
    setSession((prev) => ({
      ...prev,
      choices: { ...prev.choices, [comparisonId]: studentId },
    }));
  };

  switch (session.stage) {
    case 1:
      return (
        <Stage1ClassOverview
          students={students}
          thresholds={defaultThresholds}
          session={session}
          onContinue={advance}
        />
      );

    case 2:
      return (
        <Stage2CaseResolution
          students={students}
          session={session}
          onChoose={handleComparisonChoice}
          onContinue={advance}
        />
      );

    case 3:
      return (
        <Stage3ClassLevel students={students} session={session} onContinue={advance} />
      );

    case 4:
      return (
        <Stage4Redesign
          students={students}
          thresholds={defaultThresholds}
          session={session}
          onContinue={advance}
        />
      );

    case 5:
      return <Stage5Reflection onRestart={restart} />;
  }
}
