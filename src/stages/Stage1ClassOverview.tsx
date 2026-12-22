import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Student, Thresholds, Session } from "../types";
import { copy } from "../scenario";
import { Dashboard } from "../dashboard";
import { LEGAL_BUTTON_LABEL, openLegalInfo } from "../legal/LegalInfo";
import { IntroCard } from "./IntroCard";
import { RunFooter } from "./RunFooter";
import { prefersReducedMotion } from "./motion";
import { playReveal, zeroNumbers } from "./reveal";
import { rubberBand } from "./rubber-band";
import "./stage.css";
import "./intro-card.css";
import "./reveal.css";

interface Stage1ClassOverviewProps {
  students: Student[];
  thresholds: Thresholds;
  session: Session;
  onContinue: () => void;
}

/** How long the button wears one metric name before swapping to the next. */
const METRIC_HOLD_MS = 2600;

/** How long the old name takes to fade out before the new one is written in. */
const METRIC_FADE_MS = 320;

/** How long the button stays bare — arrow only — before it puts a name on. */
const METRIC_OPEN_DELAY_MS = 1000;

/**
 * Welcome card for the very first screen: the wordmark *is* the panel, and the
 * way past it is a button wearing one of the dashboard's own measures. It only
 * admits to being Start once the pointer is on it — which is the thesis stated
 * as an interaction rather than as a sentence.
 *
 * All three effects live here rather than in `Stage1ClassOverview`, whose hooks
 * have to sit above its subStep branches so the order matches on all three
 * screens. This component mounts on subStep 0 only, so it owns its own hooks
 * freely. Do not lift any of them out.
 *
 * Only the button advances the run. The card itself is inert, the way every
 * later card in the run is.
 */
function WelcomeCard({
  students,
  thresholds,
  onContinue,
}: {
  students: Student[];
  thresholds: Thresholds;
  onContinue: () => void;
}) {
  const [title, dash, refl] = copy.stage1.welcomeTitle;
  const metrics = copy.stage1.welcomeMetrics;

  // Stage-local, and it stays that way: nothing downstream reads it.
  const [hovered, setHovered] = useState(false);

  const buttonRef = useRef<HTMLButtonElement>(null);
  const metricRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const dashRef = useRef<HTMLSpanElement>(null);
  const reflRef = useRef<HTMLSpanElement>(null);
  const metricIndex = useRef(0);
  const opened = useRef(false);

  // The cross-fade between the metric and Start, and the rotation that runs
  // underneath it. Both write opacity, so they share one effect rather than
  // racing each other for the property. The button arrives bare — arrow only —
  // and puts its first name on a second later, so every name the button ever
  // wears is written from here and none from the markup. Hovering pauses the
  // rotation; reduced motion skips it outright and leaves the first metric on
  // screen.
  useEffect(() => {
    const metric = metricRef.current;
    const label = labelRef.current;
    if (label) label.style.opacity = hovered ? "1" : "0";
    // Not before the first name has been written: an empty span faded up to 1
    // would then have to fade back down to let that name arrive.
    if (metric && opened.current) metric.style.opacity = hovered ? "0" : "1";
    if (!metric || hovered) return;

    const write = (index: number) => {
      metricIndex.current = index;
      metric.textContent = metrics[index]!;
      metric.style.opacity = "1";
      opened.current = true;
    };

    if (prefersReducedMotion()) {
      write(0);
      return;
    }

    // Only the first arrival waits. Coming back from a hover restores the name
    // the button was wearing straight away.
    const delay = opened.current ? 0 : METRIC_OPEN_DELAY_MS;
    let cycle = 0;
    let swap = 0;
    const open = window.setTimeout(() => {
      write(metricIndex.current);
      cycle = window.setInterval(() => {
        metric.style.opacity = "0";
        swap = window.setTimeout(() => {
          write((metricIndex.current + 1) % metrics.length);
        }, METRIC_FADE_MS);
      }, METRIC_HOLD_MS);
    }, delay);

    return () => {
      window.clearTimeout(open);
      window.clearInterval(cycle);
      window.clearTimeout(swap);
    };
  }, [hovered, metrics]);

  // A faint highlight that follows the pointer across the button. Pointer-driven
  // rather than looping, so reduced motion has nothing to switch off.
  useEffect(() => {
    const button = buttonRef.current;
    if (!button) return;

    const move = (event: PointerEvent) => {
      const box = button.getBoundingClientRect();
      const x = ((event.clientX - box.left) / box.width) * 100;
      const y = ((event.clientY - box.top) / box.height) * 100;
      button.style.backgroundImage =
        `radial-gradient(75% 180% at ${x.toFixed(1)}% ${y.toFixed(1)}%,` +
        "rgba(255,255,255,0.26),rgba(255,255,255,0.1) 42%,rgba(255,255,255,0) 72%)";
    };
    const clear = () => {
      button.style.backgroundImage = "";
    };

    button.addEventListener("pointermove", move);
    button.addEventListener("pointerleave", clear);
    return () => {
      button.removeEventListener("pointermove", move);
      button.removeEventListener("pointerleave", clear);
    };
  }, []);

  // Track REFLECTOR out to exactly the width of DASHBOARD above it. This cannot
  // be done in CSS — `text-align: justify` does nothing to a single line — so
  // the two glyph runs are measured with a `Range` and the letter-spacing is
  // solved for. The per-unit width is calibrated from two samples rather than
  // assumed, so a page zoom never enters the arithmetic; the negative margin
  // cancels the trailing unit CSS adds after the last glyph.
  //
  // Re-run when the webfont lands, because Archivo's metrics are not the
  // fallback's, and on resize, because the heading's size is fluid.
  useLayoutEffect(() => {
    const dashEl = dashRef.current;
    const reflEl = reflRef.current;
    if (!dashEl || !reflEl) return;

    const runWidth = (el: HTMLElement): number => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getBoundingClientRect().width;
    };

    let alive = true;
    const fit = () => {
      if (!alive) return;
      reflEl.style.letterSpacing = "0px";
      reflEl.style.marginRight = "0px";
      const target = runWidth(dashEl);
      const plain = runWidth(reflEl);
      reflEl.style.letterSpacing = "10px";
      const spread = runWidth(reflEl);
      reflEl.style.letterSpacing = "0px";

      const perUnit = (spread - plain) / 10;
      if (!target || !plain || perUnit <= 0) return;
      const tracking = (target - plain) / perUnit;
      reflEl.style.letterSpacing = `${tracking.toFixed(2)}px`;
      reflEl.style.marginRight = `${(-tracking).toFixed(2)}px`;
    };

    fit();
    void document.fonts.ready.then(fit);
    window.addEventListener("resize", fit);
    return () => {
      alive = false;
      window.removeEventListener("resize", fit);
    };
  }, []);

  return (
    <>
      <Dashboard students={students} thresholds={thresholds} />
      <div className="intro-scene intro-scene--welcome">
        <div className="intro-card">
          <div className="welcome-title">
            <h1 className="welcome-title__name">
              <span className="welcome-title__the">{title}</span>{" "}
              <span className="welcome-title__dash" ref={dashRef}>
                {dash}
              </span>{" "}
              <span className="welcome-title__refl" ref={reflRef}>
                {refl}
              </span>
            </h1>
            <button
              type="button"
              className="welcome-start"
              ref={buttonRef}
              aria-label={copy.stage1.welcomeContinueLabel}
              onClick={onContinue}
              onPointerEnter={() => setHovered(true)}
              onPointerLeave={() => setHovered(false)}
              onFocus={() => setHovered(true)}
              onBlur={() => setHovered(false)}
            >
              <span className="welcome-start__arrow" aria-hidden="true">
                →
              </span>
              <span className="welcome-start__metric" ref={metricRef} aria-hidden="true" />
              <span className="welcome-start__label" ref={labelRef} aria-hidden="true">
                {copy.stage1.welcomeContinueLabel}
              </span>
            </button>
          </div>
        </div>
      </div>
      <footer className="welcome-footer">
        <p className="welcome-footer__text">
          <strong>{copy.about.name}</strong> {copy.about.description}
        </p>
        <div className="welcome-footer__links">
          <a href={copy.about.href}>{copy.about.linkLabel}</a>
          <button type="button" onClick={(event) => openLegalInfo(event.currentTarget)}>
            {LEGAL_BUTTON_LABEL}
          </button>
        </div>
      </footer>
    </>
  );
}

/**
 * Stage 1 has three subSteps:
 * - subStep 0: Welcome screen with title
 * - subStep 1: Centered intro panel with invitation text
 * - subStep 2: Full dashboard scrolling *over* a sticky top card that carries the
 *   invitation and the continue button, and that answers a pull at the top
 *
 * The three of them are also the class-overview reveal (`reveal.ts`), played
 * once per run: the first two hold the dashboard at frame 0 behind their blur,
 * and arriving at the third plays it. That is why every effect below sits *above*
 * the subStep branches — hook order has to be identical on all three screens,
 * the same rule `Stage4Redesign` follows for its settings. `mainRef` is the
 * shared handle: subStep 1's dashboard is rendered inside `IntroCard`, which
 * exposes no ref of its own, but it is still a descendant of this `<main>`.
 */
export function Stage1ClassOverview({
  students,
  thresholds,
  session,
  onContinue,
}: Stage1ClassOverviewProps) {
  const mainRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const dashRef = useRef<HTMLDivElement>(null);

  const preStage = session.subStep < 2 && !prefersReducedMotion();

  // The bars and dots are held by `.stage--reveal-pre`; only the readouts need
  // JS, because text cannot be zeroed in CSS. Re-runs on 0 -> 1 because that
  // swap unmounts one dashboard and mounts another.
  useLayoutEffect(() => {
    const root = mainRef.current;
    if (!preStage || !root) return;
    return zeroNumbers(root);
  }, [session.subStep, preStage]);

  // Keyed on `session.subStep`, so the reveal plays each time the browse screen
  // is reached — including when browser Back returns to it, which replays the
  // opening reveal. That replay is accepted: the alternative, a page-scoped
  // guard, was tried and reverted because it left every second pass through the
  // tool without its opening argument. A restart is a fresh run and opens on
  // the same empty frame the first one did.
  useLayoutEffect(() => {
    if (session.subStep !== 2 || prefersReducedMotion()) return;
    const root = mainRef.current;
    if (!root) return;
    return playReveal(root);
  }, [session.subStep]);

  // The browse screen's rubber band. A plain effect, not a layout one: nothing
  // here has to land before paint, since the band starts at rest and only moves
  // once something pulls it.
  useEffect(() => {
    if (session.subStep !== 2) return;
    const card = cardRef.current;
    const dash = dashRef.current;
    if (!card || !dash) return;
    return rubberBand(card, dash);
  }, [session.subStep]);

  const stageClass = `stage${preStage ? " stage--reveal-pre" : ""}`;

  if (session.subStep === 0) {
    return (
      <main className={stageClass} ref={mainRef}>
        <WelcomeCard
          students={students}
          thresholds={thresholds}
          onContinue={onContinue}
        />
      </main>
    );
  }

  if (session.subStep === 1) {
    return (
      <main className={stageClass} ref={mainRef}>
        <IntroCard
          students={students}
          thresholds={thresholds}
          kicker={copy.stage1.kicker}
          invitation={copy.stage1.invitation}
          continueLabel={copy.stage1.continueLabel}
          onContinue={onContinue}
        />
      </main>
    );
  }

  return (
    <main className={`${stageClass} stage--browse`} ref={mainRef}>
      <div className="stage__header">
        <div className="stage__header-card" ref={cardRef}>
          <div className="stage__intro">
            <p className="stage__kicker">{copy.stage1.kicker}</p>
            <p className="stage__lede">{copy.stage1.invitation}</p>
          </div>
          <button className="stage__header-continue" onClick={onContinue}>
            {copy.stage1.continueLabel}
          </button>
        </div>
      </div>
      <div className="stage__dash" ref={dashRef}>
        <Dashboard students={students} thresholds={thresholds} />
        <RunFooter />
      </div>
    </main>
  );
}
