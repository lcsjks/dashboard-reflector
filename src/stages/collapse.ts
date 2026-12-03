/**
 * The exit from stage 4 and the arrival at stage 5, which are one movement.
 *
 * The control panel slides back *under* the dashboard rather than wiping away,
 * and in the same motion the dashboard re-centres itself on the axis the
 * reflection will use. It then shrinks to a point below that axis, the screen
 * holds on empty ground for a beat, and the reflection card opens back out of
 * the exact spot the dashboard vanished into. Symmetrical, and quiet: the
 * product is not dismissed, it is put away and something else is unpacked from
 * the same place.
 *
 * Stage 4 plays the collapse and the beat; stage 5 plays the reopen. Neither
 * can see the other — there is no shared canvas, because the two stages are
 * mounted exclusively — so what makes the movement one movement is this file:
 * both ends read the same sink point and the same clock, and `collapse.test.ts`
 * pins the arithmetic between them.
 *
 * The way *in* to stage 4's controls is the same gesture reversed, and it is
 * timed here too: the screen the teacher leaves by folding should be the screen
 * they arrived at by unfolding.
 *
 * **The sink point is a point on the screen, not in the document.** Stage 4
 * leaves the teacher wherever they scrolled to on a dashboard three screens
 * tall and stage 5 opens at the top of a short page; only viewport coordinates
 * make those the same pixel. Both elements are centred in their own wrapper, so
 * the x half of the origin is `50%` on both and needs no computing — for the
 * dashboard because the re-centring shift is applied in the same transform, and
 * for the reflection card because it is centred already.
 */

/** Everything that arrives. The study's `RC`. */
export const EASE_OPEN = "cubic-bezier(0.2, 0.8, 0.2, 1)";

/** Everything that leaves. The study's `EX`. */
export const EASE_CLOSE = "cubic-bezier(0.4, 0, 1, 1)";

/**
 * The panel's slide is not here. It is a fixed distance on its own curve and
 * needs nothing measured, so it is a keyframe in `redesign.css` — where the
 * paint order that puts it *under* the dashboard is set too, and the two belong
 * together.
 */

/**
 * A point, near enough. Not `scale(0)`: the two axes differ because the thing
 * collapsing is wider than it is tall on screen, and a hairline that keeps a
 * trace of that reads as the object folding rather than as a dot appearing.
 */
export const COLLAPSED = "scale(0.05, 0.07)";

/**
 * The arrival, which is the fold played backwards.
 *
 * The dashboard comes back centred, as though there were no sidebar — it rises
 * where the reflection card's axis is, not where it will end up. Then it slides
 * left onto its own column while the panel slides right out from under it, the
 * two moving together over the same 250ms.
 *
 * `RISE_MS` is the dashboard's own arrival and is unchanged from the version
 * that had no unfold after it; the panel's delay in `redesign.css` mirrors it,
 * because the panel waits under the dashboard until the rise has landed.
 *
 * The unfold is longer than the 150ms fold it reverses, and deliberately: the
 * symmetry is in the direction, not in the clock. Leaving can be brisk, arriving
 * is what the teacher has to read.
 */
export const RISE_MS = 340;
export const UNFOLD_MS = 250;

/**
 * The fold: the panel going back under the dashboard and the dashboard moving
 * onto the card's axis, which are one gesture and take one duration.
 *
 * It is also when the shrink begins. The study overlapped them by 30ms; here
 * the four phases are strictly sequential, so there is one constant per phase
 * and no arithmetic between two of them.
 */
export const FOLD_MS = 150;

/** The shrink to a point, once the fold has landed. */
export const SINK_MS = 250;

/**
 * The dashboard fades as it shrinks, delayed by its own duration so that it is
 * gone before the shrink is — the last frames are of nothing rather than of a
 * speck.
 */
export const SINK_FADE_MS = 120;

/** Empty ground. The longest silence in the run, and the whole point of it. */
export const HOLD_MS = 900;

/** When stage 4 stands down and stage 5 takes over. */
export const HANDOFF_MS = FOLD_MS + SINK_MS + HOLD_MS;

/** The card opening back out of the sink point. */
export const OPEN_MS = 300;
export const OPEN_FADE_MS = 120;

/** The questions, rising into the card while it is still opening. */
export const QUESTION_MS = 300;
export const QUESTION_DELAY_MS = 130;
export const QUESTION_STAGGER_MS = 25;
export const QUESTION_RISE = "translateY(12px)";

/**
 * Where the sink point sits, as a fraction of the viewport's height. Low, and
 * still on screen: below the middle so the collapse reads as downward, above
 * the edge so it is a point the teacher can watch the card come back out of.
 */
export const SINK_VH = 0.82;

/** A rect, reduced to the two numbers either helper here needs. */
interface Span {
  left: number;
  width: number;
}

/**
 * The sink point in an element's own coordinates, for `transform-origin`.
 *
 * `top` is viewport-relative — a `getBoundingClientRect` top, not an offset —
 * which is what makes the result independent of how far either stage happens to
 * be scrolled.
 */
export function sinkOriginY(top: number, viewportHeight: number): number {
  return SINK_VH * viewportHeight - top;
}

/**
 * How far the dashboard travels right to sit centred in the wrapper once the
 * panel has gone. Measured rather than assumed: the grid's second column is a
 * fixed 260px but the first one compresses, so the shift is 141px at full width
 * and less below it.
 */
export function recentreShift(main: Span, wrapper: Span): number {
  return wrapper.left + wrapper.width / 2 - (main.left + main.width / 2);
}
