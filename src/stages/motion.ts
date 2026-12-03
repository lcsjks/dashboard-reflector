/**
 * Motion the tool's own chrome performs, as opposed to the vendor product's.
 *
 * The dashboard's reduced-motion rule is scoped to `.vd *` (`dashboard.css`), so
 * everything outside it has to ask separately. Two shells now do — `StepCard`
 * fires its arrival scroll sixteen times in a run, each across a dashboard three
 * screen-heights tall, and `ContainedShell` shrinks the whole product into a
 * frame — so the query lives here rather than in either of them.
 */
export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** The run's one easing curve, shared by every card arrival. */
export const EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

/** How long a card's body takes to fade in on a step that does not move it. */
export const ENTER_MS = 200;
