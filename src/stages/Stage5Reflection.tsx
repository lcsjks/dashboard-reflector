import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { copy } from "../scenario";
import {
  COLLAPSED,
  EASE_OPEN,
  OPEN_FADE_MS,
  OPEN_MS,
  QUESTION_DELAY_MS,
  QUESTION_MS,
  QUESTION_RISE,
  QUESTION_STAGGER_MS,
  sinkOriginY,
} from "./collapse";
import { prefersReducedMotion } from "./motion";
import { BackButton } from "./BackButton";
import { ResourcesPanel } from "./ResourcesPanel";
import "./stage.css";
import "./reflection.css";

interface Stage5ReflectionProps {
  /** Resets the session and returns to stage 1. */
  onRestart: () => void;
  /** B3e: one step back, to stage 4's controls. */
  onBack?: (() => void) | undefined;
}

/**
 * The close. The only stage with no dashboard behind it.
 *
 * Nothing here counts or scores the teacher's three choices, and nothing reads
 * what they switched off in stage 4. No reveal ever said who was right, so a
 * count would only invite the question the run spent eleven steps declining to
 * answer; the questions carry the close instead. Back to Start discards
 * both silently rather than summarising them on the way out.
 *
 * It arrives out of the point stage 4's dashboard vanished into — the second
 * half of one movement, played here because the two stages are never mounted
 * together. See `collapse.ts`.
 */
export function Stage5Reflection({ onRestart, onBack }: Stage5ReflectionProps) {
  /**
   * Local, like the threshold slider and stage 4's settings. Nothing
   * downstream reads it — there is no downstream — and nothing records that
   * the teacher opened the appendix.
   */
  const [resourcesOpen, setResourcesOpen] = useState(false);

  /**
   * The same kind of flag, for the two questions the list opens folded. It only
   * ever goes one way: the row that unfolds them is gone once pressed, because
   * a list the teacher has to fold back up is a list that wants managing rather
   * than reading.
   */
  const [moreQuestionsOpen, setMoreQuestionsOpen] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const questionsRef = useRef<HTMLOListElement>(null);

  /**
   * Stage 4 left the teacher wherever they had scrolled to on a dashboard three
   * screens tall, and this page opens at its own top. In a layout effect the
   * jump happens before the browser paints, so what is reset is a scroll
   * position no one is looking at — the screen has been empty for a beat.
   *
   * It also has to precede the card's measurement below: an origin taken at the
   * old scroll position would open the card out of the wrong pixel.
   */
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  /**
   * The reopen. The card unfolds out of the sink point rather than fading in
   * over the page, and the questions rise into it while it is still opening —
   * so the card is what arrives, and the questions are what it brought.
   *
   * `fill: "backwards"` holds each element in its starting state through its
   * delay; without it the questions would flash at full opacity for a frame
   * before starting. The animations are cancelled on cleanup because
   * StrictMode mounts this twice in development and the second pass would
   * otherwise be laid over a first one still holding its own fill.
   */
  useEffect(() => {
    const card = cardRef.current;
    const questions = questionsRef.current;
    if (!card || !questions || prefersReducedMotion()) return;

    card.style.transformOrigin = `50% ${sinkOriginY(
      card.getBoundingClientRect().top,
      window.innerHeight,
    )}px`;

    const played = [
      card.animate([{ transform: COLLAPSED }, { transform: "none" }], {
        duration: OPEN_MS,
        easing: EASE_OPEN,
        fill: "backwards",
      }),
      card.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: OPEN_FADE_MS,
        easing: EASE_OPEN,
        fill: "backwards",
      }),
      ...Array.from(questions.children).map((question, i) =>
        question.animate(
          [
            { opacity: 0, transform: QUESTION_RISE },
            { opacity: 1, transform: "none" },
          ],
          {
            duration: QUESTION_MS,
            delay: QUESTION_DELAY_MS + i * QUESTION_STAGGER_MS,
            easing: EASE_OPEN,
            fill: "backwards",
          },
        ),
      ),
    ];

    return () => played.forEach((animation) => animation.cancel());
  }, []);

  const questions = moreQuestionsOpen
    ? [...copy.stage5.reflectionQuestions, ...copy.stage5.moreReflectionQuestions]
    : copy.stage5.reflectionQuestions;

  return (
    <main className="stage">
      <div className="reflection" ref={cardRef}>
        <header className="reflection__header">
          {onBack ? (
            <div className="reflection__kicker-row">
              <BackButton onBack={onBack} />
              <p className="reflection__kicker">{copy.stage5.kicker}</p>
            </div>
          ) : (
            <p className="reflection__kicker">{copy.stage5.kicker}</p>
          )}
          <p className="reflection__lede">{copy.stage5.invitation}</p>
        </header>

        <section className="reflection__section">
          <h2 className="reflection__section-title">{copy.stage5.reflectionTitle}</h2>
          {/* One list, not two. The numbers are drawn from the map index, so the
              two that arrive late number themselves 04 and 05 by being appended
              to the same array — nothing here counts anything. */}
          <ol className="reflection__questions" ref={questionsRef}>
            {questions.map((question, i) => (
              <li key={question} className="reflection__question">
                {/* The list numbers itself; this is the same number drawn. */}
                <span className="reflection__question-index" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="reflection__question-text">{question}</span>
              </li>
            ))}

            {/* Inside the list rather than under it, and drawn as one of its
                rows: it is the list's own last line, still folded. Being a child
                of the `ol` is what gets it the list's gap and — the reason it is
                not a sibling — a place in the stagger below, so it rises in with
                the questions instead of sitting there at full opacity while they
                arrive around it.

                A plain conditional render, like the appendix. That is the tool's
                own chrome; `blankUnless` governs the product. */}
            {!moreQuestionsOpen && (
              <li className="reflection__more-row">
                <button
                  type="button"
                  className="reflection__question reflection__more"
                  onClick={() => setMoreQuestionsOpen(true)}
                >
                  <span
                    className="reflection__question-index reflection__more-plus"
                    aria-hidden="true"
                  >
                    +
                  </span>
                  <span className="reflection__question-text reflection__more-text">
                    {copy.stage5.moreQuestionsLabel}
                  </span>
                </button>
              </li>
            )}
          </ol>
        </section>

        <footer className="reflection__footer">
          <button
            type="button"
            className="reflection__resources"
            aria-expanded={resourcesOpen}
            aria-controls="stage5-resources"
            onClick={() => setResourcesOpen((open) => !open)}
          >
            {copy.stage5.resources.toggleLabel}
            <i className="reflection__resources-caret" aria-hidden="true">
              ▾
            </i>
          </button>
          <button type="button" className="reflection__restart" onClick={onRestart}>
            {copy.stage5.restartLabel}
            <span aria-hidden="true">→</span>
          </button>
        </footer>
      </div>

      {/* A plain conditional render, unlike the dashboard's `blankUnless`. That
          rule keeps the *product's* geometry fixed while its contents go; this
          is the tool's own chrome, and it is meant to grow when asked.

          A sibling of the card rather than a child, for two reasons that both
          bite: `.reflection` is `overflow: hidden`, and it is the element the
          reopen animation scales up from `COLLAPSED` — a child would be scaled
          with it and would inherit its transform origin. */}
      {resourcesOpen && <ResourcesPanel />}
    </main>
  );
}
