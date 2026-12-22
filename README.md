# Dashboard Reflector

*An Interactive Tool for Critical Reflection on Datafied Education*

An interactive tool that aims to show that learning platforms are never "neutral" instruments. Dashboards make pedagogical, normative choices that influence teaching and learning in classrooms. In the game, you take the role of a teacher looking at a class dashboard, moving through common platform features and settings. 

**Try it:** <https://lcsjks.github.io/dashboard-reflector/>

**All students, classes and scores are fictional.** The tool runs entirely in your browser:
no accounts, no cookies or browser storage, no analytics, and no network requests once the
page has loaded. At the moment, it needs a screen at least 760 px wide.

## Running it locally

Requires [Node.js](https://nodejs.org/) (the deployment uses version 24).

```sh
npm install
npm run dev        # development server
npm test           # unit tests (Vitest)
npm run build      # typecheck, then build dist/index.html
```

The build is a single self-contained `dist/index.html` with scripts, styles and fonts
inlined. It opens straight from disk, without a server, so it can also be shared or
archived as one file.

The About page is separate: `public/about.html`, plain HTML with its own copy of the font,
published beside the tool at `/about.html`.

## How it is built

React and TypeScript (strict), built with Vite and
[`vite-plugin-singlefile`](https://github.com/richardtallent/vite-plugin-singlefile).

| Folder | Contents |
| --- | --- |
| `src/scenario/` | The authored scenario: students, comparison pairs and all copy |
| `src/grading/` | Classification of a student against the dashboard's thresholds |
| `src/dashboard/` | The dashboard itself, which knows nothing about the run around it |
| `src/stages/` | The five stages and the sequence of steps within them |

The project was developed with the assistance of the AI coding tools Claude Code
(Anthropic) and Mistral Vibe (Mistral AI). [`AGENTS.md`](AGENTS.md) holds the project
instructions the coding agent works under, and [`docs/specs/`](docs/specs/) the detailed
specifications it reads before changing a given area. Both are working documents, kept
up to date as the project changes.

Every push to `main` runs the tests and the build in GitHub Actions and publishes the
result to GitHub Pages ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)).

## Citation

If you use Dashboard Reflector in your research, teaching or other academic work, please
cite it. The citation metadata is in [`CITATION.cff`](CITATION.cff); on GitHub, **Cite this
repository** in the sidebar turns it into a ready-made APA or BibTeX reference.

## Licence

Dashboard Reflector is licensed under
[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). See
[`LICENSE.md`](LICENSE.md).

Third-party components keep their own licences: React (MIT License) and the Archivo
typeface (SIL Open Font License 1.1, see [`src/assets/fonts/OFL.txt`](src/assets/fonts/OFL.txt)).

The Impressum and privacy policy are in the app, behind the **Impressum & Privacy** button.
