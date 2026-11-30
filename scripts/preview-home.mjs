// Runs after every build (postbuild). On the preview (drafts on) the landing page replaces Home at "/" (Chime, 30 Nov:
// "Ditch our previous homepage and replace it with the landing page that we built"). The landing is a self-contained
// page, public/landing/index.html, on the preview branch. probuilds.club (no drafts) keeps its own home.
// Home's app data for "/" is removed too, so a link to "/" from another page loads the landing instead of the old Home.
import { copyFileSync, existsSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { showDrafts } from "../src/lib/drafts.ts";

const OUT = join(import.meta.dirname, "..", "out");
const landing = join(OUT, "landing", "index.html");
if (showDrafts(process.env) && existsSync(landing)) {
  copyFileSync(landing, join(OUT, "index.html"));
  for (const f of readdirSync(OUT)) if (f === "index.txt" || /^__next\._(index|full|tree|head)/.test(f)) rmSync(join(OUT, f), { force: true });
  console.log("preview-home: the landing page is the preview's home");
}
