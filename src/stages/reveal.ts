/**
 * The class-overview reveal — stage 1's entrance, hand-written the way
 * `redesign.css` and `collapse.ts` were. The thesis: *the frame lands at
 * once; every measured value grows in.*
 *
 * What arrives is the class table's two measured columns — **Overall score** and
 * **Course completed**. The completion bar sweeps out, the band dot pops, and
 * both numbers count up from zero. Everything else is simply there: the table,
 * the headings, and the four panels under it.
 *
 * The panels are left out because of where they sit. The dashboard is two to
 * three screen-heights tall, so on most screens the teacher's first sight of the
 * browse screen ends somewhere in the class table — the access-time histogram,
 * the two leaderboards and the time buckets would all animate below the fold and
 * be over before anyone scrolled to them. For this entrance they are chrome. The
 * rank column is left out for a different reason: rank is an index, not a
 * measurement, and it has nothing to count up from. "4h 20m" is left out for a
 * third — it reads as a label, and `parseNumeric` rejects it rather than relying
 * on the selector.
 *
 * **This module reads the rendered DOM; `dashboard/` knows nothing about it.**
 * That is the same boundary `anchor.tsx` keeps and it is kept the same way — by
 * naming elements from outside rather than by teaching them why they are being
 * named. The study scraped by computed style (`borderTopLeftRadius === '4px'`)
 * because it was animating an opaque design import; here the real class names
 * are available, so the three selectors below name them and `reveal.test.ts`
 * pins them in both directions: the classes that must exist, and the panels'
 * classes that must stay out. A rename in `dashboard/` would otherwise drop a
 * whole family of the reveal in silence, and a panel class put back into a
 * selector would move the entrance below the fold again with nothing to object.
 */

/**
 * The study's own curve, and deliberately not the run's `EASE` from `motion.ts`.
 * Every other animation in the run moves something that was already on screen;
 * this one brings a value in from nothing.
 */
export const EASE_REVEAL = "cubic-bezier(.22,1,.36,1)";

export const HBAR_MS = 640;
export const HBAR_DELAY_MS = 80;
export const HBAR_STAGGER_MS = 16;

export const DOT_MS = 380;
export const DOT_DELAY_MS = 200;
export const DOT_STAGGER_MS = 18;
/** The dot's overshoot, at 70% of its duration. */
export const DOT_OVERSHOOT = 1.18;

export const NUM_MS = 700;
export const NUM_DELAY_MS = 60;
export const NUM_STAGGER_MS = 12;

/** The course-completion fill — one width-driven bar per student. */
export const HBAR_SELECTOR = ".vd-progress__fill";
/** The band dot in a score pill. */
export const DOT_SELECTOR = ".vd-pill__dot";
/** The two readouts: the score itself, and the completion percentage. */
export const NUM_SELECTOR = ".vd-pill__score, .vd-progress__value";

/**
 * A quantity, optionally followed by a single "%" or "d". "77", "62%", "6.2"
 * and "5 d" parse; "4h 20m" and "3 students" do not, which is the whole of the
 * label exclusion — a looser trailing group would swallow " students" and count
 * a caption up from zero.
 */
const NUMERIC = /^(\s*)(\d+(?:\.\d+)?)(\s*[%d]?\s*)$/;

export interface Numeric {
  prefix: string;
  value: number;
  /** Digits after the point, so the zero form keeps the readout's own shape. */
  decimals: number;
  suffix: string;
}

export function parseNumeric(text: string): Numeric | null {
  const m = NUMERIC.exec(text);
  if (!m) return null;
  const digits = m[2]!;
  return {
    prefix: m[1]!,
    value: parseFloat(digits),
    decimals: (digits.split(".")[1] ?? "").length,
    suffix: m[3]!,
  };
}

/** "6.2" becomes "0.0", "62%" becomes "0%", "5 d" becomes "0 d". */
export function zeroForm(n: Numeric): string {
  return n.prefix + (0).toFixed(n.decimals) + n.suffix;
}

/** Where a staggered family's last element lands, in ms from the start. */
export function familyEnd(
  delay: number,
  stagger: number,
  duration: number,
  count: number,
): number {
  return count === 0 ? 0 : delay + (count - 1) * stagger + duration;
}

interface Target extends Numeric {
  el: HTMLElement;
  original: string;
}

function numericTargets(root: HTMLElement): Target[] {
  const out: Target[] = [];
  for (const el of root.querySelectorAll<HTMLElement>(NUM_SELECTOR)) {
    const original = el.textContent ?? "";
    const parsed = parseNumeric(original);
    if (parsed) out.push({ el, original, ...parsed });
  }
  return out;
}

/**
 * Hold every readout at zero, and hand back the restore.
 *
 * The completion bars and the band dots reach frame 0 through
 * `.stage--reveal-pre` in `reveal.css`; text cannot be zeroed in CSS, so the
 * intro screens run this and `playReveal` runs it again for its own first frame.
 * Both go through the same function, so the two ends of the animation can never
 * disagree about what zero looks like.
 *
 * The write is `textContent`, which is safe only because nothing re-renders the
 * stage 1 dashboard while it is held: these screens have no spotlight, no
 * threshold slider and no display settings. Both readouts are a single text
 * node of their own — `ScorePill`'s number and `ProgressBar`'s percentage — so
 * there are no children for it to collapse. The original is put back on cleanup.
 */
export function zeroNumbers(root: HTMLElement): () => void {
  const targets = numericTargets(root);
  for (const t of targets) t.el.textContent = zeroForm(t);
  return () => {
    for (const t of targets) t.el.textContent = t.original;
  };
}

/**
 * Start the reveal on a rendered dashboard, and hand back a cancel.
 *
 * Every WAAPI call takes `fill: "backwards"` and never `"forwards"` — the same
 * rule `Stage4Redesign` follows. Backwards holds frame 0 from the moment the
 * animation is constructed, so a caller running this in a *layout* effect gets
 * the animation's first frame as the screen's first painted frame with no
 * flash; forwards would leave a transform sitting in any rect measured later.
 *
 * The count-up is the one family that cannot be a WAAPI animation, since it
 * writes text rather than a style. It is zeroed synchronously here for the same
 * no-flash reason and stepped from `requestAnimationFrame` after that.
 */
export function playReveal(root: HTMLElement): () => void {
  const anims: Animation[] = [];
  const frames = new Map<HTMLElement, number>();

  const play = (
    el: HTMLElement,
    keyframes: Keyframe[],
    duration: number,
    delay: number,
    easing: string,
  ) => {
    anims.push(el.animate(keyframes, { duration, delay, easing, fill: "backwards" }));
  };

  // Document order is the stagger order, which is what makes the reveal read
  // down the class rather than at random.
  const family = (selector: string, run: (el: HTMLElement, i: number) => void) => {
    root.querySelectorAll<HTMLElement>(selector).forEach(run);
  };

  family(HBAR_SELECTOR, (el, i) => {
    play(
      el,
      [
        { transform: "scaleX(0)", transformOrigin: "0% 50%" },
        { transform: "scaleX(1)", transformOrigin: "0% 50%" },
      ],
      HBAR_MS,
      HBAR_DELAY_MS + i * HBAR_STAGGER_MS,
      EASE_REVEAL,
    );
  });

  family(DOT_SELECTOR, (el, i) => {
    play(
      el,
      [
        { transform: "scale(0)", opacity: 0 },
        { transform: `scale(${DOT_OVERSHOOT})`, opacity: 1, offset: 0.7 },
        { transform: "scale(1)", opacity: 1 },
      ],
      DOT_MS,
      DOT_DELAY_MS + i * DOT_STAGGER_MS,
      "ease-out",
    );
  });

  const targets = numericTargets(root);
  for (const t of targets) t.el.textContent = zeroForm(t);

  targets.forEach((t, i) => {
    const start = performance.now() + NUM_DELAY_MS + i * NUM_STAGGER_MS;
    const step = (now: number) => {
      if (now < start) {
        frames.set(t.el, requestAnimationFrame(step));
        return;
      }
      const p = Math.min(1, (now - start) / NUM_MS);
      const eased = 1 - Math.pow(1 - p, 3);
      if (p < 1) {
        t.el.textContent = t.prefix + (t.value * eased).toFixed(t.decimals) + t.suffix;
        frames.set(t.el, requestAnimationFrame(step));
      } else {
        t.el.textContent = t.original;
        frames.delete(t.el);
      }
    };
    frames.set(t.el, requestAnimationFrame(step));
  });

  return () => {
    for (const a of anims) a.cancel();
    for (const handle of frames.values()) cancelAnimationFrame(handle);
    frames.clear();
    for (const t of targets) t.el.textContent = t.original;
  };
}
