// Page-weight budget on the built site (out/), A-06. Adapted from Sinima's (Sinima D-21).
// For each budgeted page: gzip the HTML and every local script and stylesheet it references
// (script src, stylesheet and preload links), then compare with the limits below.
// Gzip size approximates what a host sends; real transfer adds headers and may use brotli.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const OUT = join(import.meta.dirname, "..", "out");
const KB = 1024;

const BUDGET = {
  // Each page built so far. Add each new route here as it is built (CLAUDE.md layout), with any data
  // file it fetches (a fetched file is not referenced in the HTML, so it must be listed to be counted).
  pages: ["index.html", "404.html"].map((html) => ({ html, data: [] })),
  // Limits in gzipped KB (A-13). The empty scaffold measured 131.6 KB JS and 135.7 KB total on
  // 20 Nov 2026 (Next.js and React alone). The allowance covers our components, step ticks, motion,
  // fonts and a long recipe's HTML; Sinima held a richer app to about the same numbers. Total raised 220 → 235 on
  // 28 Nov 2026 for the animation layer (D-119, Chime's call): the full app measured 219.6 KB before motion, most of
  // it the four Barlow files (62 KB) and Next/React. The JS limit is unchanged. Raised 235 → 240 on 29 Nov 2026 for
  // the audit's fixes on every page (D-134, Chime's call): descriptions and link previews, icons, the inline logo and
  // shell icons, the skip link.
  jsKb: 165,
  totalKb: 240,
};

const gz = (path) => gzipSync(readFileSync(path), { level: 9 }).length;

function measure({ html: page, data }) {
  const htmlPath = join(OUT, page);
  const html = readFileSync(htmlPath, "utf8");
  const refs = new Set();
  for (const m of html.matchAll(/<script[^>]+src="([^"]+)"[^>]*>/g)) {
    if (/\bnomodule\b/i.test(m[0])) continue; // legacy polyfills: modern browsers never fetch them
    refs.add(m[1]);
  }
  for (const m of html.matchAll(/<link[^>]+href="([^"]+)"[^>]*>/g)) {
    if (/rel="(stylesheet|preload|modulepreload)"/.test(m[0])) refs.add(m[1]);
  }
  let js = 0;
  let css = 0;
  let other = 0;
  for (const ref of refs) {
    if (/^(https?:)?\/\//.test(ref)) continue; // third-party: none expected
    const file = join(OUT, decodeURIComponent(ref.split(/[?#]/)[0]));
    if (!existsSync(file)) {
      // Skipping it would under-count and let an over-budget page pass.
      throw new Error(`${page} references ${ref}, which is not in out/`);
    }
    const size = gz(file);
    if (file.endsWith(".js")) js += size;
    else if (file.endsWith(".css")) css += size;
    else other += size;
  }
  for (const file of data) other += gz(join(OUT, file));
  const htmlSize = gz(htmlPath);
  return { page, html: htmlSize, js, css, other, total: htmlSize + js + css + other };
}

if (!existsSync(OUT)) {
  console.error("check-budget: out/ not found. Run `npm run build` first.");
  process.exit(1);
}

const kb = (n) => (n / KB).toFixed(1).padStart(7);
let failed = false;
console.log("page                     html      js     css   other   total  (gzipped KB)");
for (const page of BUDGET.pages) {
  const r = measure(page);
  console.log(`${r.page.padEnd(20)} ${kb(r.html)} ${kb(r.js)} ${kb(r.css)} ${kb(r.other)} ${kb(r.total)}`);
  if (r.js > BUDGET.jsKb * KB) {
    console.error(`  OVER: JS ${kb(r.js).trim()} KB > ${BUDGET.jsKb} KB`);
    failed = true;
  }
  if (r.total > BUDGET.totalKb * KB) {
    console.error(`  OVER: total ${kb(r.total).trim()} KB > ${BUDGET.totalKb} KB`);
    failed = true;
  }
}
console.log(`budget: JS <= ${BUDGET.jsKb} KB, total <= ${BUDGET.totalKb} KB per page`);
process.exit(failed ? 1 : 0);
