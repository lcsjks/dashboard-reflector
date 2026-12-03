import { useEffect, useRef } from "react";
import { copy } from "../scenario";
import { prefersReducedMotion } from "./motion";
import "./resources.css";

/**
 * The appendix, opened from the button in stage 5's footer.
 *
 * It is set below the close rather than inside it, and it is not a card of its
 * own — it is bare back matter on the page ground, distinct from the card above
 * it. The close is the run's last argument and ends on Back to Start; reading
 * matter stacked in front of that button would make the close trail off. Set
 * after it, the panel is plainly an appendix, and the teacher who does not want
 * it never opens it.
 *
 * Every link here leaves the page, and they are the only ones in the run that
 * do. That is why they are all behind one toggle at the very end rather than
 * offered alongside the argument: nothing should invite the teacher out of the
 * tool while the tool is still making its case.
 */
export function ResourcesPanel() {
  const text = copy.stage5.resources;
  const panelRef = useRef<HTMLElement>(null);

  /**
   * Bring the appendix to the teacher, rather than opening it where they cannot
   * see it. The button sits at the foot of a card most of a screen tall, so the
   * panel unfolds almost entirely below the fold: it is pressed and, as far as
   * the screen shows, nothing happens.
   *
   * On mount and not behind a flag, because mounting *is* the event — this
   * component exists only while the toggle is on, so opening is the only thing
   * that can bring it here. Closing and reopening scrolls again, which is right.
   *
   * `scroll-margin-top` in the stylesheet keeps the card's footer just in frame,
   * so the button that opened this stays where the teacher left it.
   */
  useEffect(() => {
    panelRef.current?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  }, []);

  return (
    <section className="resources" id="stage5-resources" ref={panelRef}>
      <header className="resources__header">
        {/* The kicker's slot, kept empty. The word it held ("Appendix") is gone;
            the line it took up stays, so the title sits where it always did. */}
        <p className="resources__kicker" aria-hidden="true">
          &nbsp;
        </p>
        <h2 className="resources__title">{text.title}</h2>
        <p className="resources__subtitle">{text.subtitle}</p>
      </header>

      <div className="resources__group">
        <h3 className="resources__group-label">{text.exploreLabel}</h3>
        <ul className="resources__tiles">
          {text.explore.map((link) => (
            <li key={link.href}>
              <a
                className="resources__tile"
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="resources__tile-title">{link.title}</span>
                <span className="resources__tile-source">{link.source}</span>
                {/* The host is the same claim as the href, drawn where a
                    teacher deciding whether to follow it can read it. */}
                <span className="resources__tile-host">{link.host} →</span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="resources__group">
        <h3 className="resources__group-label">{text.readLabel}</h3>
        <ol className="resources__read">
          {text.read.map((paper, i) => (
            <li key={paper.href} className="resources__paper">
              {/* The list numbers itself; this is the same number drawn. */}
              <span className="resources__paper-index" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="resources__paper-body">
                <a
                  className="resources__paper-title"
                  href={paper.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {paper.title}
                </a>
                <span className="resources__paper-citation">
                  {paper.authors} · <em>{paper.journal}</em>
                  {paper.locus}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
