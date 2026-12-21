import { useState } from "react";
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
import "./intro-card.css";
import "./recommendation.css";

interface RecommendationCardProps {
  students: Student[];
  thresholds: Thresholds;
  onDecide: (decision: Decision, notifyParents: boolean) => void;
  onBack?: (() => void) | undefined;
}

/**
 * The platform proposing an action, over the whole dashboard rather than beside
 * one part of it.
 *
 * Three stages have shown the dashboard describing the class. This is the first
 * screen on which it selects a set of students by a cut-point it does not
 * justify, names the pedagogical response, and asks the teacher to sign it off.
 *
 * It reuses `.intro-scene` and `.intro-card` — the blurred backdrop and the
 * translucent centred card are already exactly what this panel needs — but not the
 * `IntroCard` component, which is a kicker, prose and one Continue. What is new
 * here is the action panel inside the card and the two decisions under it.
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

  const text = copy.stage3.recommendation;
  const targets = completionReminderTargets(students);

  return (
    <>
      <Dashboard students={students} thresholds={thresholds} />

      <div className="intro-scene">
        <div className="intro-card rec-card">
          {onBack ? (
            <div className="intro-card__kicker-row">
              <BackButton onBack={onBack} />
              <p className="intro-card__kicker">{text.kicker}</p>
            </div>
          ) : (
            <p className="intro-card__kicker">{text.kicker}</p>
          )}
          <p className="intro-card__invitation">{text.lead}</p>

          <div className="rec-action">
            <p className="rec-action__title">
              {text.actionTitle}
              <i className="rec-action__dot" aria-hidden="true" />
            </p>
            <p className="rec-action__text">{text.actionText}</p>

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
                go; this is the tool's own chrome, and the card is meant to grow
                when the teacher asks who was selected. */}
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
          </div>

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
      </div>
    </>
  );
}
