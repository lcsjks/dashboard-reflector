import { useState } from "react";
import type { Student, Thresholds } from "../types";
import { copy } from "../scenario";
import { ClassAggregates } from "./ClassAggregates";
import { StudentRow } from "./StudentRow";
import { aggregatesSubtitle, alphabeticalOrder, changeOrder } from "./derive";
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
  const { alphabetical, aggregatesOnly } = settings;

  // Whether the topic bars under the overall score are open. It lives here and not
  // with the bars because they unmount whenever the list comes back, and the
  // teacher should find them as they left them.
  const [topicsOpen, setTopicsOpen] = useState(false);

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
  // keep the ranking on screen after the teacher has taken the number off it. The
  // rows themselves stay in the order they were in.
  const scoreShown = blankUnless(settings.showScore);

  // The individual progress view keeps the table and changes what is in it: the
  // score two weeks ago, this week's and the change where the score was. The score
  // column takes its extra width from the name, so completion and learning time
  // stay exactly where they were.
  const progress = settings.view === "progress";

  // "By score" is by the score the view shows, so in individual progress it ranks
  // the class by improvement. The roster is authored in score order already.
  const byScore = progress ? changeOrder(students) : students;
  const ordered = alphabetical ? alphabeticalOrder(students) : byScore;
  const rankShown = blankUnless(settings.showScore && !alphabetical);

  // Only a subtitle that restates the score goes with it. The other two name the
  // alphabet and the size of the class.
  const byScoreSubtitle = progress ? copy.table.subtitleChange : copy.table.subtitle;
  const listSubtitle = alphabetical ? copy.table.subtitleAlphabetical : byScoreSubtitle;
  const subtitleShown = aggregatesOnly || alphabetical ? "" : scoreShown;

  return (
    <section className="vd-card vd-table-card">
      <header className="vd-table-head">
        <h2 className="vd-card__title">
          {aggregatesOnly ? copy.table.titleAggregates : copy.table.title}
        </h2>
        <span className={`vd-card__subtitle ${subtitleShown}`}>
          {aggregatesOnly ? aggregatesSubtitle(students) : listSubtitle}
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

      {aggregatesOnly && (
        <ClassAggregates
          students={students}
          topicsOpen={topicsOpen}
          onToggleTopics={() => setTopicsOpen((open) => !open)}
        />
      )}

      {/* Out of the layout while the ranges stand in for it, and still mounted: the
          column anchors are on its header cells. */}
      <table
        className={`vd-table ${progress ? "vd-table--weeks" : ""} ${litColumns} ${goneUnless(!aggregatesOnly)}`}
      >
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
                <span className="vd-wide-only">{progress ? cols.scoreWeeks : cols.score}</span>
                <span className="vd-tight-only">
                  {progress ? cols.scoreWeeksShort : cols.scoreShort}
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
          {ordered.map((student, i) => (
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
