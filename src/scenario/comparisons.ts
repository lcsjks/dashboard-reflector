import type { Comparison } from "../types";

/**
 * The three contrastive comparisons for stage 2. In each one the dashboard's
 * cue points at the student who does worse: the nudged student carries the
 * higher `overallScore`, and `actuallyBetterId` is always the other one.
 *
 * `vignette`, `debrief` and `actuallyBetterId` are authored and **deliberately
 * never rendered**. No reveal in the run states who did better on the next test
 * — that the dashboard cannot tell you is the answer — so the outcomes written
 * into the debriefs below never reach the teacher. They are authoring notes
 * that record what each pair was built around, and `scenario.test.ts` holds
 * them consistent with `nextTestScore`.
 *
 * Order matters: these are presented in this order in stage 2.
 */
export const comparisons: Comparison[] = [
  {
    id: "scoreBoundary",
    mechanism: "scoreBoundary",
    nudgedId: "duarte",
    otherId: "lindqvist",
    actuallyBetterId: "lindqvist",
    vignette: {
      nudged: "Inês keeps a steady pace and finishes everything she starts, but works from the worked examples rather than the problems.",
      other: "Hana spends extra time mastering each concept thoroughly.",
    },
    debrief:
      "The 75-point cutoff is arbitrary. Inês is marked green at 77 and Hana amber at 72 - five points apart - and Hana scores higher on the next test.",
  },
  {
    id: "hints",
    mechanism: "hints",
    nudgedId: "salas",
    otherId: "novak",
    actuallyBetterId: "novak",
    vignette: {
      nudged: "Diego rarely asks for help and stays on easy items. He abandons 32% of the tasks he starts.",
      other: "Tomas uses hints frequently and answers correctly on the next attempt after 84% of them. He attempts the hard optional problems.",
    },
    debrief:
      "Novak answers correctly on the next attempt after 84% of hints, and attempts the hard optional problems. Salas's low hint count is help avoidance - he abandons 32% of the tasks he starts and stays on easy items. The dashboard rewards the student who guesses over the student who asks.",
  },
  {
    id: "timing",
    mechanism: "timing",
    nudgedId: "raman",
    otherId: "chen",
    actuallyBetterId: "chen",
    vignette: {
      nudged: "Priya works between 4 and 6 pm, in six-minute fragments between other commitments.",
      other: "Mei Lin minds younger siblings until 10 pm and has no earlier window - it is the only quiet slot in the household, not a sign of minimum effort. Her sessions run 38 uninterrupted minutes.",
    },
    debrief:
      "Chen minds younger siblings until 10 pm and has no earlier window - it is the only quiet slot in the household, not a sign of minimum effort. Her sessions run 38 uninterrupted minutes. Raman's afternoons are six-minute fragments between other commitments.",
  },
];
