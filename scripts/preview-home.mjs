// Runs after every build (postbuild). The landing page replaces Home at "/" (Chime, 30 Nov: "Ditch our previous homepage
// and replace it with the landing page that we built"), on the preview and, since launch (D-144), on probuilds.club.
// The landing is a self-contained page, public/landing/index.html.
// Home's app data for "/" is removed too, so a link to "/" from another page loads the landing instead of the old Home.
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { showDrafts } from "../src/lib/drafts.ts";

const OUT = join(import.meta.dirname, "..", "out");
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
  // The preview stays out of search results, as the app's pages do (layout.tsx).
  if (showDrafts(process.env)) html = html.replace("<head>", '<head>\n<meta name="robots" content="noindex">');
  writeFileSync(join(OUT, "index.html"), html);
  for (const f of readdirSync(OUT)) if (f === "index.txt" || /^__next\._(index|full|tree|head)/.test(f)) rmSync(join(OUT, f), { force: true });
  console.log("preview-home: the landing page is the home page");
}
