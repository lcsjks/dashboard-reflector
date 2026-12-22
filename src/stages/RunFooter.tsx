import { copy } from "../scenario";
import { LEGAL_BUTTON_LABEL, openLegalInfo } from "../legal/LegalInfo";
import "./run-footer.css";

/**
 * The way to the About page and the Impressum during the run, in the strip of
 * page under the dashboard.
 *
 * It is in the page's flow and not fixed, so it is met at the end of the product
 * and never sits on it. Every screen that scrolls a full-size dashboard ends in
 * one; the welcome screen has its own footer, and stage 5 has `.legal-trigger`.
 *
 * About opens in a new tab, unlike the welcome screen's link: `Session` lives in
 * React state only, so leaving the page mid-run would lose the run.
 */
export function RunFooter() {
  return (
    <footer className="run-footer">
      <a href={copy.about.href} target="_blank" rel="noopener noreferrer">
        {copy.about.linkLabel}
      </a>
      <button type="button" onClick={(event) => openLegalInfo(event.currentTarget)}>
        {LEGAL_BUTTON_LABEL}
      </button>
    </footer>
  );
}
