// Runs after every build (postbuild). The landing page replaces Home at "/" (Chime, 30 Nov: "Ditch our previous homepage
// and replace it with the landing page that we built"), on the preview and, since launch (D-144), on probuilds.club.
// The landing is a self-contained page, public/landing/index.html.
// Home's app data for "/" is removed too, so a link to "/" from another page loads the landing instead of the old Home.
import { copyFileSync, existsSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";

const OUT = join(import.meta.dirname, "..", "out");
const landing = join(OUT, "landing", "index.html");
if (existsSync(landing)) {
  copyFileSync(landing, join(OUT, "index.html"));
  for (const f of readdirSync(OUT)) if (f === "index.txt" || /^__next\._(index|full|tree|head)/.test(f)) rmSync(join(OUT, f), { force: true });
  console.log("preview-home: the landing page is the home page");
}
