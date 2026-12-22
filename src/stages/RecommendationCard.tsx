import { useLayoutEffect, useState } from "react";
import {
  Dashboard,
  completionReminderTargets,
  completionReminderTrigger,
  firstNameWithInitial,
  studentTally,
} from "../dashboard";
import type { Student, Thresholds } from "../types";
import { copy } from "../scenario";
import type { Decision } from "./script";
import { BackButton } from "./BackButton";
import { RunFooter } from "./RunFooter";
import "./stage.css";
import "./recommendation.css";

interface RecommendationCardProps {
  students: Student[];
  thresholds: Thresholds;
  onDecide: (decision: Decision, notifyParents: boolean) => void;
  onBack?: (() => void) | undefined;
}

/** The same stroke as the product header's own icons. */
function BellIcon() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9Zm4 11.5a2.2 2.2 0 0 0 4 0" />
    </svg>
  );
}

/**
 * The platform proposing an action, in a dialog of its own over the whole
 * dashboard rather than beside one part of it.
 *
 * Three stages have shown the dashboard describing the class. This is the first
 * screen on which it selects a set of students by a cut-point it does not
 * justify, names the pedagogical response, and asks the teacher to sign it off.
 *
 * **Two voices, two surfaces.** The kicker and the lead are the tool's, so they
 * sit in the white instruction strip above the product, in the same card stage 1's
 * browse screen uses. The dialog is the platform's: it is drawn in the product's
 * purple, and the veil behind it darkens the dashboard and stops at the
 * dashboard's edge. The dashboard is dimmed rather than blurred, so what the
 * recommendation is based on stays readable behind it.
 *
 * **Nothing in the card is authored prose about the roster.** The count, the
 * names and the trigger sentence all come from `dashboard/derive.ts`, so a
 * rescore moves the list and the sentence together or not at all.
 *
 * The parents switch is the second exhibit. The platform has selected a set of
 * students by a cut-point it does not justify; the switch widens the audience for
 * that selection from the student to the household, and it is one click that
 * costs the teacher nothing. The preview under it and the growing label on Accept
 * are there so the escalation is visible while it is being made rather than
 * afterwards. It is off by default and nothing suggests turning it on.
 *
 * Accept and Reject both advance immediately, so the card keeps no pressed
 * state. The pulse on Accept is the exhibit, not decoration: the platform is not
 * neutral about which of the two buttons the teacher presses.
 */
export function RecommendationCard({
  students,
  thresholds,
  onDecide,
  onBack,
}: RecommendationCardProps) {
  const [listOpen, setListOpen] = useState(false);
  const [notifyParents, setNotifyParents] = useState(false);

  // Stage 2 ends scrolled down to the access-time panel. The dialog is in the
  // page's flow, so without this it would open out of sight. The second call is for
  // browser Back from the debrief: the browser restores the old scroll position
  // after this effect has run.
  useLayoutEffect(() => {
    const toTop = () => window.scrollTo({ top: 0, behavior: "auto" });
    toTop();
    const frame = requestAnimationFrame(toTop);
    return () => cancelAnimationFrame(frame);
  }, []);

  const text = copy.stage3.recommendation;
  const targets = completionReminderTargets(students);

  return (
    <>
      <div className="rec-strip">
        <div className="stage__header-card">
          <div className="stage__intro">
            <div className="rec-strip__kicker-row">
              {onBack && <BackButton onBack={onBack} />}
              <p className="stage__kicker">{text.kicker}</p>
            </div>
            <p className="stage__lede">{text.lead}</p>
          </div>
        </div>
      </div>

      <div className="rec-product">
        <Dashboard students={students} thresholds={thresholds} />

        <div className="rec-veil">
          <section className="rec-dialog" aria-labelledby="rec-dialog-title">
            <header className="rec-dialog__header">
              <BellIcon />
              <h2 className="rec-dialog__title" id="rec-dialog-title">
                {text.actionTitle}
              </h2>
              <i className="rec-dialog__dot" aria-hidden="true" />
            </header>

            <div className="rec-dialog__body">
              <p className="rec-dialog__text">{text.actionText}</p>

              {/* The reason comes before the selection it justifies. */}
              <div className="rec-row rec-row--reason">
                <span className="rec-row__label">{text.triggerLabel}</span>
                <span className="rec-row__reason">{completionReminderTrigger()}</span>
              </div>

              <div className="rec-row">
                <span className="rec-row__label">{text.forLabel}</span>
                {/* The pill sits inside the value, on its baseline, so the count and
                    the way to check it read as one statement. */}
                <span className="rec-row__value">
                  {studentTally(targets.length)}
                  <button
                    type="button"
                    className="rec-toggle"
                    aria-expanded={listOpen}
                    onClick={() => setListOpen((open) => !open)}
                  >
                    {listOpen ? text.hideListLabel : text.showListLabel}
                    <i className="rec-toggle__caret" aria-hidden="true">
                      ▾
                    </i>
                  </button>
                </span>
              </div>

              {/* A plain conditional render, unlike the dashboard's `blankUnless`.
                  That rule keeps the product's geometry fixed while its contents
                  go; this dialog is not one of the product's panels, and it is meant
                  to grow when the teacher asks who was selected. */}
              {listOpen && (
                <ul className="rec-list">
                  {targets.map((student) => (
                    <li key={student.id} className="rec-list__item">
                      <span className="rec-list__name">{firstNameWithInitial(student)}</span>
                      <span className="rec-list__bar">
                        <span
                          className="rec-list__fill"
                          style={{ width: `${student.courseCompletionPct}%` }}
                        />
                      </span>
                      <span className="rec-list__pct">{student.courseCompletionPct}%</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="rec-row">
                <span className="rec-row__label">{text.addLabel}</span>
                <span className="rec-row__add">{text.parentsLabel}</span>
                {/* A native checkbox redrawn in CSS, the same way stage 4's switches
                    are and for the same reason: it stays tabbable and the focus ring
                    stays the browser's own. */}
                <label className="rec-switch">
                  <input
                    type="checkbox"
                    className="rec-switch__input"
                    aria-label={text.parentsLabel}
                    checked={notifyParents}
                    onChange={(event) => setNotifyParents(event.target.checked)}
                  />
                  <span className="rec-switch__track">
                    <i className="rec-switch__knob" />
                  </span>
                </label>
              </div>

              {notifyParents && (
                <div className="rec-preview">
                  <p className="rec-preview__kicker">{text.parentsPreviewKicker}</p>
                  <p className="rec-preview__text">{text.parentsPreviewText}</p>
                </div>
              )}

              <div className="rec-decisions">
                <button
                  type="button"
                  className="rec-decision rec-decision--reject"
                  onClick={() => onDecide("rejected", notifyParents)}
                >
                  {text.rejectLabel}
                </button>
                <button
                  type="button"
                  className="rec-decision rec-decision--accept"
                  onClick={() => onDecide("accepted", notifyParents)}
                >
                  {notifyParents ? text.acceptWithParentsLabel : text.acceptLabel}
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
      <RunFooter />
    </>
  );
}
