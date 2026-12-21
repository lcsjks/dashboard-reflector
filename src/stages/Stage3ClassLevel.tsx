import { useState } from "react";
import type { Student, Session } from "../types";
import { copy, defaultThresholds } from "../scenario";
import { ContainedShell } from "./ContainedShell";
import { RecommendationCard } from "./RecommendationCard";
import { StepShell } from "./StepShell";
import { STAGE3_STEPS, progressLabel } from "./script";
import type { Decision } from "./script";
import { DebriefBody, StepFallback, SynthesisBody } from "./step-bodies";
import "./stage.css";

interface Stage3ClassLevelProps {
  students: Student[];
  session: Session;
  onContinue: () => void;
  onBack?: (() => void) | undefined;
}

/**
 * The platform proposes an action, and then four claims about the product
 * itself, all argued over the live dashboard rather than on slides about it. A
 * claim about what the dashboard does is weaker when the dashboard is not on
 * screen — and a recommendation the teacher is asked to sign off would be a
 * hypothetical without one behind it.
 *
 * The decision and whether it went to parents are local state, like stage 4's
 * settings and the threshold slider, and for the same reason: exactly one step
 * downstream reads them, and nothing outside this stage may start. Neither is in
 * `Session` and neither is counted — the debrief echoes them back and that is the
 * whole of it.
 *
 * Both `useState`s sit above the step branch, not inside the debrief, so the hook
 * order is identical on all five sub-steps and advancing off the recommendation
 * cannot silently discard the answer.
 */
export function Stage3ClassLevel({ students, session, onContinue, onBack }: Stage3ClassLevelProps) {
  const [decision, setDecision] = useState<Decision | null>(null);
  const [notifyParents, setNotifyParents] = useState(false);

  const step = STAGE3_STEPS[session.subStep];

  if (!step) {
    return (
      <main className="stage">
        <StepFallback detail={`stage 3 has no step ${session.subStep}`} />
      </main>
    );
  }

  // The one full-screen step. It carries no scene and no progress line, so it
  // goes nowhere near `StepShell`.
  if (step.kind === "recommendation") {
    return (
      <main className="stage">
        <RecommendationCard
          students={students}
          thresholds={defaultThresholds}
          onDecide={(chosen, parents) => {
            setDecision(chosen);
            setNotifyParents(parents);
            onContinue();
          }}
          onBack={onBack}
        />
      </main>
    );
  }

  // Stage 3 opens straight onto the dashboard, with no intro card of its own.
  if (step.kind === "intro") {
    return (
      <main className="stage">
        <StepFallback detail={`stage 3 has no anchored step ${session.subStep}`} />
      </main>
    );
  }

  // The two closing steps. They are about the product as a whole, so they frame
  // it rather than point into it — no card, no anchor, nothing lit. React keeps
  // one `ContainedShell` mounted across both (same element type, same position,
  // no key), which is what leaves the frame untouched when only the text
  // changes: step 14 is a second claim about the same object, not a new screen.
  if (step.scene.contained && step.kind === "synthesis") {
    return (
      <ContainedShell
        students={students}
        step={step}
        progress={progressLabel(STAGE3_STEPS, session.subStep)}
        continueLabel={copy.stage3.continueLabel}
        onContinue={onContinue}
        onBack={onBack}
      />
    );
  }

  const body =
    step.kind === "synthesis" ? (
      <SynthesisBody step={step} />
    ) : step.kind === "debrief" ? (
      <DebriefBody step={step} decision={decision} notifyParents={notifyParents} />
    ) : (
      <StepFallback detail={`stage 3 carries no ${step.kind} step`} />
    );

  return (
    <StepShell
      students={students}
      step={step}
      progress={progressLabel(STAGE3_STEPS, session.subStep)}
      onContinue={onContinue}
      // The debrief hands off to one named step and says so on its own button.
      continueLabel={step.kind === "debrief" ? step.continueLabel : copy.stage3.continueLabel}
      onBack={onBack}
    >
      {body}
    </StepShell>
  );
}
