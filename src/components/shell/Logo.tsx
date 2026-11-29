import type { ReactNode } from "react";
import { MARK_FLAG, MARK_SLASH, MARK_VIEWBOX, WORDMARK_SYMBOL, WORDMARK_VIEWBOX } from "@/lib/logo-paths";

// Figma Logo/Lockup (133:17): the mark and the wordmark, in the "On dark" or "On light" colours (Logo collection).
// Sizes are the design's: header 22 px tall on phone and 26 px from tablet (Top bar 205:407); footer 18 px (Footer
// notice 205:434); share cards 14 px (316:888).
// Inline SVG, not <img> (audit #7, #30): it paints with the page's text, and Windows contrast mode recolours it.
// The flag and the wordmark are bg-inverse (cream on dark, dark green on light: the logo's two inks); the slash is
// lime in both. The header and footer draw the wordmark from the page's one copy (ShellSymbols); a share card passes
// its own outline (CardLogo), since "Save images" turns the card alone into a picture and can't reach the page's
// symbols. Kept apart so the outline stays out of the top bar's script.
const SIZES = {
  header: {
    gap: "gap-[5.5px] tablet:gap-[6.5px]",
    mark: "h-[22px] w-[22.9167px] tablet:h-[26px] tablet:w-[27.0833px]",
    // Under 340 px (a 320 px phone) the mark stands alone: the wordmark left 8 px before the season chip (audit #34).
    word: "h-[14.1604px] w-[100.708px] max-[339px]:hidden tablet:h-[16.7351px] tablet:w-[119.019px]",
  },
  footer: { gap: "gap-[4.5px]", mark: "h-[18px] w-[18.75px]", word: "h-[11.5858px] w-[82.3977px]" },
  // The share cards' corner (316:888): 14 px tall, 82 px wide.
  card: { gap: "gap-[3.5px]", mark: "h-[14px] w-[14.5833px]", word: "h-[9.0115px] w-[64.0871px]" },
} as const;

export function Logo({ size, wordmark }: { size: keyof typeof SIZES; wordmark?: ReactNode }) {
  const s = SIZES[size];
  return (
    <span className={`flex items-center text-bg-inverse ${s.gap}`}>
      <svg viewBox={MARK_VIEWBOX} aria-hidden="true" focusable="false" className={`block shrink-0 ${s.mark}`}>
        <path d={MARK_FLAG} fill="currentColor" />
        <path d={MARK_SLASH} className="fill-accent-fill" />
      </svg>
      <svg viewBox={WORDMARK_VIEWBOX} aria-hidden="true" focusable="false" className={`block shrink-0 ${s.word}`}>
        {wordmark ?? <use href={`#${WORDMARK_SYMBOL}`} fill="currentColor" />}
      </svg>
    </span>
  );
}
