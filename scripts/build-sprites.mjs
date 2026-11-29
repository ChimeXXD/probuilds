// Builds the two SVG sprites the site draws its icons from (D-128): public/icons/sprite.svg from the Figma icon files
// beside it, and public/art/archetypes/sprite.svg from the 13 emblems. Each file becomes a <symbol> named after it,
// keeping its viewBox, with its one colour turned into currentColor so <Icon> and <Emblem> take the text colour.
// The single files stay: the share sheet's spinner and the 404 art still draw them as masks.
// Run `npm run sprites` after adding or changing an icon; tests/unit/sprites.test.ts fails while a sprite is stale.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(import.meta.dirname, "..", "public");
export const SPRITES = [join(ROOT, "icons"), join(ROOT, "art", "archetypes")];

// Figma writes coordinates to 15 decimal places; two are a hundredth of a unit, under 0.03 px on the largest emblem,
// and the icon sprite drops from 29.6 to about a third of that (audit #7: icons stayed blank on Slow 3G).
// A number written straight against another ("1.2345.678", "1.0001.5") gets a space on that side, since its rounded form
// may lose its "." ("1") and run into its neighbour.
const round = (shapes) =>
  shapes.replace(/-?\d*\.\d{3,}/g, (n, at, all) => {
    const before = /[\d.]/.test(all[at - 1] ?? "") ? " " : "";
    const after = all[at + n.length] === "." ? " " : "";
    return `${before}${Math.round(Number(n) * 100) / 100}${after}`;
  });

/** One Figma export as a <symbol>: its viewBox, its shapes with ids, styles and colours stripped, numbers rounded. */
function symbol(name, svg) {
  const viewBox = svg.match(/<svg[^>]*\sviewBox="([^"]+)"/)?.[1];
  const body = svg.match(/<svg[^>]*>([\s\S]*)<\/svg>/)?.[1];
  if (!viewBox || body === undefined) throw new Error(`${name}.svg: no viewBox or body`);
  const shapes = round(body)
    .replace(/\s(id|style)="[^"]*"/g, "")
    .replace(/\s(fill|stroke)="(?!none)[^"]*"/g, ' $1="currentColor"')
    .replace(/>\s+</g, "><")
    .trim();
  // The file's root fill="none" must carry over: a stroked shape with no fill of its own (the spinner) inherits it,
  // and inside <use> it would otherwise fall back to black and draw as a solid wedge.
  const fill = svg.match(/<svg[^>]*\sfill="none"/) ? ' fill="none"' : "";
  return `<symbol id="${name}" viewBox="${viewBox}"${fill}>${shapes}</symbol>`;
}

/** The sprite for one folder, from every .svg in it but the sprite itself. */
export function sprite(dir) {
  const files = readdirSync(dir).filter((f) => f.endsWith(".svg") && f !== "sprite.svg").sort();
  const symbols = files.map((f) => symbol(f.slice(0, -4), readFileSync(join(dir, f), "utf8")));
  return `<svg xmlns="http://www.w3.org/2000/svg">\n${symbols.join("\n")}\n</svg>\n`;
}

if (fileURLToPath(import.meta.url) === process.argv[1]) {
  for (const dir of SPRITES) writeFileSync(join(dir, "sprite.svg"), sprite(dir));
  console.log("sprites written");
}
