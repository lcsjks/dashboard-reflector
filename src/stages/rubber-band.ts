/**
 * The browse screen's rubber band: pulling up when the page is already at the
 * top stretches the card and pushes the dashboard down, then a critically
 * damped spring pulls both back.
 *
 * It is a signal and never a state. There is no far end to rest at — every pull
 * is answered by a return the teacher did not ask for — so the screen can say
 * "the top is the top" without leaving anything behind to undo.
 *
 * **Wheel deltas feed velocity, not position.** A notched mouse wheel and a
 * trackpad flick arrive as wildly different streams of numbers; read as force on
 * a mass, both land as one continuous motion, and the stretch stops tracking a
 * stuttering input frame for frame.
 *
 * **The integrator is time-based**, so the spring settles in the same span of
 * seconds at 60Hz and at 120Hz. A fixed per-frame decay — the study's first
 * pass — is a different animation on every refresh rate. `dt` is capped because
 * a backgrounded tab hands back one enormous first step, which an uncapped
 * integrator resolves as the card flung somewhere it was never asked to go.
 *
 * **The resistance term** scales each new push by how far the band is already
 * stretched, so the limit is approached rather than struck. Without it a fast
 * flick reaches `MAX_PULL` on its first frame and the clamp does the work, which
 * reads as a stop rather than a stretch.
 *
 * Writing `transform` is safe here, and this is the only screen in the run where
 * it would be: the browse screen has no `StepCard`, so no placement is measured
 * against a moving element, and the reveal playing beside it writes
 * `textContent` rather than reading geometry. The concern behind invariant 12
 * has nothing to land on.
 *
 * Dead under `prefers-reduced-motion`: nothing is bound and nothing moves.
 */

import { prefersReducedMotion } from "./motion";

/** Spring constants. Damping is at the critical ratio for this stiffness — it
    returns once and does not oscillate, because a bounce would read as a state. */
const STIFFNESS = 190;
const DAMPING = 26;

/** The furthest the band stretches, in px of pull. */
const MAX_PULL = 96;

/** A push is `min(px, MAX) * FORCE`. The clamp is what keeps one violent flick
    from being a different gesture than a firm one. */
const WHEEL_MAX_PX = 60;
const WHEEL_FORCE = 11;
const TOUCH_MAX_PX = 40;
const TOUCH_FORCE = 14;

/** Ceiling on velocity, px/s, and how much of a new push survives the stretch
    already in the band. */
const MAX_VELOCITY = 1400;
const RESISTANCE = 0.55;

/** Seconds. One frame at 30Hz, so a stalled tab integrates one frame, not ten. */
const MAX_DT = 0.032;

/** Below both of these the spring is called home and snapped to exactly zero. */
const REST_X = 0.15;
const REST_V = 1.5;

/** `deltaMode` normalisation: lines and pages into px. */
const LINE_PX = 16;
const PAGE_PX = 400;

/** What survives of the velocity when the band arrives back at rest early. */
const FLOOR_BOUNCE = 0.4;

/** The pull, divided into the card's scale and the dashboard's travel. The card
    barely grows — the movement the eye reads is the gap opening beneath it. */
const CARD_STRETCH = 1900;
const DASH_FOLLOW = 0.34;

/** Scroll positions within this of the top count as the top. */
const AT_TOP_PX = 1;

/**
 * Bind the band to a card and the dashboard below it, and hand back a cancel.
 */
export function rubberBand(card: HTMLElement, dash: HTMLElement): () => void {
  if (prefersReducedMotion()) return () => {};

  /** Displacement, px of pull. */
  let x = 0;
  /** Velocity, px/s. */
  let v = 0;
  let raf = 0;
  let last = 0;
  let touchY: number | null = null;

  const atTop = () => window.scrollY <= AT_TOP_PX;

  const apply = () => {
    card.style.transform = `translate3d(0,0,0) scale(${(1 + x / CARD_STRETCH).toFixed(4)})`;
    dash.style.transform = `translate3d(0,${(x * DASH_FOLLOW).toFixed(2)}px,0)`;
  };

  const tick = (now: number) => {
    raf = 0;
    const dt = Math.min((now - last) / 1000, MAX_DT);
    last = now;

    v += (-STIFFNESS * x - DAMPING * v) * dt;
    x += v * dt;
    if (x < 0) {
      x = 0;
      v *= FLOOR_BOUNCE;
    }
    if (x > MAX_PULL) {
      x = MAX_PULL;
      v = 0;
    }
    apply();

    if (Math.abs(x) > REST_X || Math.abs(v) > REST_V) {
      raf = requestAnimationFrame(tick);
    } else {
      x = 0;
      v = 0;
      apply();
    }
  };

  const start = () => {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };

  const push = (force: number) => {
    v += force * (1 - x / MAX_PULL) * RESISTANCE;
    if (v > MAX_VELOCITY) v = MAX_VELOCITY;
    start();
  };

  const onWheel = (e: WheelEvent) => {
    if (!atTop() || e.deltaY >= 0) return;
    // Line-mode wheels report ~3 per notch; normalise before it becomes force.
    const px =
      e.deltaMode === 1
        ? -e.deltaY * LINE_PX
        : e.deltaMode === 2
          ? -e.deltaY * PAGE_PX
          : -e.deltaY;
    push(Math.min(px, WHEEL_MAX_PX) * WHEEL_FORCE);
  };

  const onTouchStart = (e: TouchEvent) => {
    touchY = e.touches[0]?.clientY ?? null;
  };

  const onTouchMove = (e: TouchEvent) => {
    const y = e.touches[0]?.clientY;
    if (touchY === null || y === undefined) return;
    const dy = y - touchY;
    touchY = y;
    if (atTop() && dy > 0) push(Math.min(dy, TOUCH_MAX_PX) * TOUCH_FORCE);
  };

  // Passive throughout: the band never cancels a scroll, it only answers one
  // the page had no room to perform.
  window.addEventListener("wheel", onWheel, { passive: true });
  window.addEventListener("touchstart", onTouchStart, { passive: true });
  window.addEventListener("touchmove", onTouchMove, { passive: true });

  return () => {
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("touchstart", onTouchStart);
    window.removeEventListener("touchmove", onTouchMove);
    if (raf) cancelAnimationFrame(raf);
  };
}
