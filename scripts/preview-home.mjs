// Runs after every build (postbuild). The landing page replaces Home at "/" (Chime, 30 Nov: "Ditch our previous homepage
// and replace it with the landing page that we built"), on the preview and, since launch (D-144), on probuilds.club.
// The landing is a self-contained page, public/landing/index.html.
// Home's app data for "/" is removed too, so a link to "/" from another page loads the landing instead of the old Home.
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { showDrafts } from "../src/lib/drafts.ts";

const OUT = join(import.meta.dirname, "..", "out");
/** probuilds.club/<path> for a community we share the site with; fpc = Fantasy Pro Clubs. */
const COMMUNITY_LINKS = ["fpc"];
const landing = join(OUT, "landing", "index.html");
if (existsSync(landing)) {
  let html = readFileSync(landing, "utf8");
  // The landing's face search lists every face this build has (D-144), from the search data the build wrote.
  const index = join(OUT, "search-index.json");
  if (existsSync(index) && html.includes("/*FACES*/")) {
    const faces = JSON.parse(readFileSync(index, "utf8")).faces.map((f) => ({
      slug: f.href.replace(/^\/faces\//, ""),
      name: f.title,
      kind: f.kindLabel,
      alias: f.name.toLowerCase(),
    }));
    html = html.replace(/\/\*FACES\*\/\[[\s\S]*?\];/, `${JSON.stringify(faces)};`);
  }
  // The build chart shows the site's own builds (lib/landing.ts, written by the build as landing-builds.json): each
  // archetype's top build and its count, and the Finisher's, picked first, in the page before its script runs.
  const builds = join(OUT, "landing-builds.json");
  if (existsSync(builds) && html.includes("/*BUILDS*/")) {
    const data = JSON.parse(readFileSync(builds, "utf8"));
    const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    // The data is the rest of its one line in the landing.
    html = html.replace(/\/\*BUILDS\*\/.*$/m, () => `/*BUILDS*/${JSON.stringify(data).replace(/</g, "\\u003c")};`);
    const first = data[html.match(/aria-checked="true" tabindex="0" data-arch="([a-z-]+)"/)?.[1] ?? "finisher"];
    if (first) {
      html = html
        .replace(/(<span class="chart-cap"[^>]*>)[^<]*(<\/span>)/, (_, a, b) => a + esc(first.cap) + b)
        .replace(/(<span class="caption-hint">)[^<]*(<\/span>)/, (_, a, b) => a + esc(first.hint) + b)
        .replace(/(<span class="pick-count">)[^<]*(<\/span>)/, (_, a, b) => `${a}${first.count} builds${b}`);
    }
    rmSync(builds, { force: true });
  }
  // The preview stays out of search results, as the app's pages do (layout.tsx).
  if (showDrafts(process.env)) html = html.replace("<head>", '<head>\n<meta name="robots" content="noindex">');
  writeFileSync(join(OUT, "index.html"), html);
  // Community links (Chime, 2 Dec): the same landing at its own address, so Web Analytics counts its visits by path.
  // The canonical stays probuilds.club/, so search engines treat it as the home page.
  for (const path of COMMUNITY_LINKS) writeFileSync(join(OUT, `${path}.html`), html);
  for (const f of readdirSync(OUT)) if (f === "index.txt" || /^__next\._(index|full|tree|head)/.test(f)) rmSync(join(OUT, f), { force: true });
  console.log("preview-home: the landing page is the home page");
}
