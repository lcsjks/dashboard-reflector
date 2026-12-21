import { Dashboard } from "../dashboard";
import type { Student, Thresholds } from "../types";
import { BackButton } from "./BackButton";
import "./intro-card.css";

interface IntroCardProps {
  /** Omitted when `backdrop` is "none" — there is no dashboard to build. */
  students?: Student[];
  thresholds?: Thresholds;
  /**
   * What sits behind the card. "dashboard" is the product under a blur, which
   * is how stages 1 and 2 introduce themselves: the thing being talked about is
   * already there, waiting.
   *
   * Stage 4 asks for "none". By then stage 3 has closed by shrinking the
   * dashboard into a frame and calling it one argument among possible ones, and
   * the hand-over reads as a hand-over only if that argument is cleared away
   * first. The teacher is given an empty screen and then builds one back.
   */
  backdrop?: "dashboard" | "none";
  /**
   * Whether the card fades up on arriving, rather than appearing in one frame.
   *
   * Asked for per call site rather than derived from `backdrop`. The entrance
   * used to come free with "none", which meant the only card that had it was
   * stage 4's — the one that happened to have nothing behind it. Stage 2's
   * intro takes it too; stage 1's is deliberately still.
   */
  arrive?: boolean;
  kicker: string;
  /**
   * A heading under the kicker. Only stage 4's hand-over passes one — stages 1
   * and 2 introduce themselves with the kicker alone, and the card renders no
   * heading element at all when it is omitted.
   */
  title?: string;
  /** One paragraph, or several. Stage 4's opens with two. */
  invitation: string | readonly string[];
  continueLabel: string;
  onContinue: () => void;
  /** When given, the B3e back button renders beside the kicker. */
  onBack?: (() => void) | undefined;
}

/**
 * A floating transparent panel for stage introductions with dimmed background.
 * Similar to StepCard but centered and meant for initial stage introductions.
 * Displays kicker, invitation text, and a continue button in a translucent card.
 * The background is dimmed with a bright blur overlay.
 */
export function IntroCard({
  students,
  thresholds,
  backdrop = "dashboard",
  arrive = false,
  kicker,
  title,
  invitation,
  continueLabel,
  onContinue,
  onBack,
}: IntroCardProps) {
  const dashboard = backdrop === "dashboard" && students && thresholds;

  return (
    <>
      {dashboard && <Dashboard students={students} thresholds={thresholds} />}

      <div className={`intro-scene${dashboard ? "" : " intro-scene--bare"}`}>
        <div className={`intro-card${arrive ? " intro-card--arrive" : ""}`}>
          {onBack ? (
            <div className="intro-card__kicker-row">
              <BackButton onBack={onBack} />
              <p className="intro-card__kicker">{kicker}</p>
            </div>
          ) : (
            <p className="intro-card__kicker">{kicker}</p>
          )}
          {title && <h2 className="intro-card__title">{title}</h2>}
          {(typeof invitation === "string" ? [invitation] : invitation).map((line, i) => (
            <p key={i} className="intro-card__invitation">
              {line}
            </p>
          ))}
          <button className="intro-card__continue" onClick={onContinue}>
            {continueLabel}
          </button>
        </div>
      </div>
    </>
  );
}
