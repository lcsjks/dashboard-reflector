import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * The narrow-screen stop is one number in one media query, and it fails
 * silently in both of the ways this repo already guards against elsewhere.
 *
 * If `dashboard.css`'s table-collapse breakpoint moves and this one does not,
 * there is a band of widths where the class table renders as one card per
 * student with no notice over it — the exact degraded exhibit the stop exists
 * to prevent, and nothing throws. And if any other rule in the run is ever
 * given a z-index above the notice's, that element surfaces through the wash on
 * a phone while the rest of the screen is blocked.
 *
 * Same job `reveal.test.ts` does for the reveal's selectors and `script.test.ts`
 * does for anchor ids — but read from disk rather than through
 * `import.meta.glob`. Vitest stubs any id ending in `.css` to an empty module,
 * `?raw` included, so a glob here would pass by having nothing to look at. The
 * first test is the guard on that.
 */

const SRC = fileURLToPath(new URL(".", import.meta.url));
const NOTICE = "narrow-screen.css";
const DASHBOARD = "dashboard.css";

/** Every stylesheet under `src/`, keyed by file name. */
function stylesheets(): Map<string, string> {
  const found = new Map<string, string>();

  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name.endsWith(".css")) {
        found.set(entry.name, readFileSync(path, "utf8"));
      }
    }
  };

  walk(SRC);
  return found;
}

const CSS = stylesheets();

/**
 * The `max-width` of the one media block containing `needle`.
 *
 * Splitting on `@media` gives non-overlapping chunks, so a needle that appears
 * once in a file lands in exactly one of them — which is asserted rather than
 * assumed, since a needle that stopped being unique would otherwise be read off
 * whichever block happened to come first.
 */
function gateAround(css: string, needle: string): number {
  const hits = css.split("@media").slice(1).filter((block) => block.includes(needle));
  expect(hits, `${needle} is not in exactly one media block`).toHaveLength(1);

  const match = hits[0]!.match(/^\s*\(max-width:\s*(\d+)px\)/);
  expect(match, `no max-width on the block containing ${needle}`).not.toBeNull();
  return Number(match![1]);
}

function zIndexesIn(css: string): number[] {
  return [...css.matchAll(/z-index:\s*(\d+)/g)].map((m) => Number(m[1]));
}

describe("the narrow-screen stop", () => {
  it("has stylesheets to read", () => {
    expect(CSS.get(NOTICE)).toBeTruthy();
    expect(CSS.get(DASHBOARD)).toBeTruthy();
  });

  it("is gated at the width where the class table stops being a table", () => {
    expect(gateAround(CSS.get(NOTICE)!, ".narrow-notice")).toBe(
      gateAround(CSS.get(DASHBOARD)!, ".vd-table tbody"),
    );
  });

  it("renders at no width unless that gate opens", () => {
    // Everything the notice does is inside the media query; the base rule is
    // the off state. Without it the stop would cover the run on every screen.
    const base = CSS.get(NOTICE)!.split("@media")[0];
    expect(base).toMatch(/\.narrow-notice\s*\{[^}]*display:\s*none/);
  });

  it("sits above every other layer in the run", () => {
    const top = Math.max(...zIndexesIn(CSS.get(NOTICE)!));

    for (const [name, css] of CSS) {
      if (name === NOTICE) continue;
      for (const other of zIndexesIn(css)) {
        expect(other, `${name} stacks at or above the stop`).toBeLessThan(top);
      }
    }
  });
});
