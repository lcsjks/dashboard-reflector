/**
 * The dashboard's public surface is the whole product, rendered. Everything
 * else here — the panels, the rows, the spotlight hooks — is internal to the
 * module and imported by relative path within it, which is what keeps a stage
 * from reaching past `Dashboard` and wiring itself to a panel.
 *
 * The settings provider is the one addition. It is the same shape of contract as
 * the spotlight: a stage says what the product is willing to show, and no
 * component learns which stage is asking. Stage 4 is the only caller; every
 * other stage renders without it and gets the defaults.
 */
export { Dashboard } from "./Dashboard";
export {
  DisplaySettingsProvider,
  DEFAULT_DISPLAY_SETTINGS,
  VENDOR_DISPLAY_SETTINGS,
  type DashboardView,
  type DisplayFlag,
  type DisplaySettings,
} from "./settings";

/**
 * The recommendation the platform makes in stage 3, and the one sentence that
 * quotes its cut-point. A stage renders that card, so it needs these three names.
 *
 * This does not reopen the rule above. What the rule keeps out is a stage wiring
 * itself to a *panel component* and reaching past `Dashboard`; these are pure
 * derivations over the roster, and the alternative — a second copy of the 60%
 * cut-point living in `stages/` — is precisely the drift `derive.ts` exists to
 * prevent.
 */
export {
  COMPLETION_REMINDER_MAX_PCT,
  completionReminderTargets,
  completionReminderTrigger,
  firstNameWithInitial,
  studentTally,
} from "./derive";
