import type { Metadata } from "next";
import { PlayStyleInfoProvider } from "@/components/builds/PlayStyleInfo";
import { ClubRoute } from "@/components/create/ClubRoute";
import { siteContent } from "@/lib/content/site-content";
import { previewDemo } from "@/lib/create/preview-demo";
import { SHOW_DRAFTS } from "@/lib/drafts";
import { pageMeta } from "@/lib/page-meta";
import { editorPrices } from "@/lib/submit/editor";

// A club's private page, probuilds.club/c/<slug> and /c/<slug>/<n> (D-146): one static page; public/_redirects
// rewrites /c/* here and the browser loads the page. Never indexed: only people with the link should find it.
export const metadata: Metadata = {
  ...pageMeta("Club page", "A private page of FC 27 Pro Clubs builds, shared with a club's members."),
  robots: { index: false, follow: false },
};

export default function ClubPage() {
  const { archetypeFile, playStyles, prices } = siteContent();
  // A club build is read in the browser, so the page carries every PlayStyle's description (as /b/ does, D-121 (4)).
  return (
    <PlayStyleInfoProvider infos={playStyles}>
      {/* The page is drawn in the browser once the club loads, so its icons and emblems waited for their sprite files
          then and painted a moment late (combined audit, 4 Dec). These hidden uses start both files with the page. */}
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <use href="/icons/sprite.svg#plus" />
        <use href="/art/archetypes/sprite.svg#boss" />
      </svg>
      <ClubRoute file={archetypeFile} prices={editorPrices(prices)} preview={SHOW_DRAFTS} demo={previewDemo()} />
    </PlayStyleInfoProvider>
  );
}
