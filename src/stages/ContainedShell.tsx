import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Dashboard } from "../dashboard";
import { defaultThresholds } from "../scenario";
import type { Student } from "../types";
import type { Step } from "./script";
import { EASE, ENTER_MS, prefersReducedMotion } from "./motion";
import { BackButton } from "./BackButton";
import "./contained.css";

/**
 * The screen for a `contained` step: the dashboard shrunk into a frame, and the
 * step's text in the space that opens around it.
 *
 * This is the one shell that does not go through `StepCard`. A card points at
 * something; these two steps are about the whole product, and the thing they
 * need is not a pointer but a boundary. Nothing is anchored, nothing is lit, and
 * no placement is measured — the grid puts the text beside the object and the
 * only measurement is how far the object has to shrink to fit.
 */

/** The dashboard's own layout width. Mirrored in `contained.css`. */
const NATURAL_W = 1180;

/** Below this the layout stacks and the page scrolls. Mirrored in `contained.css`. */
const STACK_BELOW = 900;

/** Breathing room inside the slot, so the frame never touches its edges. */
const SLOT_PAD = 24;

/**
 * Shrink the frame to fit, and leave a little more than that. `0.92` is the
 * margin that keeps the object reading as an object rather than as the screen;
 * the second factor is the hair that stops a frame from ever landing flush
 * against the slot on a viewport that divides exactly.
 */
const FIT = 0.92 * 0.985;

/** Stacked, the object still has to read as one — a full-width one would not. */
const STACKED_CAP = 0.6;

/** The dashboard streams its panels in; below this it has not laid out yet. */
const MIN_REAL_HEIGHT = 200;

/**
 * The observer fires on the resize we ourselves caused, so committing every
 * computed scale would never settle. Only a real change is worth a render.
 */
const SETTLE = 0.002;

/**
 * The shrink is the one moment in the run where the product stops being the
 * screen, so it is deliberately slower than a card arrival: long enough to be
 * watched rather than merely noticed, and it only ever happens once.
 *
 * The delay is ~0.68 of the shrink, so the text starts as the object is
 * settling rather than over one still visibly moving. **Change the two
 * together** — slowing the shrink alone lands the text on a travelling frame.
 */
const SHRINK_MS = 600;
const ENTER_DELAY_MS = 410;

interface ContainedShellProps {
  students: Student[];
  step: Extract<Step, { kind: "synthesis" }>;
  /** From `progressLabel` — "13 of 14". Doubles as the step's kicker. */
  progress: string | null;
  continueLabel: string;
  onContinue: () => void;
  onBack?: (() => void) | undefined;
}

export function ContainedShell({
  students,
  step,
  progress,
  continueLabel,
  onContinue,
  onBack,
}: ContainedShellProps) {
  const slotRef = useRef<HTMLDivElement>(null);
  const objectRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  const [scale, setScale] = useState(0.34);

  /** Whether the shrink has already run. It belongs to arriving at the
   *  contained layout, not to each step in it — step 14 keeps the frame
   *  exactly where step 13 left it, which is what makes it read as a second
   *  claim about the same object rather than a new screen. */
  const arrived = useRef(false);

  useLayoutEffect(() => {
    const slot = slotRef.current;
    const object = objectRef.current;
    if (!slot || !object) return;

    const measure = () => {
      const naturalH = object.offsetHeight;
      if (naturalH < MIN_REAL_HEIGHT) return;

      const availW = slot.clientWidth - SLOT_PAD;
      if (availW <= 40) return;

      // Stacked, the slot's height *is* the object's height, so reading it back
      // would shrink the object a little on every pass. There the page scrolls
      // and width alone is the fit, plus a cap.
      const stacked = window.innerWidth < STACK_BELOW;
      const availH = slot.clientHeight - SLOT_PAD;
      const byHeight = !stacked && availH > 140 ? availH / naturalH : Infinity;

      let next = Math.min(availW / NATURAL_W, byHeight) * FIT;
      if (stacked) next = Math.min(next, STACKED_CAP);
      next = Math.max(0.12, next);

      setScale((prev) => (Math.abs(next - prev) > SETTLE ? next : prev));
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(slot);
    observer.observe(object);
    window.addEventListener("resize", measure);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  /**
   * The arrival: the product shrinks from the size it just was into the frame.
   *
   * Step 12 leaves the teacher part-way down a dashboard three screens tall, so
   * the scroll goes to the top first — the contained canvas is a fixed 100vh
   * with nothing below it. Then the frame plays from `1 / scale`, which is
   * natural size: it starts as the full-bleed screen it was and ends as an
   * object, clipped by the canvas on the way. Runs once, on arriving.
   */
  useEffect(() => {
    if (arrived.current) return;
    const frame = frameRef.current;
    if (!frame || scale <= 0 || scale >= 1) return;
    arrived.current = true;

    if (prefersReducedMotion()) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    window.scrollTo({ top: 0, behavior: "auto" });
    frame.animate(
      [{ transform: `scale(${1 / scale})` }, { transform: "none" }],
      { duration: SHRINK_MS, easing: EASE },
    );
  }, [scale]);

  /**
   * The text changes on every step; the frame does not move on any of them. On
   * the arrival it is held back until the object has nearly landed, so the
   * teacher watches the space open before anything fills it.
   *
   * Which step is the arrival is decided by comparing against the id this shell
   * mounted on, not by a "have I run yet" flag. Two things would break a flag.
   * `arrived` is no good because the shrink effect above has already set it by
   * the time this one runs — effects fire in declaration order. And a flag of
   * this effect's own is no good under `StrictMode`, which mounts, cleans up and
   * mounts again in development: the second pass would see itself as the second
   * step and drop the delay, so the dev server would show an arrival the built
   * file does not. Comparing ids is idempotent, so both passes agree.
   *
   * `fill: "backwards"` is what keeps the text invisible during the wait instead
   * of flashing at full opacity and then starting.
   */
  const [arrivalStepId] = useState(step.id);
  useEffect(() => {
    const text = textRef.current;
    if (!text || prefersReducedMotion()) return;
    const anim = text.animate(
      [
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "none" },
      ],
      {
        duration: ENTER_MS,
        delay: step.id === arrivalStepId ? ENTER_DELAY_MS : 0,
        easing: EASE,
        fill: "backwards",
      },
    );
    // Without this, StrictMode's second pass leaves two animations on the
    // element and the later one wins whatever the first was doing.
    return () => anim.cancel();
  }, [step.id, arrivalStepId]);

  return (
    <main className="stage stage--contained">
      <div className="contained">
        <div className="contained__text" ref={textRef}>
          {onBack && progress ? (
            <div className="contained__kicker-row">
              <BackButton onBack={onBack} />
              <p className="contained__kicker">{progress}</p>
            </div>
          ) : (
            progress && <p className="contained__kicker">{progress}</p>
          )}
          <h2 className="contained__title">{step.title}</h2>

          {step.body.map((line, i) => (
            <p key={i} className="contained__body">
              {line}
            </p>
          ))}

          {step.items && (
            <ol className="contained__questions">
              {step.items.map((item) => (
                <li key={item} className="contained__question">
                  <span className="contained__question-text">{item}</span>
                </li>
              ))}
            </ol>
          )}

          <button className="contained__continue" onClick={onContinue}>
            {continueLabel}
          </button>
        </div>

        <div className="contained__slot" ref={slotRef}>
          <div className="contained__frame" ref={frameRef}>
            {/* `zoom` and not a transform — see the note in contained.css. */}
            <div style={{ zoom: scale }}>
              <div className="contained__object" ref={objectRef}>
                <Dashboard students={students} thresholds={defaultThresholds} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
