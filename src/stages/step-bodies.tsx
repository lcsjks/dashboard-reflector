import type { Student, Thresholds } from "../types";
import { copy, defaultThresholds } from "../scenario";
import { classify } from "../grading";
import type { Decision, Step } from "./script";
import "./step-bodies.css";

/**
 * The bodies a step card can carry, one small component per `Step` kind.
 *
 * They live apart from the stages because a synthesis reads the same wherever
 * in the script it lands — stage 2 delivers five of them and stage 3 two, and
 * neither stage should own the markup.
 */

/**
 * An impossible state reached anyway: a step index with no step, a step kind the
 * stage does not carry, or a scene naming a student who has left the roster.
 * Not teacher-facing copy — if this renders, the script and the stage have
 * disagreed and the run is already broken. `detail` says which.
 */
export function StepFallback({ detail }: { detail: string }) {
  return <p className="step-error">Nothing to show here — {detail}.</p>;
}

/** Body text, one `<p>` per line. `className` so the threshold step can render
 *  its closing lines in caption type without a second component. */
function Paragraphs({
  body,
  className = "step-text",
}: {
  body: readonly string[];
  className?: string;
}) {
  return (
    <>
      {body.map((line, i) => (
        <p key={i} className={className}>
          {line}
        </p>
      ))}
    </>
  );
}

export function SynthesisBody({ step }: { step: Extract<Step, { kind: "synthesis" }> }) {
  return (
    <>
      {step.eyebrow && <p className="step-eyebrow">{step.eyebrow}</p>}
      <h2 className="step-card__title">{step.title}</h2>
      {step.subtitle && <p className="step-subtitle">{step.subtitle}</p>}
      <Paragraphs body={step.body} />
      {step.items && (
        <ul className="step-items">
          {step.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
      {step.outro && <Paragraphs body={step.outro} />}
    </>
  );
}

interface PairBodyProps {
  nudged: Student | undefined;
  other: Student | undefined;
}

interface CompareBodyProps extends PairBodyProps {
  question: string;
  choice: string | undefined;
  onChoose: (studentId: string) => void;
}

/**
 * Forced choice: two buttons, one per student — no slider, no confidence scale.
 * A slider has a middle, and a middle is an escape hatch; the forced choice is
 * the mechanism. Continue is gated by the caller rather than hidden, so the
 * card does not resize the moment a choice is made.
 */
export function CompareBody({ nudged, other, question, choice, onChoose }: CompareBodyProps) {
  if (!nudged || !other) return <StepFallback detail="a student in this pair is missing" />;

  return (
    <>
      <h2 className="step-card__title">{question}</h2>

      <div className="step-choices">
        {[nudged, other].map((student) => (
          <button
            key={student.id}
            className={`step-choice ${choice === student.id ? "step-choice--selected" : ""}`}
            // The selected state is otherwise carried by colour alone.
            aria-pressed={choice === student.id}
            onClick={() => onChoose(student.id)}
          >
            <i className="vd-avatar" aria-hidden="true">
              {student.initials}
            </i>
            <span className="step-choice__name">{student.name}</span>
          </button>
        ))}
      </div>
    </>
  );
}

interface RevealBodyProps extends PairBodyProps {
  step: Extract<Step, { kind: "reveal" }>;
  choice: string | undefined;
}

/**
 * The teacher's pick, echoed back, and the reveal itself. No reveal states who
 * actually did better on the next test — the dashboard cannot tell you, and
 * that is the answer.
 */
export function RevealBody({ step, nudged, other, choice }: RevealBodyProps) {
  if (!nudged || !other) return <StepFallback detail="a student in this pair is missing" />;

  const picked = choice === nudged.id ? nudged : choice === other.id ? other : null;

  return (
    <>
      {picked && (
        <p className="step-pick">
          {copy.stage2.pickPrefix} <strong>{picked.name.split(" ")[0]}</strong>
        </p>
      )}
      <h2 className="step-card__title">{step.title}</h2>
      <Paragraphs body={step.body} />
    </>
  );
}

interface DebriefBodyProps {
  step: Extract<Step, { kind: "debrief" }>;
  decision: Decision | null;
  notifyParents: boolean;
}

/**
 * What the teacher just did, named — and nothing about whether it was right.
 *
 * The decision line is split around its verb the way `RevealBody` splits the
 * pick, so the bold sits in the markup and the authored copy stays a sentence
 * fragment. `decision` cannot be null in the run — the recommendation only
 * advances on a choice — but the rest of the panel reads without it, so a null
 * drops the line rather than the step.
 *
 * Only accepting can carry the parents clause. Rejecting with the switch left on
 * sent nobody anything, so naming it there would report a message that was never
 * sent — which is why the branch tests the decision and not just the flag.
 *
 * Renders: eyebrow -> decision line -> body paragraphs. The decision comes first
 * because it is what the teacher just did: the panel answers it rather than
 * preambling it, which is what a paragraph standing between the eyebrow and the
 * echo used to do.
 */
export function DebriefBody({ step, decision, notifyParents }: DebriefBodyProps) {
  const text = copy.stage3.recommendationDebrief;

  return (
    <>
      <p className="step-eyebrow">{step.eyebrow}</p>
      {decision && (
        <p className="step-text">
          {text.decisionPrefix} <strong>{text.decisions[decision]}</strong>{" "}
          {decision === "accepted" && notifyParents
            ? text.parentsSuffix
            : text.decisionSuffix}{" "}
          {text.decisionQuestion}
        </p>
      )}
      <Paragraphs body={step.body} />
    </>
  );
}

interface ThresholdBodyProps {
  students: Student[];
  thresholds: Thresholds;
  onChange: (green: number) => void;
}

const BANDS = ["green", "amber", "red"] as const;

function countByBand(students: Student[], t: Thresholds) {
  const counts = { green: 0, amber: 0, red: 0 };
  for (const student of students) counts[classify(student, t)]++;
  return counts;
}

/**
 * Where the load-bearing constraint pays off: this re-renders the whole live
 * dashboard, same components, only `thresholds` differing. Nothing about a
 * student changes and several of them change colour.
 */
export function ThresholdBody({ students, thresholds, onChange }: ThresholdBodyProps) {
  const slider = copy.stage2.pairs.scoreBoundary.threshold;
  const current = countByBand(students, thresholds);
  const original = countByBand(students, defaultThresholds);

  return (
    <>
      <h2 className="step-card__title">{slider.title}</h2>
      <p className="step-text">{slider.subtitle}</p>

      <label className="step-slider-label" htmlFor="threshold-green">
        {slider.greenLabel} <b>{thresholds.green}</b>
      </label>
      <input
        id="threshold-green"
        type="range"
        min={0}
        max={100}
        value={thresholds.green}
        onChange={(e) => onChange(Number(e.target.value))}
        className="step-slider"
      />

      <ul className="step-counts">
        {BANDS.map((band) => (
          <li key={band} className={`step-count step-count--${band}`}>
            <i className="step-count__dot" aria-hidden="true" />
            {copy.bands[band]}: <b>{current[band]}</b>
            {current[band] !== original[band] && (
              <span className="step-count-was"> was {original[band]}</span>
            )}
          </li>
        ))}
      </ul>

      <Paragraphs body={slider.caption} className="step-caption" />
    </>
  );
}
