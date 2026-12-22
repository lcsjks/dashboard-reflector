import type { ReactNode } from "react";
import type { Student, Thresholds } from "../types";
import { defaultThresholds } from "../scenario";
import { RunFooter } from "./RunFooter";
import { StepCard } from "./StepCard";
import type { AnchoredStep } from "./script";
import "./stage.css";

interface StepShellProps {
  students: Student[];
  /**
   * Defaults to the authored bands. Only stage 2's threshold step passes
   * anything else, and only while that step is showing — the two judgments
   * after it are made at 75/60 or they are not the same judgments.
   */
  thresholds?: Thresholds;
  step: AnchoredStep;
  /** From `progressLabel`; null on a step that carries no progress line. */
  progress: string | null;
  continueLabel: string;
  onContinue: () => void;
  continueDisabled?: boolean;
  onBack?: (() => void) | undefined;
  children: ReactNode;
}

/**
 * The wiring every anchored step shares: the page wrapper, the step's scene,
 * and the card key.
 *
 * Stages 2 and 3 used to spell all of this out separately, which is how they
 * came to disagree about how to count a progress line. What they do *not*
 * share is the switch on `step.kind` — stage 2's compare and threshold steps
 * need the choice map and the slider, and threading both through a generic
 * runner for the benefit of a stage that uses neither would cost more clarity
 * than the duplication does.
 */
export function StepShell({
  students,
  thresholds = defaultThresholds,
  step,
  progress,
  continueLabel,
  onContinue,
  continueDisabled = false,
  onBack,
  children,
}: StepShellProps) {
  return (
    <main className="stage">
      <StepCard
        students={students}
        thresholds={thresholds}
        {...step.scene}
        stepKey={step.id}
        progress={progress}
        onContinue={onContinue}
        continueLabel={continueLabel}
        continueDisabled={continueDisabled}
        onBack={onBack}
      >
        {children}
      </StepCard>
      <RunFooter />
    </main>
  );
}
