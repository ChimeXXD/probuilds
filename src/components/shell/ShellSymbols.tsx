import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SHELL_ICONS, shellSymbolId } from "@/lib/icons";
import { WORDMARK, WORDMARK_SYMBOL, WORDMARK_VIEWBOX } from "@/lib/logo-paths";

// The page's own copy of what the frame draws on every page (audit #7): the wordmark and the top bar's and bottom nav's
// icons, as <symbol>s the Logo and Icon <use>. Read from the built sprite (scripts/build-sprites.mjs) at build time,
// renamed so they can't clash with the sprite's ids. Rendered once, on the server, at the top of <body>.
const sprite = readFileSync(join(process.cwd(), "public", "icons", "sprite.svg"), "utf8");
const symbols = SHELL_ICONS.map((name) => {
  const symbol = sprite.match(new RegExp(`<symbol id="${name}"[\\s\\S]*?</symbol>`))?.[0];
  if (!symbol) throw new Error(`ShellSymbols: no "${name}" in public/icons/sprite.svg (npm run sprites)`);
  return symbol.replace(`id="${name}"`, `id="${shellSymbolId(name)}"`);
}).join("");

export function ShellSymbols() {
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" className="absolute">
      <symbol id={WORDMARK_SYMBOL} viewBox={WORDMARK_VIEWBOX}>
        <path d={WORDMARK} />
      </symbol>
      {/* Our own sprite file, built from the Figma icons: no user input. */}
      <g dangerouslySetInnerHTML={{ __html: symbols }} />
    </svg>
  );
}
