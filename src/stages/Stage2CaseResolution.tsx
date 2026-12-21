import { useState } from "react";
import type { Student, Thresholds, Session } from "../types";
import { copy, defaultThresholds } from "../scenario";
import { StepShell } from "./StepShell";
import { IntroCard } from "./IntroCard";
import { STAGE2_STEPS, progressLabel } from "./script";
import {
  CompareBody,
  RevealBody,
  StepFallback,
  SynthesisBody,
  ThresholdBody,
} from "./step-bodies";
import "./stage.css";

interface Stage2CaseResolutionProps {
  students: Student[];
  session: Session;
  onChoose: (comparisonId: string, studentId: string) => void;
  onContinue: () => void;
  onBack?: (() => void) | undefined;
}

/**
 * Three quick judgments, each resolved before the next is asked.
 *
 * Every pair runs Compare -> Reveal -> Synthesis over the live dashboard, with
 * the class-level mechanism that explains the pair delivered as its synthesis
 * while the pair is still on screen. The order lives in `script.ts`; this
 * component only renders the step it is handed.
 */
export function Stage2CaseResolution({
  students,
  session,
  onChoose,
  onContinue,
  onBack,
}: Stage2CaseResolutionProps) {
  // The slider mutates only while its own step is showing. A teacher who drags
  // green to 90 must not then meet pair 2 with Salas rendered green — the two
  // remaining judgments are made at the authored bands or they are not the same
  // judgment.
  const [thresholds, setThresholds] = useState<Thresholds>(defaultThresholds);

  const step = STAGE2_STEPS[session.subStep];

  if (!step) {
    return (
      <main className="stage">
        <StepFallback detail={`stage 2 has no step ${session.subStep}`} />
      </main>
    );
  }

  if (step.kind === "intro") {
    return (
      <main className="stage">
        <IntroCard
          students={students}
          thresholds={defaultThresholds}
          arrive
          kicker={step.kicker}
          invitation={step.invitation}
          continueLabel={copy.stage2.continueLabel}
          onContinue={onContinue}
          onBack={onBack}
        />
      </main>
    );
  }

  // Neither of stage 3's two kinds runs here. Turned away before the switch, so
  // `step` is an AnchoredStep by the time StepShell sees it and the switch below
  // stays exhaustive over what stage 2 actually carries.
  if (step.kind === "recommendation" || step.kind === "debrief") {
    return (
      <main className="stage">
        <StepFallback detail={`stage 2 carries no ${step.kind} step`} />
      </main>
    );
  }

  const findStudent = (id: string) => students.find((s) => s.id === id);

  let body: JSX.Element;
  let continueDisabled = false;

  switch (step.kind) {
    case "compare": {
      const choice = session.choices[step.comparison.id];
      continueDisabled = !choice;
      body = (
        <CompareBody
          question={step.question}
          nudged={findStudent(step.comparison.nudgedId)}
          other={findStudent(step.comparison.otherId)}
          choice={choice}
          onChoose={(studentId) => onChoose(step.comparison.id, studentId)}
        />
      );
      break;
    }
    case "reveal":
      body = (
        <RevealBody
          step={step}
          nudged={findStudent(step.comparison.nudgedId)}
          other={findStudent(step.comparison.otherId)}
          choice={session.choices[step.comparison.id]}
        />
      );
      break;
    case "threshold":
      body = (
        <ThresholdBody
          students={students}
          thresholds={thresholds}
          onChange={(green) => setThresholds({ green, amber: Math.max(0, green - 15) })}
        />
      );
      break;
    case "synthesis":
      body = <SynthesisBody step={step} />;
      break;
  }

  return (
    <StepShell
      students={students}
      thresholds={step.kind === "threshold" ? thresholds : defaultThresholds}
      step={step}
      progress={progressLabel(STAGE2_STEPS, session.subStep)}
      onContinue={onContinue}
      continueLabel={copy.stage2.continueLabel}
      continueDisabled={continueDisabled}
      onBack={onBack}
    >
      {body}
    </StepShell>
  );
}
