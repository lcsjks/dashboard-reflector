import { copy } from "../scenario";
import "./back-button.css";

interface BackButtonProps {
  onBack: () => void;
}

/**
 * The small round back button ("B3e"), on the panels the brief marks "Yes".
 *
 * It does nothing but call `history.back()`, so the panel button and the
 * browser's own Back button share one mechanism and can never disagree. Every
 * screen that shows it has a predecessor in the run, so `history.back()`
 * always lands on a step of the Reflector.
 */
export function BackButton({ onBack }: BackButtonProps) {
  return (
    <button
      type="button"
      className="back-button"
      onClick={onBack}
      aria-label={copy.back.label}
      title={copy.back.label}
    >
      <span className="back-button__circle">
        <svg
          width="12"
          height="12"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M10 3L5 8l5 5" />
        </svg>
      </span>
    </button>
  );
}
