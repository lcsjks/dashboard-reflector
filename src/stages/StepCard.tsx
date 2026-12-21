import { useCallback, useLayoutEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { Dashboard } from "../dashboard";
import type { Student, Thresholds } from "../types";
import type { StepScene } from "./steps";
import { EASE, ENTER_MS, prefersReducedMotion } from "./motion";
import { BackButton } from "./BackButton";
import "./step-card.css";

/** Card width, and the gutter it keeps from its anchor. Mirrored in step-card.css. */
const CARD_WIDTH = 360;
const GUTTER = 18;

/** Below this wrapper width there is no room beside anything; cards stack instead. */
const STACK_BELOW = 860;

/**
 * Above this much *on-screen* travel a glide stops reading as a move and starts
 * reading as a streak across a page that is itself scrolling. Beyond it the card
 * fades in at its new place instead — which is the arrival the centred and
 * sticky cards get anyway, so a long hop simply borrows it.
 */
const GLIDE_LIMIT = 520;

const clamp = (value: number, lo: number, hi: number) => Math.max(lo, Math.min(value, hi));

/** Long enough to be followed, short enough not to be waited out. */
const glideMs = (travel: number) => clamp(180 + travel * 0.5, 220, 460);

/**
 * Centre `target` in the viewport, and report where that left the page.
 *
 * Computed rather than handed to `scrollIntoView`, for two reasons. First,
 * `scrollIntoView` reads the element's *rendered* box, so it is fooled by a
 * transform — and on an `over` step the scroll target is the card, which is the
 * one element the glide below transforms. That is what used to leave the teacher
 * centred on where the card had been rather than where it was going. Second, the
 * returned scroll position is what lets the caller work out how far the card will
 * travel on screen, which is the whole difference between a glide and a fade.
 */
function centreOnScreen(target: Element, smooth: boolean): number {
  const r = target.getBoundingClientRect();
  const docTop = r.top + window.scrollY;
  const furthest = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const top = clamp(docTop + r.height / 2 - window.innerHeight / 2, 0, furthest);
  window.scrollTo({ top, behavior: smooth ? "smooth" : "auto" });
  return top;
}

/**
 * The top and bottom of everything the step lit, in wrapper coordinates.
 *
 * A step lights more than it anchors — pair 1 anchors Duarte's row and lights
 * Lindqvist's two rows below it — so a card that cleared only the anchor would
 * still bury most of the exhibit. Ids matching no element are skipped, so any
 * id the current stage does not render degrades to the anchor's own rect.
 */
function litRegion(wrapper: Element, w: DOMRect, anchor: DOMRect, ids: readonly string[]) {
  let top = anchor.top;
  let bottom = anchor.bottom;
  for (const id of ids) {
    const el = wrapper.querySelector(`[data-anchor~="${id}"]`);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    top = Math.min(top, r.top);
    bottom = Math.max(bottom, r.bottom);
  }
  return { top: top - w.top, bottom: bottom - w.top };
}

type Side = "left" | "right" | "over" | "stacked" | "sticky";

interface Placement {
  top: number;
  left: number;
  side: Side;
  /** Caret offset from the card's top edge, so it points at the anchor's middle. */
  caret: number;
}

/** Where the teacher has dragged the card, relative to its measured placement. */
interface Offset {
  x: number;
  y: number;
}

const AT_ANCHOR: Offset = { x: 0, y: 0 };

interface StepCardProps extends StepScene {
  students: Student[];
  thresholds: Thresholds;
  /** Re-measure and re-scroll whenever this changes — one value per step. */
  stepKey: string;
  /** Nullable so `progressLabel` can be passed straight through. */
  progress?: string | null;
  children: ReactNode;
  onContinue: () => void;
  continueLabel: string;
  continueDisabled?: boolean;
  /** When given, the B3e back button renders in the header strip. */
  onBack?: (() => void) | undefined;
}

/**
 * The dashboard with one floating card beside the thing the current step is
 * about.
 *
 * Every stage from 2 onwards renders through here, and the card always carries
 * its own Continue button. That is the point of the component: before it, each
 * stage stacked its chrome below a dashboard two or three screens tall, so the
 * control that advanced the session was permanently below the fold.
 *
 * The card is absolutely positioned inside the wrapper rather than fixed to the
 * viewport, so it scrolls with its subject and needs no scroll listener. It is
 * measured after layout and re-measured whenever the wrapper reflows.
 *
 * `measure` decides *where*; the arrival effect decides *how it gets there*, and
 * the two are kept apart deliberately. Placement is written straight to
 * `top`/`left` with no transition on it at all, so the layout position is always
 * the true one and every animation is a transform laid over it and thrown away.
 * That is what lets the arrival scroll measure the card honestly, and what keeps
 * a re-measure mid-step from ever reading as motion.
 *
 * It is also draggable by its header strip, because an opaque 360px card covers
 * whatever it lands on — and on a table-row anchor there is no side with room,
 * so it goes over the dashboard. It steps clear of the rows the step lit, but
 * the rest of the class is still underneath it and only the teacher knows which
 * part of it they want to read. `measure` knows nothing about the drag: it keeps
 * writing the anchored placement and the offset is added on render. So the
 * offset survives every re-measure, including the threshold step's, which
 * changes the card's own height on each drag of the slider.
 */
export function StepCard({
  students,
  thresholds,
  anchorId,
  spotlight,
  sticky = false,
  stepKey,
  progress,
  children,
  onContinue,
  continueLabel,
  continueDisabled = false,
  onBack,
}: StepCardProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [placement, setPlacement] = useState<Placement | null>(null);
  const [offset, setOffset] = useState<Offset>(AT_ANCHOR);
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<(Offset & { pointerX: number; pointerY: number }) | null>(null);
  // Where the card was last placed, and the step whose arrival has already been
  // scrolled to and animated. Together they are the whole memory the transition
  // needs: one to measure the move from, one to tell a move from a re-measure.
  const prevRef = useRef<{ top: number; left: number; fixed: boolean } | null>(null);
  const arrivedRef = useRef<string | null>(null);
  // A sticky card is centred on the window once and then left alone. Its height
  // changes while the teacher works — the band counts gain and lose their
  // "was 6" spans, and `.step-count` is a flex row that wraps at 360px — and a
  // card that re-centred on each of those would crawl out from under the pointer
  // mid-drag. Keyed on the window height, so a resize does recompute it.
  const stickyTopRef = useRef<{ windowHeight: number; top: number } | null>(null);

  // A scene is built inline in `script.ts`, so the array identity changes on
  // every render. `measure` is keyed on the contents instead, the way
  // `Dashboard` keys its spotlight set.
  const litKey = spotlight.join("|");

  const measure = useCallback(() => {
    const wrapper = wrapperRef.current;
    const card = cardRef.current;
    if (!wrapper || !card) return;

    // Held in the viewport rather than placed against anything: `position:
    // fixed`, so these are viewport coordinates. Horizontally it still lines up
    // with every other card in the run, because the wrapper's left edge does not
    // move on a vertical scroll — which is also why this needs no scroll
    // listener. Vertically it covers the learning-time column of whichever rows
    // the teacher has scrolled to, the same columns the `over` placement covers
    // and for the same reason.
    if (sticky) {
      const w = wrapper.getBoundingClientRect();
      const cached = stickyTopRef.current;
      const top =
        cached && cached.windowHeight === window.innerHeight
          ? cached.top
          : Math.max(GUTTER, (window.innerHeight - card.offsetHeight) / 2);
      stickyTopRef.current = { windowHeight: window.innerHeight, top };

      setPlacement({
        top,
        left: w.right - CARD_WIDTH - GUTTER,
        side: "sticky",
        caret: 0,
      });
      return;
    }

    if (anchorId === null) {
      setPlacement({
        top: Math.max(GUTTER, wrapper.clientHeight / 2 - card.offsetHeight / 2),
        left: Math.max(GUTTER, wrapper.clientWidth / 2 - card.offsetWidth / 2),
        side: "stacked",
        caret: 0,
      });
      return;
    }

    const anchor = wrapper.querySelector(`[data-anchor~="${anchorId}"]`);
    if (!anchor) {
      setPlacement(null);
      return;
    }

    const a = anchor.getBoundingClientRect();
    const w = wrapper.getBoundingClientRect();
    const height = card.offsetHeight;

    // Anchor position in wrapper coordinates.
    const aTop = a.top - w.top;
    const aLeft = a.left - w.left;
    const aRight = a.right - w.left;
    const aMiddle = aTop + a.height / 2;

    if (w.width < STACK_BELOW) {
      setPlacement({
        top: aTop + a.height + GUTTER,
        left: Math.max(GUTTER, Math.min(aLeft, w.width - CARD_WIDTH - GUTTER)),
        side: "stacked",
        caret: 0,
      });
      return;
    }

    // Prefer the right, then the left — of the panel the anchor lives in before
    // the anchor itself. A card beside a bar in the middle of a histogram lands
    // on the rest of that histogram, which is how stage 2's closing step came to
    // cover the very bars it was pointing at. The class table spans the wrapper,
    // so neither side fits beside it and row and column steps fall through to
    // the anchor's own rect, where they have always been placed.
    //
    // When nothing fits either way the card goes over the dashboard, pinned to
    // the right — the columns it then covers (learning time) are the ones the
    // step is least likely to be about, where clamping to the left would bury
    // the rank, the name and the score pill.
    const box = (anchor.closest(".vd-card") ?? anchor).getBoundingClientRect();
    const bLeft = box.left - w.left;
    const bRight = box.right - w.left;

    const fitsRightOf = (x: number) => x + GUTTER + CARD_WIDTH <= w.width - GUTTER;
    const fitsLeftOf = (x: number) => x - GUTTER - CARD_WIDTH >= GUTTER;

    let side: Side;
    let left: number;
    if (fitsRightOf(bRight)) {
      side = "right";
      left = bRight + GUTTER;
    } else if (fitsLeftOf(bLeft)) {
      side = "left";
      left = bLeft - GUTTER - CARD_WIDTH;
    } else if (fitsRightOf(aRight)) {
      side = "right";
      left = aRight + GUTTER;
    } else if (fitsLeftOf(aLeft)) {
      side = "left";
      left = aLeft - GUTTER - CARD_WIDTH;
    } else {
      side = "over";
      left = w.width - CARD_WIDTH - GUTTER;
    }

    // Centre on the anchor, then keep the whole card inside the wrapper.
    //
    // Except over the dashboard, where centred on the anchor means centred on
    // the very thing the ring is pointing at: the class table spans the wrapper,
    // so pair 1 and the threshold step used to land on the two rows they ask the
    // teacher to read. There the card steps clear of the whole lit region —
    // below it, or above it when there is no room below, or centred as before
    // when there is room for neither.
    let wanted = aMiddle - height / 2;
    if (side === "over") {
      const lit = litRegion(wrapper, w, a, litKey ? litKey.split("|") : []);
      if (lit.bottom + GUTTER + height <= wrapper.clientHeight - GUTTER) {
        wanted = lit.bottom + GUTTER;
      } else if (lit.top - GUTTER - height >= GUTTER) {
        wanted = lit.top - GUTTER - height;
      }
    }
    const top = Math.max(GUTTER, Math.min(wanted, wrapper.clientHeight - height - GUTTER));

    setPlacement({
      top,
      left: Math.max(GUTTER, left),
      side,
      caret: Math.max(16, Math.min(aMiddle - top, height - 16)),
    });
  }, [anchorId, litKey, sticky]);

  useLayoutEffect(() => {
    measure();
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    // The card's own height feeds `measure`, and the threshold step changes it
    // without touching the wrapper — the band counts gain and lose their "was 6"
    // spans as the slider moves. So the card is observed too. No feedback loop:
    // `measure` only writes top/left, and the width is fixed at CARD_WIDTH.
    const observer = new ResizeObserver(measure);
    observer.observe(wrapper);
    if (cardRef.current) observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, [measure, stepKey]);

  // Bring the subject into view when the step changes, and carry the card there
  // rather than cutting to it.
  //
  // Keyed on `placement` alone, and that is load-bearing. A new placement object
  // lands exactly once per step from the layout effect above; adding `stepKey`
  // to these deps would fire this a render *early*, while `placement` still
  // holds the previous step's answer — it would scroll and animate against the
  // wrong rect and then mark the step arrived, so the real placement would land
  // as a cut. `stepKey` is still read, because it is what tells an arrival from
  // a re-measure, and there are many of those: window resizes, and the threshold
  // slider changing the card's own height on every drag.
  //
  // A card placed over the dashboard sits clear of the lit region rather than on
  // it, which makes it the taller subject: centring the anchor alone can leave
  // the card below the fold. Centring the card instead brings both, since the
  // card is placed one gutter from the region by construction.
  useLayoutEffect(() => {
    if (!placement) return;

    const fixed = placement.side === "sticky";
    const prev = prevRef.current;
    const settle = () => {
      prevRef.current = { top: placement.top, left: placement.left, fixed };
    };

    if (arrivedRef.current === stepKey) return settle();
    arrivedRef.current = stepKey;

    const card = cardRef.current;
    const wrapper = wrapperRef.current;
    if (!card || !wrapper) return settle();

    const still = prefersReducedMotion();
    const from = window.scrollY;

    // Scroll first, while the card still carries no transform: what is measured
    // here is its true placement and not a frame of the animation set up below.
    const target =
      placement.side === "over"
        ? card
        : anchorId === null
          ? wrapper
          : wrapper.querySelector(`[data-anchor~="${anchorId}"]`);
    const to = target ? centreOnScreen(target, !still) : from;

    settle();
    if (still) return;

    // On-screen travel, not travel through the document. The page is moving too,
    // and a card that holds its place on the screen while the dashboard scrolls
    // under it has not gone anywhere — measured through the document it would be
    // sent on a long glide to describe standing still. Across a change of
    // positioning mode there is no comparable delta at all: the threshold step
    // goes from a card placed in the scene to one fixed to the window, so it
    // fades rather than pretending to travel.
    const comparable = prev !== null && prev.fixed === fixed;
    const dx = comparable ? prev.left - placement.left : 0;
    const dy = comparable ? prev.top - placement.top + (fixed ? 0 : to - from) : 0;
    const travel = Math.hypot(dx, dy);

    if (!comparable || travel > GLIDE_LIMIT) {
      card.animate(
        [
          { opacity: 0, transform: "translateY(10px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: ENTER_MS, easing: EASE },
      );
    } else if (travel > 0) {
      card.animate(
        [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }],
        { duration: glideMs(travel), easing: EASE },
      );
    }

    // The body fades in whether or not the card moved, and three of stage 2's
    // transitions are exactly the second case: a compare and its reveal share a
    // scene, and the hints panel carries three steps in a row. There the swap of
    // the card's whole argument was the only thing that happened, and it
    // happened in a single frame. A fade-in rather than a cross-fade — React has
    // already replaced the subtree by the time this runs, and holding the old
    // one would mean snapshotting the DOM for 200ms of overlap nobody would name.
    bodyRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: ENTER_MS,
      easing: EASE,
    });
  }, [placement]);

  // A drag is a nudge for the step the teacher is on, and nothing more. The next
  // step points at a different element, so an offset carried across would land
  // the card somewhere nobody chose — and would quietly make card position a
  // thing `steps.ts` no longer decides.
  useLayoutEffect(() => {
    setOffset(AT_ANCHOR);
    stickyTopRef.current = null;
  }, [stepKey]);

  // Move focus onto the card, because Continue otherwise swaps the entire body
  // out with no signal at all to someone not watching the screen.
  //
  // Gated on the card being placed: until the first measure lands the card is
  // still hidden, and `focus()` on a hidden element does nothing — which would
  // silently skip the first card of every stage. `preventScroll` keeps this
  // from fighting the scroll above.
  const placed = placement !== null;
  useLayoutEffect(() => {
    if (!placed) return;
    cardRef.current?.focus({ preventScroll: true });
  }, [placed, stepKey]);

  const startDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    // A card grabbed mid-arrival is a card the teacher has already decided
    // about, so the arrival is over. Finishing rather than cancelling leaves the
    // transform at none, which is where the drag offset expects to start.
    cardRef.current?.getAnimations().forEach((a) => a.finish());
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { pointerX: e.clientX, pointerY: e.clientY, ...offset };
    setDragging(true);
    // Otherwise the drag starts a text selection across the card and the
    // dashboard underneath it.
    e.preventDefault();
  };

  const onDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const start = dragRef.current;
    const card = cardRef.current;
    const wrapper = wrapperRef.current;
    if (!start || !card || !wrapper || !placement) return;

    // Clamped against the box the card is positioned against — the wrapper for
    // an absolute card, the window for a sticky one. Clamping a sticky card to
    // the wrapper would let it be dragged a screen and a half below the fold and
    // stranded there, since it no longer scrolls back into view.
    const width = placement.side === "sticky" ? window.innerWidth : wrapper.clientWidth;
    const height = placement.side === "sticky" ? window.innerHeight : wrapper.clientHeight;

    setOffset({
      x: clamp(
        start.x + (e.clientX - start.pointerX),
        -placement.left,
        width - card.offsetWidth - placement.left,
      ),
      y: clamp(
        start.y + (e.clientY - start.pointerY),
        -placement.top,
        height - card.offsetHeight - placement.top,
      ),
    });
  };

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    dragRef.current = null;
    setDragging(false);
  };

  const moved = offset.x !== 0 || offset.y !== 0;

  return (
    <div className="step-scene" ref={wrapperRef}>
      <Dashboard students={students} thresholds={thresholds} spotlight={spotlight} />

      <div
        ref={cardRef}
        // Focused on every step change, so it needs to be a focus target and to
        // carry a name. The name repeats the progress line rather than the
        // title, which each body owns and none of them expose an id for.
        tabIndex={-1}
        role="group"
        aria-label={progress ? `Step ${progress}` : "Step"}
        className={`step-card step-card--${placement?.side ?? "stacked"}${
          dragging ? " step-card--dragging" : ""
        }`}
        style={
          placement
            ? { top: placement.top + offset.y, left: placement.left + offset.x }
            : { top: GUTTER, left: GUTTER, visibility: "hidden" }
        }
      >
        {/* A caret on a card the teacher has moved points at nothing, so it goes
            with the move. The spotlight ring still marks the subject. */}
        {placement && !moved && (placement.side === "left" || placement.side === "right") && (
          <i
            className="step-card__caret"
            style={{ top: placement.caret }}
            aria-hidden="true"
          />
        )}

        {/* The drag surface, and the only one — a pointer down anywhere else in
            the card belongs to the compare buttons, the threshold slider or
            Continue. Always rendered: `progress` is null on stage 2's intro, and
            a handle that came and went would change the card's height between
            steps. Double-click puts the card back at its anchor. */}
        <div
          className="step-card__handle"
          onPointerDown={startDrag}
          onPointerMove={onDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onDoubleClick={() => setOffset(AT_ANCHOR)}
        >
          {onBack && (
            <span
              onPointerDown={(e) => e.stopPropagation()}
              onDoubleClick={(e) => e.stopPropagation()}
            >
              <BackButton onBack={onBack} />
            </span>
          )}
          {progress && <p className="step-card__progress">{progress}</p>}
          <span className="step-card__grip" aria-hidden="true" />
        </div>

        <div className="step-card__body" ref={bodyRef}>
          {children}
        </div>

        <button
          className="step-card__continue"
          onClick={onContinue}
          disabled={continueDisabled}
        >
          {continueLabel}
        </button>
      </div>
    </div>
  );
}
