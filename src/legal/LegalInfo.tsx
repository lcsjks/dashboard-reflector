import { useEffect, useRef } from "react";
import { copy } from "../scenario";
import { LegalText } from "./legal-text";
import "./legal.css";

/**
 * The Impressum and privacy policy: a quiet button at the bottom centre and a
 * native modal `<dialog>` it opens.
 *
 * The button shows only on stage 5, beside the About link, which opens a new tab so
 * the reflection stays open; `legal.css` decides that from the DOM, not from
 * `Session`. The welcome screen's footer and the run's `RunFooter` have their own,
 * and call `openLegalInfo`.
 * `public/about.html` links to `#impressum`, which opens the dialog on arrival.
 *
 * Mounted in `main.tsx` beside the run, like `NarrowScreenNotice`, and for the
 * same reason — it is not a stage and `Session` never hears of it. Open/closed
 * lives in the DOM's own `open` attribute, so there is no React state to leak.
 *
 * `showModal()` puts the dialog in the top layer, above the intro wash, the
 * step cards, stage 4's drawer and the narrow-screen notice, with no z-index,
 * and makes everything behind it inert. Below 760px the floating button is
 * under the notice's wash, so the notice carries its own button that calls
 * `openLegalInfo`.
 */

export const LEGAL_BUTTON_LABEL = "Impressum & Privacy";

const OPEN_EVENT = "legal-info:open";

/** The address the About page uses to land on the open dialog. */
const IMPRESSUM_HASH = "#impressum";

/** Open the dialog from anywhere, returning focus to `opener` on close. */
export function openLegalInfo(opener: HTMLElement): void {
  window.dispatchEvent(new CustomEvent<HTMLElement>(OPEN_EVENT, { detail: opener }));
}

/*
 * Events that must not reach the run's `window` listeners while the dialog is
 * up: stage 4 closes its panel on any Escape, and stage 1's rubber band
 * stretches its header card on wheel and touch. Propagation only — Escape
 * still closes the dialog, and the dialog body still scrolls.
 */
const CONTAINED_EVENTS = ["keydown", "wheel", "touchstart", "touchmove"] as const;

function contain(event: Event): void {
  if (event instanceof KeyboardEvent && event.key !== "Escape") return;
  event.stopPropagation();
}

export function LegalInfo() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const restoreRef = useRef<(() => void) | null>(null);

  const open = (opener: HTMLElement): void => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    openerRef.current = opener;

    // Lock the page without changing its layout width: stage 4 picks its
    // layout from a measured width, and `StepCard` and `ContainedShell` both
    // re-measure on resize. The previous inline values are restored rather
    // than cleared, because below 760px `narrow-screen.css` already holds the
    // body at `overflow: hidden`.
    const body = document.body;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    const previous = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
    const padding = parseFloat(getComputedStyle(body).paddingRight) || 0;
    body.style.overflow = "hidden";
    if (scrollbar > 0) body.style.paddingRight = `${padding + scrollbar}px`;
    restoreRef.current = () => {
      body.style.overflow = previous.overflow;
      body.style.paddingRight = previous.paddingRight;
    };

    dialog.showModal();
    titleRef.current?.focus();
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const onOpen = (event: Event): void => {
      open((event as CustomEvent<HTMLElement>).detail);
    };

    // Fires for Close, Escape and the backdrop alike.
    const onClose = (): void => {
      restoreRef.current?.();
      restoreRef.current = null;
      openerRef.current?.focus();
      openerRef.current = null;
    };

    window.addEventListener(OPEN_EVENT, onOpen);
    dialog.addEventListener("close", onClose);
    for (const type of CONTAINED_EVENTS) dialog.addEventListener(type, contain);

    if (window.location.hash === IMPRESSUM_HASH) {
      // Dropped from the address so a reload does not reopen it. The entry's
      // state is `App`'s and is handed back unchanged.
      const { pathname, search } = window.location;
      history.replaceState(history.state, "", pathname + search);
      open(document.body);
    }

    return () => {
      window.removeEventListener(OPEN_EVENT, onOpen);
      dialog.removeEventListener("close", onClose);
      for (const type of CONTAINED_EVENTS) dialog.removeEventListener(type, contain);
    };
  }, []);

  return (
    <>
      <div className="legal-trigger">
        <a href={copy.about.href} target="_blank" rel="noopener noreferrer">
          {copy.about.linkLabel}
        </a>
        <button type="button" onClick={(event) => open(event.currentTarget)}>
          {LEGAL_BUTTON_LABEL}
        </button>
      </div>

      <dialog
        ref={dialogRef}
        className="legal"
        aria-labelledby="legal-title"
        // Only a click on the backdrop lands on the dialog itself; anything
        // inside the panel has a descendant as its target.
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <header className="legal__header">
          <h2 id="legal-title" className="legal__title" ref={titleRef} tabIndex={-1}>
            Impressum &amp; Privacy Policy
          </h2>
          <button
            type="button"
            className="legal__close"
            onClick={() => dialogRef.current?.close()}
          >
            Close
          </button>
        </header>
        <div className="legal__body">
          <LegalText />
        </div>
      </dialog>
    </>
  );
}
