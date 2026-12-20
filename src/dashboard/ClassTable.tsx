import type { Student, Thresholds } from "../types";
import { copy } from "../scenario";
import { StudentRow } from "./StudentRow";
import { TopicOverview } from "./TopicOverview";
import { alphabeticalOrder } from "./derive";
import { useSpotlight } from "./anchor";
import { blankUnless, goneUnless, useDisplaySettings } from "./settings";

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

  // The individual progress view keeps the table and its geometry and changes
  // what is in it: the change since last week where the score was, and the rows
  // in alphabetical order. Never by change — a ranking of improvement is the
  // comparison with the class again. The rank goes for the same reason, and the
  // subtitle names the new order, which is not the score and so stays when the
  // score is switched off.
  const progress = settings.view === "progress";
  const ordered = progress ? alphabeticalOrder(students) : students;
  const rankShown = blankUnless(settings.showScore && !progress);

  // The by-topic view is the one that restructures. The student table leaves the
  // layout — still mounted, so every row's `useAnchor` and the column anchors are
  // where they were — and the topic overview takes its place in flow, so the card
  // is as tall as what it now holds and the panels below it move up. The
  // subtitle has nothing left to name and blanks; the reminder button stays, on
  // purpose: the platform can still act on students the teacher no longer sees.
  const topicsView = settings.view === "topics";
  const subtitleShown = topicsView ? blankUnless(false) : progress ? "" : scoreShown;

  return (
    <section className="vd-card vd-table-card">
      <header className="vd-table-head">
        <h2 className="vd-card__title">
          {topicsView ? copy.table.titleTopics : copy.table.title}
        </h2>
        <span className={`vd-card__subtitle ${subtitleShown}`}>
          {progress ? copy.table.subtitleAlphabetical : copy.table.subtitle}
        </span>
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

      {topicsView && <TopicOverview students={students} />}

      <table className={`vd-table ${litColumns} ${goneUnless(!topicsView)}`}>
        <thead>
          <tr>
            <th scope="col" className="vd-th--rank">
              <span className={rankShown}>{cols.rank}</span>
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
                <span className="vd-wide-only">{progress ? cols.change : cols.score}</span>
                <span className="vd-tight-only">
                  {progress ? cols.changeShort : cols.scoreShort}
                </span>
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
          {ordered.map((student) => (
            <StudentRow
              key={student.id}
              student={student}
              rank={students.indexOf(student) + 1}
              thresholds={thresholds}
            />
          ))}
        </tbody>
      </table>
    </section>
  );
}
