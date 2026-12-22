import { copy } from "./scenario";
import { LEGAL_BUTTON_LABEL, openLegalInfo } from "./legal/LegalInfo";
import "./narrow-screen.css";

/**
 * The stop shown below 760px, where the dashboard stops being a table.
 *
 * It takes no props and holds no state, and it is rendered unconditionally: the
 * gate is `narrow-screen.css` and nothing else. Above the breakpoint the notice
 * is `display: none`, which keeps it out of the accessibility tree too, so on a
 * full-width screen it is neither seen nor announced.
 *
 * There is no dismiss. The run cannot be continued at this width, which is the
 * whole message — a "continue anyway" would hand back the degraded exhibit the
 * notice exists to prevent.
 *
 * Its button opens the Impressum and privacy policy, which must stay reachable at
 * every width. It hands off to `legal/` and changes nothing here. The link beside it
 * goes to the About page, which does work on a phone.
 */
export function NarrowScreenNotice() {
  return (
    <div
      className="narrow-notice"
      role="alertdialog"
      aria-labelledby="narrow-notice-title"
    >
      <div className="narrow-notice__card">
        <p className="narrow-notice__kicker">{copy.narrowScreen.kicker}</p>
        <h2 id="narrow-notice-title" className="narrow-notice__title">
          {copy.narrowScreen.title}
        </h2>
        <p className="narrow-notice__body">{copy.narrowScreen.body}</p>
        <ul className="narrow-notice__fixes">
          {copy.narrowScreen.fixes.map((fix) => (
            <li key={fix}>{fix}</li>
          ))}
        </ul>
        <div className="narrow-notice__links">
          <a href={copy.about.href}>{copy.about.linkLabel}</a>
          <button type="button" onClick={(event) => openLegalInfo(event.currentTarget)}>
            {LEGAL_BUTTON_LABEL}
          </button>
        </div>
      </div>
    </div>
  );
}
