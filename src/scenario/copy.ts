/**
 * All UI copy for the dashboard, as pure data. Sentences that quote a number or
 * a set of names are not written out here — the access-time caption and the
 * streak alert are assembled in `dashboard/derive.ts` from the roster, so the
 * roster and the prose can never drift apart. Only the fixed fragments live
 * here.
 *
 * Stage 2 is organised by pair rather than by screen. Each pair carries its
 * question, its reveal and the syntheses that follow it, because that is the
 * order they are read in — `stages/script.ts` walks this structure and never
 * reorders it.
 *
 * The question is per pair rather than one constant: each pair asks about
 * whatever its own mechanism turns out to be about, so pair 2 asks who will
 * struggle and pair 3 who is working with more focus. None of the three is
 * answerable from the dashboard, which is still the point.
 *
 * Kickers are written in sentence case. `.intro-card__kicker` uppercases them,
 * so the screen shows WHAT THE DATA SUGGESTS without the data having to shout.
 */
export const copy = {
  className: "Algebra II · Period 4",

  /**
   * The B3e back button, on the panels that carry one. It calls
   * `history.back()` and nothing else, so the panel button and the browser's
   * own Back button share one mechanism and can never disagree.
   */
  back: {
    label: "Back to previous step",
  },

  /**
   * The narrow-screen stop. Not part of the run — it is the notice that the run
   * is unavailable — but it is teacher-facing prose, so it lives here with the
   * rest of it. Neither remedy is certain: turning the device sideways clears the
   * gate only if its long side is at least 760px, and zooming out depends on the
   * browser.
   */
  narrowScreen: {
    kicker: "Sorry",
    title: "This screen is too narrow",
    body:
      "The Dashboard Reflector needs a wider screen than this one, and does not yet " +
      "properly work on phones and smaller tablets. If you want to use it nevertheless:",
    fixes: [
      "Use your phone or tablet horizontally",
      "Try to zoom out until the dashboard fits on your screen",
    ],
  },

  /**
   * The welcome screen's footer and the link to the About page. The address is
   * absolute because the build is one file that may be opened from disk, where
   * `about.html` is not beside it. The page itself is `public/about.html`.
   */
  about: {
    name: "Dashboard Reflector.",
    description:
      "An interactive tool for critical reflection on learning analytics dashboards " +
      "in schools.",
    linkLabel: "About this tool",
    href: "https://lcsjks.github.io/dashboard-reflector/about.html",
  },

  stage1: {
    /**
     * The wordmark, one line per line the panel sets. Written in sentence case
     * and uppercased by `.welcome-title`, the same way `.intro-card__kicker`
     * uppercases the kickers above.
     */
    welcomeTitle: ["The", "Dashboard", "Reflector"],

    /** The hover label on the start button, and its accessible name. */
    welcomeContinueLabel: "Start",

    /**
     * What the start button wears while it is at rest, cycled one at a time.
     * These are the dashboard's own column and panel headings in their short
     * forms — `table.columns` and `dashboard.features` below. The disguise only
     * works if the teacher recognises them from the product, so a name added
     * here has to be a name the product already uses. The question mark is the
     * tool's and not the product's: it is the one thing the button adds to the
     * heading it is wearing.
     */
    welcomeMetrics: [
      "Overall score?",
      "Course completion?",
      "Learning time?",
      "Streak?",
      "Hints used?",
    ],

    kicker: "Your Dashboard",
    invitation:
      "Take a look at the dashboard. The student data are fictional, but imagine " +
      "you are a teacher and you briefly read it before your next lesson.",
    continueLabel: "Continue",
  },

  stage2: {
    kicker: "The next step",
    invitation:
      "Let’s continue and take two students at a time - say who you think is doing " +
      "better, based on what the dashboard shows you. You don’t have to worry about " +
      "“getting it right”. Once you are done, the Reflector will help you look back at " +
      "what may have shaped your choices.",
    pickPrefix: "You picked:",
    continueLabel: "Continue",

    pairs: {
      scoreBoundary: {
        question: "Who is likely to do better on the next test?",
        reveal: {
          title: "Five points apart",
          body: [
            "Inês has an overall score of 77, while Hana has scored 72 points. The " +
              "labels may lead you to think that one of them is “doing well” while the " +
              "other needs to be “kept an eye on”.",
            "However, the dashboard doesn’t explain what these values and boundaries " +
              "are based on.",
          ],
        },
        composite: {
          title: "What’s the score even made of?",
          body: [
            "The overall score combines several measures into one number. Any of these " +
              "could count towards it:",
          ],
          items: [
            "tasks completed",
            "accuracy",
            "time on platform",
            "improvement over time",
          ],
          /**
           * The list is the exhibit, so the sentence naming what the list does
           * not tell you has to come after it rather than introduce it.
           */
          outro: [
            "The dashboard does not show which measures are included or how much each " +
              "one counts. Those choices, however, shape who looks like a “good " +
              "student” on the dashboard.",
          ],
        },
        threshold: {
          title: "Setting the cut-off",
          subtitle:
            "Pedagogically, the line between “doing well” and “keep an eye on” is " +
              "never clear-cut. For the dashboard, someone had to decide where “doing " +
              "well” starts.",
          greenLabel: "Green at or above",
          caption: [
            "You can move the slider and watch the class re-sort - without any of the " +
              "students performing differently. In many dashboards, however, users cannot " +
              "change these cut-points.",
          ],
        },
      },

      hints: {
        question: "Who is likely to struggle more when doing the tasks?",
        reveal: {
          title: "Looking more closely",
          body: [
            "Diego almost never asks for a hint, while Tomas asks for one nine times as " +
              "often. Tomas may be struggling, but he may also look for reassurance or " +
              "use hints to compare different ways of solving a problem.",
            "In the overall score section, both students are marked as “keep an eye " +
              "on”. Before deciding how to respond, you would need to know more about " +
              "each student.",
          ],
        },
        marchetti: {
          title: "What is hint use measuring?",
          body: [
            "The dashboard categories and colouring can be misleading. For instance, " +
              "Sofia Marchetti has the third-highest score in the class but used the " +
              "second-most hints. The figures here point in different directions without " +
              "directly explaining why she has used hints. The dashboard places all " +
              "frequent hint users in the same group, making them look like a “cause for " +
              "concern”.",
          ],
        },
      },

      timing: {
        question: "Who is likely to work more focused on the tasks?",
        reveal: {
          title: "Reading the timestamps",
          body: [
            "This screen shows when each student’s activity for assigned homework " +
              "was logged. Priya is one of five students who work right after " +
              "school; Mei Lin is one of three who mostly work late at night. With " +
              "these times highlighted, you might read them as signs of how " +
              "organised or motivated the students are.",
          ],
        },
        values: {
          title: "The colour is making a claim",
          /**
           * The ring encloses the three bars from midnight on — exactly the ones
           * the histogram paints red, and nothing else. So the copy is about the
           * red band and the cut-point at its left edge; a revision naming the
           * 22:00 bar would be pointing outside the ring.
           */
          body: [
            "These bars are red because of the time of day. Yet a student may work " +
              "late because of a shared computer, caring for a younger sibling, or " +
              "just personal preference.",
            "Again, while this chart may look rather descriptive, it reflects a " +
              "cut-point someone chose.",
          ],
        },
      },
    },
  },

  /**
   * Three steps. The first points at a column; the two after it face the whole
   * product and run centred over a dimmed dashboard.
   *
   * The questions in `restOfWeek` arrived from stage 5, where they were read
   * after the dashboard had gone. Asked while it is still on screen, the teacher
   * can look for the column that would have to hold the answer.
   */
  stage3: {
    continueLabel: "Continue",

    /**
     * The platform proposing an action, in its own voice. Everything here is a
     * fixed fragment: the count ("7 students") and the trigger sentence quote the
     * roster and are assembled in `dashboard/derive.ts` instead, so a
     * rescore cannot leave this panel naming a rule it no longer applies.
     *
     * The parents preview is authored rather than derived because it quotes no
     * roster fact at all. The design study it came from had the email naming a
     * percentage of material left; that was a claim about students, so it was
     * dropped rather than computed — there is nothing left here for a rescore to
     * falsify.
     *
     * The kicker is sentence case like every other one; the card uppercases it.
     */
    recommendation: {
      kicker: "A suggested next step",
      lead: "The platform has prepared an action based on this week’s dashboard data.",
      actionTitle: "Completion reminder",
      actionText:
        "Send a notification encouraging each selected student to continue working " +
        "through the platform’s course material.",
      triggerLabel: "Trigger",
      forLabel: "Applies to",
      // The pill they sit in is a fixed width, so both have to be one short word.
      showListLabel: "View",
      hideListLabel: "Hide",
      addLabel: "Add",
      parentsLabel: "Notify their parents",
      parentsPreviewKicker: "Parents receive an email",
      parentsPreviewText:
        "“Your child still has course material left to complete this week. " +
        "Here is how to support them at home.”",
      rejectLabel: "Reject",
      acceptLabel: "Send to students",
      acceptWithParentsLabel: "Send to students and parents",
    },

    /**
     * The tool answering it. The decision is echoed back first — split around the
     * verb the way stage 2 splits a pick, so the bold sits in the markup rather
     * than in the authored string — and the panel answers it rather than
     * preambling it, without saying whether accepting was right. Nothing scores
     * the choice, and nothing after this stage reads it.
     *
     * Two suffixes rather than a clause spliced into one: whether the teacher
     * also sent the message to parents changes the sentence, and each branch is
     * authored whole so no punctuation is assembled in the markup. Only accepting
     * can carry it — rejecting with the switch on sent nobody anything.
     */
    recommendationDebrief: {
      eyebrow: "When dashboards recommend action",
      decisionPrefix: "You",
      decisions: {
        accepted: "accepted",
        rejected: "rejected",
      },
      decisionSuffix: "the completion reminder.",
      parentsSuffix:
        "the completion reminder, and chose to notify their parents as well.",
      decisionQuestion:
        "What informed your choice? Did you look at the full student list before " +
        "deciding?",
      body: [
        "Dashboards sometimes do more than present information. They may suggest what " +
          "teachers should do next and propose specific actions. Here, the platform set " +
          "a threshold and selected a reminder as the appropriate pedagogical response. " +
          "You just had to decide whether to follow it.",
        "Before acting on a recommendation, check why certain students were selected " +
          "and whether the action is likely to help each of them.",
      ],
      continueLabel: "Continue",
    },

    /**
     * The handoff the debrief used to end on opens this step instead: the measure
     * is named where it is about to be examined rather than a card earlier, so the
     * debrief closes on the recommendation and this one opens on the column.
     */
    progressBar: {
      title: "Course completed: 100% of what?",
      body: [
        "Now look more closely at the measure behind the recommendation.",
        "These bars show how much of the platform’s assigned material a student has " +
          "worked through. The platform material may not be fully aligned with " +
          "curricula or your lesson plans. It may not fully show what the students " +
          "still need to learn or whether they can apply their knowledge elsewhere.",
      ],
    },

    restOfWeek: {
      title: "The rest of the week",
      body: [
        "This dashboard is likely to be the version of the week that will be looked at " +
          "and used as a reference point by teachers or anyone else checking how the " +
          "class is doing.",
        "Ask yourself two questions:",
      ],
      items: [
        "Think of something a student might do that matters to you. Where would it show " +
          "up on this screen?",
        "Imagine seeing a student supporting their classmates. What would the platform " +
          "have to record for that moment to appear on the dashboard, and would you want " +
          "it recorded?",
      ],
    },

    whatGetsRecorded: {
      title: "What gets recorded",
      body: [
        "Systems like this dashboard record what can be counted automatically. What is " +
          "not captured or entered does not appear on this dashboard.",
        "An “obvious fix” may be to record more. But students would have to be observed " +
          "and measured even more. Further data also means further questions around how " +
          "classroom practices are evaluated, such as what counts as “explaining " +
          "something well”.",
        "Which leaves the two decisions that made this dashboard what it is: what to " +
          "collect and how to present it.",
      ],
    },
  },

  stage4: {
    kicker: "Your turn",
    /** Only stage 4 carries a heading; stages 1 and 2 open on the kicker alone. */
    title: "Time to reflect and redesign",
    invitation: [
      "For each measure, decide whether the platform should collect it. If it does, " +
        "decide whether the dashboard should also interpret it for users.",
      "Choose what feels right to you. There is no “correct” version. Reset puts the " +
        "vendor’s dashboard back whenever you want it.",
    ],
    continueLabel: "Continue",
    panelTitle: "Shown on this dashboard",
    resetLabel: "Reset",
    finishLabel: "Finish",

    /**
     * The panel can be put away at every width, and this is what brings it back.
     * Tool chrome, and named as the teacher's own work rather than as a count of
     * what is off: nothing in this run reports back on the choices made in it.
     */
    settingsToggleLabel: "Design settings",
    /**
     * The way out, at the foot of the panel and above Finish — so the last thing
     * in the column the teacher is working in is never behind the column.
     */
    closePanelLabel: "Close settings",

    /**
     * Seven features, each with the measure and the one device that turns it
     * into a judgment. The names track the dashboard's own labels so the teacher
     * never has to work out which control moves which part of the screen.
     */
    features: {
      /**
       * The score's colour switch governs whatever verdict layer the current view
       * draws, so its label names that layer: the bands, or the direction of a
       * change. The other six labels never change.
       */
      score: {
        name: "Overall score",
        representation: "Colour-code score bands",
        representationProgress: "Colour-code change",
      },
      completion: { name: "Course completion", representation: "Show percentage" },
      learningTime: {
        name: "Learning time this week",
        representation: "Call this “learning time”",
      },
      hints: { name: "Hints used", representation: "Colour-code hint use" },
      accessTime: { name: "Access time", representation: "Highlight late-night activity" },
      streaks: { name: "Streak", representation: "Show intervention warning" },
      taskTime: { name: "Avg. time per task", representation: "Colour-code time bands" },

      /** The checkbox the four panel sections share, and its spoken form up to the panel. */
      names: "Name students",
      namesIn: "Name students in",
      /** Closes the accessible name of the button that folds a section: "Streak options". */
      optionsSuffix: "options",
      /** What a folded section says about each of its options that is off. */
      offNotes: {
        colours: "colours off",
        percentage: "percentage off",
        reminder: "reminder off",
        timeOnPlatform: "called “time on platform”",
        lateNight: "late-night highlight off",
        warning: "warning off",
        names: "names off",
      },
    },

    /**
     * How the class is shown, folded at the foot of the list: the view, whether it
     * lists students, and in what order. The `summary` strings make the one line
     * under the folded heading — the view's, then the detail's or the order's — so
     * the teacher can see what is on without opening it, and any two have to fit
     * that line together. The first two legends are for screen readers only.
     */
    views: {
      heading: "Reordering ranking",
      legend: "Compare each student with",
      options: { ranking: "Overall score", progress: "Individual progress" },
      summary: { ranking: "Overall score", progress: "Individual progress" },
    },
    detail: {
      legend: "Show the class as",
      options: { each: "Every student", aggregates: "Aggregates only" },
      summary: "aggregates",
    },
    order: {
      legend: "Order of the list",
      options: { score: "By score", alphabetical: "Alphabetical" },
      summary: { score: "by score", alphabetical: "A–Z" },
    },
  },

  header: {
    rangeThisWeek: "This week",
    rangeLastFour: "Last 4 weeks",
    share: "Share with class",
  },

  table: {
    title: "How everyone is doing",
    subtitle: "sorted by overall score",
    /** The individual progress view, in the order of its own score: the change. */
    subtitleChange: "sorted by change over two weeks",
    /**
     * Either view, by surname. It names the row order, not the score, so it stays
     * on screen when the score is switched off.
     */
    subtitleAlphabetical: "in alphabetical order",
    /** The card with no list in it. `dashboard/derive.ts` puts "all 16" in front. */
    titleAggregates: "How the class is doing",
    subtitleAggregates: "students",
    columns: {
      rank: "#",
      student: "Student",
      score: "Overall score",
      /** The score column in the individual progress view. */
      scoreWeeks: "Overall score, 2 weeks ago → this week",
      completion: "Course completion",
      learningTime: "Learning time this week",
      /** The same column, named after what the platform actually records. */
      learningTimeNeutral: "Time on platform this week",

      /**
       * The same columns for a narrow dashboard. Below 860px of the product's
       * own box the long headings wrap into two and three lines and the table
       * stops reading as a table, so each header swaps to the short form beside
       * it. Shorter, not renamed: nothing here says anything the long one does
       * not, which is what keeps the neutral pair a pair.
       */
      scoreShort: "Score",
      scoreWeeksShort: "2 weeks ago → this week",
      completionShort: "Completion",
      learningTimeShort: "Learning time",
      learningTimeNeutralShort: "Time on platform",
    },
    /**
     * What a screen reader hears between the three numbers of a progress score
     * cell, which on screen are told apart by an arrow and a pill.
     */
    scoreWeeksSr: { previous: "Two weeks ago", thisWeek: "this week", change: "change" },
  },

  bands: {
    green: "Doing well",
    amber: "Keep an eye on",
    red: "Needs help",
  },

  /**
   * The class card with no list in it: one bar per measure, for the whole class.
   * Completion and learning time take their labels from `table.columns`. The
   * figures on the bars, and the sentence a screen reader gets instead of them,
   * are assembled in `dashboard/derive.ts`; `sr` holds the words between them.
   */
  aggregates: {
    key: {
      range: "lowest to highest",
      middle: "middle half of the class",
      median: "median, the middle of the class",
    },
    rows: { score: "Overall score", change: "Change over two weeks" },
    sr: { median: "median", from: "from", to: "to" },
    byTopic: "By topic",
    topicsHeading: "Overall score by topic",
  },

  /** Keyed by the ids in `scenario/topics.ts`, which holds the numbers. */
  topics: {
    names: {
      systems: "Systems of equations",
      quadratics: "Quadratic functions",
      polynomials: "Polynomial division",
      exponentials: "Exponential functions",
      logarithms: "Logarithms",
    },
  },

  accessTime: {
    title: "(Un)usual access time",
    subtitle: "when the class logs in for doing homework",
    axis: { morning: "morning", afternoon: "afternoon", night: "late night" },
  },

  streak: {
    title: "Streak",
    subtitle: "days in a row with some practice",
    unit: "d",
    /** Over the whole-class spread that replaces the leaderboard when the panel names nobody. */
    spreadCaption: "Students by streak length",
    /**
     * Stage 4's individual progress view, where the panel compares students with
     * two weeks ago instead of ranking them. The rule behind each label is
     * `streakWindowStatus` in `dashboard/derive.ts`.
     */
    comparisonCaption: "Compared with two weeks ago",
    comparison: { kept: "kept it going", started: "started", ended: "ended" },
  },

  hints: {
    title: "Hints used",
    subtitle: "how often students ask the app for help",
    averageCaption: "hints per task, class average",
    classRowLabel: "Class",
    /** Over the whole-class spread that replaces the named bars when the panel names nobody. */
    spreadCaption: "Students by hints per task",
    /** The individual progress view again; see `hintChangeDirection`. */
    comparisonCaption: "Compared with two weeks ago",
    comparison: { fewer: "fewer hints", same: "about the same", more: "more hints" },
    /** Follows the earlier class average, which is assembled in `dashboard/derive.ts`. */
    previousSuffix: "two weeks ago",
  },

  /**
   * The words the whole-class spreads' labels are built from. The labels
   * themselves quote the band edges, so they are assembled in
   * `dashboard/derive.ts`: "fewer than 5 days", "5–9 days", "6 or more".
   */
  spread: {
    fewerThan: "fewer than",
    orMore: "or more",
    days: "days",
  },

  timePerTask: {
    title: "Avg. time per task",
    subtitle: "one dot per student · most take about 5 minutes",
    buckets: {
      fast: "under 4 min",
      middle: "4 to 7 min",
      slow: "over 7 min",
    },
  },

  stage5: {
    /**
     * The header copy the redesigned close carries. An earlier kicker
     * ("Afterwards") sat above three sentences about there being no neutral
     * setting; the card header states the invitation in one line instead and
     * the paragraph was retired with it, not mislaid.
     */
    kicker: "You’re done!",

    /**
     * One sentence in one colour. It was once split three ways so a phrase could
     * be drawn in the tool's purple; that emphasis read as decoration rather than
     * as the teacher's own voice, and went with the "The End" pill beside it.
     */
    invitation:
      "Take a moment to reflect on what you’ve learned about datafication and " +
      "dashboards in education.",
    reflectionTitle: "Reflection Questions",

    /**
     * The three the close opens with. The four about what the dashboard never
     * recorded went back to stage 3, where the product is still on screen to be
     * asked about; what stays here is what only makes sense once the run is over.
     *
     * The first asks what the teacher switched off or changed — the view as well
     * as the switches. That is a question, not a tally — nothing on this screen
     * reads the stage 4 settings, and a dashboard stripped bare and one left
     * untouched still arrive here identically.
     */
    reflectionQuestions: [
      "What did you switch off or change, and what might be gained or lost because " +
        "of that choice?",
      "Which students stand out on a dashboard like this, and which become harder to " +
        "see?",
      "What is the teacher’s role when the platform not only shows data but also " +
        "suggests specific actions?",
    ],

    /**
     * The other two, which the list keeps folded until the teacher asks for them.
     * Five questions arriving at once read as a list to get through; three read
     * as a list to sit with, and these two are the ones that widen the question
     * past this classroom — who else gets to look, and who has looked at you.
     *
     * The first of them is the same kind as the opener above. Stage 3's platform
     * offered to widen the audience for its own selection from the student to the
     * household; who else gets to see this has therefore already been decided once
     * inside the run, and the question is put back here without reading the answer
     * given there.
     */
    moreReflectionQuestions: [
      "Should parents have access to this data to see how their children are doing?",
      "Are you aware of any situations where someone made a decision about you using " +
        "dashboard metrics?",
    ],

    /** The row at the foot of the list that unfolds the two above. */
    moreQuestionsLabel: "More questions",
    /**
     * The appendix. Two links and six references.
     *
     * These are the run's only outbound links, and the teacher reaches them by
     * asking. Nothing else in the tool leaves the page.
     */
    resources: {
      /** The footer button. One label; the caret carries the open state. */
      toggleLabel: "Further Resources",
      title: "Further Resources",
      subtitle: "Links and research papers to explore",

      exploreLabel: "Explore",
      explore: [
        {
          title: "The EdTechReflector",
          source: "Open educational resource · Unblack the Box",
          host: "unblackthebox.org",
          href:
            "https://unblackthebox.org/en/materials-information/" +
            "ubtb-open-educational-resources/the-edtechreflector/",
        },
        {
          title: "Doing Data Differently",
          source: "Project blog · Sheffield Hallam University",
          host: "blogs.shu.ac.uk",
          href: "https://blogs.shu.ac.uk/doingdatadifferently/",
        },
      ],

      readLabel: "Read",

      /**
       * `journal` is drawn in italic and `locus` is not. That is where the
       * citation style puts the break: the volume belongs to the journal's
       * title, the issue and the page range do not. For the one book chapter
       * in the list the break falls in the same place: the book's title is
       * italic, its page range and publisher are not.
       */
      read: [
        {
          title:
            "Visualising the school: A critical study on co-designing a " +
            "Moodle-based learning management system",
          authors: "Brandau, N., & Hartong, S. (2025)",
          journal: "Discourse: Studies in the Cultural Politics of Education, 46",
          locus: "(3), 307–323",
          href: "https://doi.org/10.1080/01596306.2024.2400229",
        },
        {
          title:
            "Dashboard stories: How narratives told by predictive analytics " +
            "reconfigure roles, risk and sociality in education",
          authors: "Jarke, J., & Macgilchrist, F. (2021)",
          journal: "Big Data & Society, 8",
          locus: "(1), 1–15",
          href: "https://doi.org/10.1177/20539517211025561",
        },
        {
          title: "Schooled by dashboards?",
          authors: "Kerssens, N. (2025). In K. van Es & N. Verhoeff (Eds.)",
          journal: "Situating Data",
          locus: " (pp. 241–253). Routledge",
          href: "https://doi.org/10.5117/9789463722971-16",
        },
        {
          title:
            "Automation, agencies and aesthetics: The politics of data " +
            "visualizations in configuring teachers’ expertise",
          authors: "Ratner, H. F. (2024)",
          journal: "Discourse: Studies in the Cultural Politics of Education, 45",
          locus: "(4), 583–597",
          href: "https://doi.org/10.1080/01596306.2024.2341765",
        },
        {
          title:
            "Learning to dashboard: Modes of producing and deploying data " +
            "visualising technologies in higher distance education",
          authors: "Vanermen, L., Vlieghe, J., & Decuypere, M. (2025)",
          journal: "Discourse: Studies in the Cultural Politics of Education, 46",
          locus: "(3), 341–358",
          href: "https://doi.org/10.1080/01596306.2024.2389071",
        },
        {
          title:
            "The dashboard school: Governing teachers, students and parents in the " +
            "data-driven school",
          authors: "Zomer, C., Pangrazio, L., & Matovich, I. (2026)",
          journal: "Discourse: Studies in the Cultural Politics of Education, 47",
          locus: "(2), 167–184",
          href: "https://doi.org/10.1080/01596306.2025.2519383",
        },
      ],
    },

    /** Restarts the run. Nothing is carried over and nothing is reported. */
    restartLabel: "Back to Start",
  },
} as const;
