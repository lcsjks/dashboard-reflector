import { createContext, useContext } from "react";
import type { ReactNode } from "react";

/**
 * The spotlight is how a stage says "the teacher should be looking here" without
 * the dashboard learning anything about the experiment.
 *
 * A component calls `useAnchor("panel:hints")` and gets back a `data-anchor`
 * attribute and a class name. It is never told which stage is running, which
 * comparison is on screen, or why it is lit — only whether its own id is in the
 * current set. The mapping from step to ids lives in `stages/steps.ts`.
 *
 * The `data-anchor` attribute is a stable identity hook, not experiment
 * knowledge: `StepCard` queries it to position itself against the element.
 */
const SpotlightContext = createContext<ReadonlySet<string>>(new Set());

interface SpotlightProviderProps {
  ids: ReadonlySet<string>;
  children: ReactNode;
}

export function SpotlightProvider({ ids, children }: SpotlightProviderProps) {
  return (
    <SpotlightContext.Provider value={ids}>{children}</SpotlightContext.Provider>
  );
}

/** The ids lit right now. Components that light a whole column read this directly. */
export function useSpotlight(): ReadonlySet<string> {
  return useContext(SpotlightContext);
}

export interface AnchorProps {
  "data-anchor": string;
  className: string;
}

/**
 * `className` is empty while nothing is spotlit, so an un-spotlit dashboard
 * renders exactly as it did before. Callers merge it into their own classes.
 */
export function useAnchor(id: string): AnchorProps {
  const lit = useContext(SpotlightContext);
  const className =
    lit.size === 0
      ? "vd-anchor"
      : lit.has(id)
        ? "vd-anchor vd-anchor--lit"
        : "vd-anchor vd-anchor--dim";
  return { "data-anchor": id, className };
}
