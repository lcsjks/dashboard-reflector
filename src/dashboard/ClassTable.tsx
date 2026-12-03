import type { Student, Thresholds } from "../types";
import { copy } from "../scenario";
import { StudentRow } from "./StudentRow";
import { useSpotlight } from "./anchor";
import { blankUnless, useDisplaySettings } from "./settings";

interface ClassTableProps {
  students: Student[];
  thresholds: Thresholds;
}

/**
 * Knows nothing about the experiment. Stage 1 and stage 2's threshold step
 * render this same component; only `thresholds` differs, which is the whole of
 * that step's argument — so nothing in here may assume 75 or 60.
 */
export function ClassTable({ students, thresholds }: ClassTableProps) {
  const cols = copy.table.columns;
  const settings = useDisplaySettings();

  // A column is not one element, so it cannot carry an anchor of its own. The
  // header cell anchors the card; the table lights every cell in the column.
  const lit = useSpotlight();
  const litColumns = [
    lit.has("column:score") ? "vd-table--lit-score" : "",
    lit.has("column:completion") ? "vd-table--lit-progress" : "",
    lit.has("column:learning-time") ? "vd-table--lit-time" : "",
  ].filter(Boolean).join(" ");

  // The header cells stay visible and blank their label inside, for the same
  // reason the body cells do: a hidden cell stops painting the header strip.
  //
  // Three things go when the score goes. The rank column is the score restated
  // as an order, and the subtitle names the sort out loud — leaving either would
  // keep the ranking on screen after the teacher has taken the number off it.
  const scoreShown = blankUnless(settings.showScore);

  return (
    <section className="vd-card vd-table-card">
      <header className="vd-table-head">
        <h2 className="vd-card__title">{copy.table.title}</h2>
        <span className={`vd-card__subtitle ${scoreShown}`}>{copy.table.subtitle}</span>
        <span className="vd-spacer" />
        <span
          className={blankUnless(settings.showCompletion && settings.completionReminderButton)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            fontSize: "13px",
            fontWeight: 600,
            color: "#4548a8",
            background: "#eeedf9",
            padding: "5px 14px",
            borderRadius: "999px",
            transition: "background 0.15s ease"
          }}
          onMouseOver={(e) => e.currentTarget.style.background = "#e2e0f5"}
          onMouseOut={(e) => e.currentTarget.style.background = "#eeedf9"}
        >
          Send completion reminder
        </span>
      </header>

      <table className={`vd-table ${litColumns}`}>
        <thead>
          <tr>
            <th scope="col" className="vd-th--rank">
              <span className={scoreShown}>{cols.rank}</span>
            </th>
            <th scope="col" className="vd-th--student">{cols.student}</th>
            {/*
              Both headings are always rendered and one of the two is displayed;
              which one is `vd-wide-only` / `vd-tight-only` in dashboard.css,
              keyed to the product's own box rather than to the window. The
              blanking span stays outside the pair, and `data-anchor` stays on
              the cell, so neither the switches nor `KNOWN_ANCHORS` can tell the
              difference.
            */}
            <th scope="col" className="vd-th--score" data-anchor="column:score">
              <span className={scoreShown}>
                <span className="vd-wide-only">{cols.score}</span>
                <span className="vd-tight-only">{cols.scoreShort}</span>
              </span>
            </th>
            <th scope="col" className="vd-th--progress" data-anchor="column:completion">
              <span className={blankUnless(settings.showCompletion)}>
                <span className="vd-wide-only">{cols.completion}</span>
                <span className="vd-tight-only">{cols.completionShort}</span>
              </span>
            </th>
            <th scope="col" className="vd-th--time" data-anchor="column:learning-time">
              <span className={blankUnless(settings.showLearningTime)}>
                <span className="vd-wide-only">
                  {settings.learningTimeLabel ? cols.learningTime : cols.learningTimeNeutral}
                </span>
                <span className="vd-tight-only">
                  {settings.learningTimeLabel
                    ? cols.learningTimeShort
                    : cols.learningTimeNeutralShort}
                </span>
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          {students.map((student, i) => (
            <StudentRow
              key={student.id}
              student={student}
              rank={i + 1}
              thresholds={thresholds}
            />
          ))}
        </tbody>
      </table>
    </section>
  );
}
