import { useCallback, useEffect, useRef, useState } from "react";
import type { Session } from "./types";
import { students, defaultThresholds } from "./scenario";
import { STAGE_LENGTHS } from "./stages/script";
import { entryFor, isOwnEntry, makeLoadId } from "./stages/history";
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
 *
 * Every advance that changes the position also pushes one browser history
 * entry, so browser Back and Forward move one step at a time. The entries
 * carry state only — no URL change, nothing restored on reload. The B3e button
 * on selected panels calls the same `history.back()` and can never disagree
 * with the browser's own button.
 */
export function App() {
  const [session, setSession] = useState<Session>({
    stage: 1,
    subStep: 0,
    choices: {},
  });

  // One id per page load. Entries left over from before a reload carry a
  // different id and are skipped by the popstate listener below.
  const loadRef = useRef<string>(makeLoadId());
  // The 0-based position of the current entry in this run. Mirrored here so
  // `advance` and `restart` can compute against it without waiting for a render.
  const indexRef = useRef(0);

  // On mount: replace the current entry with the run's first position, so
  // browser Back from the welcome screen leaves the Reflector as it always did.
  useEffect(() => {
    const load = loadRef.current;
    history.replaceState(entryFor(load, 0, 1, 0), "");

    const onPopState = (event: PopStateEvent) => {
      if (!isOwnEntry(event.state, load)) {
        // An entry from before a reload, or from outside the Reflector. Skip
        // it — going back past it would land on a step this run never visited,
        // and going forward into it bounces straight back to ours.
        history.back();
        return;
      }
      indexRef.current = event.state.index;
      setSession((prev) => ({
        ...prev,
        stage: event.state.stage,
        subStep: event.state.subStep,
      }));
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const advance = useCallback(() => {
    // The next position is worked out from the current `session`, not inside
    // the setSession updater: StrictMode calls updaters twice in development,
    // and a pushState inside one would create duplicate entries.
    const last = session.subStep >= STAGE_LENGTHS[session.stage] - 1;
    if (last && session.stage === 5) return; // the no-op on stage 5 pushes nothing

    const nextStage: Session["stage"] = last
      ? ((session.stage + 1) as Session["stage"])
      : session.stage;
    const nextSubStep = last ? 0 : session.subStep + 1;
    const index = indexRef.current + 1;

    // Guard against double-clicks: if history.state already describes the next
    // position, the push has already happened — don't push again.
    const state = history.state;
    const alreadyPushed =
      isOwnEntry(state, loadRef.current) &&
      state.index === index &&
      state.stage === nextStage &&
      state.subStep === nextSubStep;

    if (!alreadyPushed) {
      history.pushState(entryFor(loadRef.current, index, nextStage, nextSubStep), "");
      indexRef.current = index;
    }

    setSession((prev) => ({ ...prev, stage: nextStage, subStep: nextSubStep }));
  }, [session]);

  const goBack = useCallback(() => {
    history.back();
  }, []);

  /**
   * Back to Start, from stage 5. A plain state reset: choices and the stage 4
   * settings go with it, unread and unreported. The scroll matters because
   * stage 5 is a long page and stage 1 opens on a fixed card over a dashboard
   * that would otherwise still be scrolled down.
   *
   * Rather than pushing yet another entry, this returns to the run's first
   * entry — so browser Back from the fresh start screen leaves the Reflector,
   * just like today, instead of walking back through the finished run.
   */
  const restart = useCallback(() => {
    setSession({ stage: 1, subStep: 0, choices: {} });
    window.scrollTo(0, 0);
    const state = history.state;
    if (isOwnEntry(state, loadRef.current) && state.index > 0) {
      history.go(-state.index);
    }
  }, []);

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
          onBack={goBack}
        />
      );

    case 3:
      return (
        <Stage3ClassLevel
          students={students}
          session={session}
          onContinue={advance}
          onBack={goBack}
        />
      );

    case 4:
      return (
        <Stage4Redesign
          students={students}
          thresholds={defaultThresholds}
          session={session}
          onContinue={advance}
          onBack={goBack}
        />
      );

    case 5:
      return <Stage5Reflection onRestart={restart} onBack={goBack} />;
  }
}
