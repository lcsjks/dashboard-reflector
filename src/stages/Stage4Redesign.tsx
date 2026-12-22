import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Session, Student, Thresholds } from "../types";
import type { DashboardView, DisplayFlag, DisplaySettings } from "../dashboard";
import { Dashboard, DisplaySettingsProvider, VENDOR_DISPLAY_SETTINGS } from "../dashboard";
import { copy } from "../scenario";
import {
  COLLAPSED,
  EASE_CLOSE,
  EASE_OPEN,
  FOLD_MS,
  HANDOFF_MS,
  RISE_MS,
  SINK_FADE_MS,
  SINK_MS,
  UNFOLD_MS,
  recentreShift,
  sinkOriginY,
} from "./collapse";
import { EASE, prefersReducedMotion } from "./motion";
import { IntroCard } from "./IntroCard";
import { RedesignPanel } from "./RedesignPanel";
import { RunFooter } from "./RunFooter";
import "./stage.css";
import "./intro-card.css";
import "./redesign.css";

/**
 * The wrapper width at which the panel stops being a column and becomes a
 * drawer. Of wrapper and not of window: `.stage` spends 20px a side, so this is
 * about a 1040px screen. Below it the dashboard's own box would be under 720px,
 * where the product is already at its narrowest tier and the panel is taking a
 * fifth of what is left.
 *
 * Nothing else in the run reads it, so it is not a `collapse.ts` constant: that
 * module is the two halves of one gesture shared across two stages, and this is
 * stage 4's own layout.
 */
const DRAWER_MIN = 1000;

interface Stage4RedesignProps {
  students: Student[];
  thresholds: Thresholds;
  session: Session;
  onContinue: () => void;
  onBack?: (() => void) | undefined;
}

/**
 * The teacher's turn at the controls.
 *
 * Three stages have argued that the dashboard is an argument. This one hands
 * over the switches: seven measures that can stop being collected, and seven
 * devices that turn a measure into a verdict. Every change lands immediately on
 * the dashboard beside it, because the comparison only works if the control and
 * its effect are on screen together.
 *
 * The settings are local state, like the threshold slider in stage 2 and for the
 * same reason: nothing downstream reads them. The reflection that follows does
 * not summarise, score or count what was switched off — the run has never told
 * the teacher they were right, and it is not going to start here.
 *
 * subStep 0 is the intro card over nothing at all — stage 3 closed by shrinking
 * the dashboard into a frame, and the hand-over reads as one only if that
 * argument is cleared away before the teacher is asked to make their own. The
 * product comes back on subStep 1, and the switches arrive after it.
 *
 * That returning product is also the first in the run to carry the completion
 * reminder button. It is an action rather than a measure or a way of drawing
 * one, so the dashboard offers it on the one screen where declining it is a
 * decision the teacher can make — which is why this stage starts from
 * `VENDOR_DISPLAY_SETTINGS` and not the context default.
 *
 * subStep 1 is the controls. The state sits above the branch, not inside it, so
 * the hook order is the same on both and the card cannot reset what the teacher
 * has switched.
 *
 * Below the width where both fit side by side the panel becomes a drawer over the
 * product's right edge. It is not stacked above the dashboard, which is what this
 * used to do: the dashboard is two to three screen-heights tall, so the moment the
 * teacher reads into the table the controls have scrolled off the top — and a
 * control whose effect you cannot see is the one thing this stage cannot afford.
 * Which mode is live is measured off the wrapper rather than asked of the window;
 * see `measureWrapper`.
 *
 * Either way the panel can be put away, and Finish is inside whichever thing the
 * teacher is looking at: at the foot of the panel while it is open, and in the
 * corner card that comes up once it is shut. Both buttons call `finish`. The
 * drawer used to be the one case where the two overlapped — it is fixed above the
 * old full-width Continue bar, so opening the switches buried the way out.
 *
 * Leaving is a movement rather than a cut: the panel slides back under the
 * dashboard, the dashboard re-centres and shrinks to a point, and the screen
 * holds on empty ground until stage 5 opens the reflection out of that same
 * point. This half of it is played here and the other half in `Stage5Reflection`;
 * `collapse.ts` is what makes the two one thing.
 */
export function Stage4Redesign({
  students,
  thresholds,
  session,
  onContinue,
  onBack,
}: Stage4RedesignProps) {
  const [settings, setSettings] = useState<DisplaySettings>(VENDOR_DISPLAY_SETTINGS);
  const [collapsing, setCollapsing] = useState(false);
  const [drawer, setDrawer] = useState(false);
  /**
   * `null` until the teacher has an opinion, which is what lets one piece of state
   * serve two layouts with opposite resting positions: a column stands open beside
   * the product, a drawer waits shut over it. Once either is pressed the answer is
   * the teacher's at every width, and dragging the window does not overrule it.
   */
  const [panelOpen, setPanelOpen] = useState<boolean | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const handoff = useRef<number>();
  const autoOpen = useRef<number>();
  const observer = useRef<ResizeObserver>();
  const measured = useRef(0);
  const drawerMode = useRef(false);

  const open = panelOpen ?? !drawer;

  const change = (key: DisplayFlag, value: boolean) =>
    setSettings((prev) => ({ ...prev, [key]: value }));

  // The view is not a switch, so it has its own path in rather than riding the
  // boolean one. Changing it leaves every flag where the teacher left it.
  const changeView = (view: DashboardView) => setSettings((prev) => ({ ...prev, view }));

  const reset = () => setSettings(VENDOR_DISPLAY_SETTINGS);

  useEffect(() => () => window.clearTimeout(handoff.current), []);

  /**
   * Going back mid-fold: when the subStep changes, clear any pending handoff
   * and reset `collapsing`, so browser Back during the fold lands on the intro
   * and stays there rather than being pushed forward again by a timer that
   * should have been cancelled.
   */
  useEffect(() => {
    window.clearTimeout(handoff.current);
    setCollapsing(false);
  }, [session.subStep]);

  /**
   * Which of the two layouts the stage is in, measured rather than asked.
   *
   * `DRAWER_MIN` is a width of *wrapper*, not of window — the space the stage
   * actually has to lay the two things out in, which is what the question is
   * about. `.stage` spends 20px a side, so it trips at roughly a 1040px window.
   *
   * A callback ref and not an effect: this has to run during commit, before the
   * first paint, because the arrival below asks which mode it is in on the frame
   * it starts. It reads once immediately and then watches, so the answer is
   * right on the first frame and stays right through a resize.
   *
   * Observing the element the panel leaves is not a feedback loop: the wrapper
   * is block-level and fills the stage, so its width does not change when the
   * panel stops taking a column of it.
   *
   * `false` is the fallback for a browser with no `ResizeObserver`, which gets
   * the sticky column — this build is opened as a file from disk on whatever is
   * installed, and the wrong layout is recoverable where a blank screen is not.
   */
  const measureWrapper = useCallback((node: HTMLDivElement | null) => {
    wrapperRef.current = node;
    observer.current?.disconnect();
    observer.current = undefined;
    if (!node) return;

    // Only the crossing matters, so a drag re-renders when the tier changes
    // rather than on every frame of it. The 2px slack is against the sub-pixel
    // jitter a scrollbar appearing and disappearing produces.
    const read = (width: number) => {
      if (Math.abs(width - measured.current) <= 2) return;
      measured.current = width;
      drawerMode.current = width < DRAWER_MIN;
      setDrawer(drawerMode.current);
    };

    read(node.clientWidth);
    if (typeof ResizeObserver === "undefined") return;

    const watch = new ResizeObserver(() => read(node.clientWidth));
    watch.observe(node);
    observer.current = watch;
  }, []);

  /**
   * The drawer opens itself once the product has landed.
   *
   * The same ordering the wide layout plays, and for the same reason: the
   * dashboard is handed back first and the switches arrive beside it after, so
   * the panel reads as an answer to a product that is already there. With the
   * drawer shut the teacher would get a rise and then a button, which is not
   * that. It slides in from the right on the beat the wide panel slides out from
   * under — same choreography, the direction a drawer has.
   *
   * On *entering* the sub-step only, and `drawerMode` is read through a ref so a
   * later resize cannot re-fire it: a drawer that reopens itself when the window
   * moves is a drawer the teacher cannot close. Under reduced motion there is no
   * rise to wait out, so there is nothing to delay.
   */
  useEffect(() => {
    if (session.subStep !== 1 || !drawerMode.current) return;

    if (prefersReducedMotion()) {
      setPanelOpen(true);
      return;
    }

    autoOpen.current = window.setTimeout(() => setPanelOpen(true), RISE_MS);
    return () => window.clearTimeout(autoOpen.current);
  }, [session.subStep]);

  /**
   * The second way out, after the panel's own Close settings. At every width, not
   * only in the drawer: the column is closable now too, and a key that works on
   * one layout and silently does nothing on the other is worse than either.
   */
  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPanelOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  /**
   * The arrival, which is `finish` played backwards.
   *
   * The dashboard rises centred — on the axis it will leave from, not the one
   * it will sit on — and then slides left onto its column while the panel
   * slides right out from under it. The panel's half is CSS, because a fixed
   * distance on a fixed curve needs nothing measured; the dashboard's half is
   * here, because the distance is the width of the column the panel is about to
   * occupy and that is a measurement.
   *
   * It is one animation rather than a rise plus a slide for the reason the exit
   * is one: a second animation on `transform` replaces the first rather than
   * continuing it. The middle keyframe is the rise landing, still centred.
   *
   * A layout effect and not an effect: this runs before the browser paints, so
   * the first frame the teacher sees is the one the animation starts on rather
   * than the dashboard standing at its final place for a frame first.
   * `fill: "backwards"` is what covers the same gap for the delay-free case, and
   * leaves nothing behind at the end — `finish` measures this element later, and
   * a lingering `forwards` fill would be a transform in that measurement.
   */
  useLayoutEffect(() => {
    const main = mainRef.current;
    const wrapper = wrapperRef.current;
    if (!main || !wrapper || prefersReducedMotion()) return;

    const shift = recentreShift(
      main.getBoundingClientRect(),
      wrapper.getBoundingClientRect(),
    );

    const total = RISE_MS + UNFOLD_MS;
    const entry = main.animate(
      [
        {
          offset: 0,
          opacity: 0,
          transform: `translateX(${shift}px) translateY(14px) scale(0.985)`,
          easing: EASE,
        },
        {
          offset: RISE_MS / total,
          opacity: 1,
          transform: `translateX(${shift}px)`,
          easing: EASE_OPEN,
        },
        { offset: 1, opacity: 1, transform: "none" },
      ],
      { duration: total, fill: "backwards" },
    );

    return () => entry.cancel();
  }, [session.subStep]);

  /**
   * Continue, and the dashboard puts itself away.
   *
   * The panel's slide and the fade of the Continue bar are CSS, hung off the
   * collapsing class: neither needs to know anything about the layout. The
   * dashboard's own move does — how far right it has to travel to sit centred
   * once the panel has gone, and where on the screen the sink point falls — so
   * it is measured here and played through the Web Animations API, the same way
   * `ContainedShell` plays its shrink.
   *
   * The fold and the shrink are one animation rather than two because they are
   * one transform: a second animation on the same property would replace the
   * first rather than continue it. So they are two halves of a single timeline,
   * and the middle keyframe is the moment the dashboard has arrived on the axis
   * and has not yet begun to go.
   *
   * `onContinue` is a timer and not an animation callback: what stage 5 waits
   * for is the beat of empty ground after the collapse, which no animation on
   * this screen is still running through.
   */
  const finish = () => {
    if (collapsing) return;

    const main = mainRef.current;
    const wrapper = wrapperRef.current;
    if (!main || !wrapper || prefersReducedMotion()) {
      onContinue();
      return;
    }

    setCollapsing(true);

    const rect = main.getBoundingClientRect();
    const shift = recentreShift(rect, wrapper.getBoundingClientRect());
    main.style.transformOrigin = `50% ${sinkOriginY(rect.top, window.innerHeight)}px`;

    const total = FOLD_MS + SINK_MS;
    main.animate(
      [
        { offset: 0, transform: "none", easing: EASE_CLOSE },
        { offset: FOLD_MS / total, transform: `translateX(${shift}px)`, easing: EASE_CLOSE },
        { offset: 1, transform: `translateX(${shift}px) ${COLLAPSED}` },
      ],
      { duration: total, fill: "forwards" },
    );
    main.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: SINK_FADE_MS,
      delay: FOLD_MS + SINK_FADE_MS,
      easing: EASE_CLOSE,
      fill: "forwards",
    });

    handoff.current = window.setTimeout(onContinue, HANDOFF_MS);
  };

  /* Every mode the stage can be in is a class on this one element. The wrapper,
     the panel and the fixed Continue bar are all descendants of it, so no rule
     below has to be threaded through a prop to reach what it styles. */
  const stageClass = [
    "stage",
    collapsing ? "stage--collapsing" : "",
    drawer ? "stage--drawer" : "",
    open ? "" : "stage--panel-closed",
  ]
    .filter(Boolean)
    .join(" ");

  if (session.subStep === 0) {
    return (
      <main className="stage">
        <IntroCard
          backdrop="none"
          arrive
          kicker={copy.stage4.kicker}
          title={copy.stage4.title}
          invitation={copy.stage4.invitation}
          continueLabel={copy.stage4.continueLabel}
          onContinue={onContinue}
          onBack={onBack}
        />
      </main>
    );
  }

  return (
    <main className={stageClass}>
      <div className="redesign" ref={measureWrapper}>
        <div className="redesign__main" ref={mainRef}>
          <DisplaySettingsProvider settings={settings}>
            <Dashboard students={students} thresholds={thresholds} />
          </DisplaySettingsProvider>
          <RunFooter />
        </div>

        <RedesignPanel
          settings={settings}
          onChange={change}
          onViewChange={changeView}
          onReset={reset}
          onClose={() => setPanelOpen(false)}
          onFinish={finish}
        />
      </div>

      {/* Always rendered and CSS-hidden while the panel is open, so neither
          crossing the breakpoint nor putting the switches away restructures the
          card under a teacher dragging the window. It only ever opens: it is on
          screen only while the panel is shut, so a toggle would have one state. */}
      <div className="stage__continue-bar">
        <button
          type="button"
          className="stage__panel-toggle"
          aria-expanded={open}
          onClick={() => setPanelOpen(true)}
        >
          {copy.stage4.settingsToggleLabel}
        </button>
        <button className="stage__continue" onClick={finish}>
          {copy.stage4.finishLabel}
        </button>
      </div>
    </main>
  );
}
