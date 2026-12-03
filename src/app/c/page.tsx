import type { Metadata } from "next";
import { PlayStyleInfoProvider } from "@/components/builds/PlayStyleInfo";
import { ClubRoute } from "@/components/create/ClubRoute";
import { siteContent } from "@/lib/content/site-content";
import { previewDemo } from "@/lib/create/preview-demo";
import { SHOW_DRAFTS } from "@/lib/drafts";
import { pageMeta } from "@/lib/page-meta";

// A club's private page, probuilds.club/c/<slug> and /c/<slug>/<n> (D-146): one static page; public/_redirects
// rewrites /c/* here and the browser loads the page. Never indexed: only people with the link should find it.
export const metadata: Metadata = {
  ...pageMeta("Club page", "A private page of FC 27 Pro Clubs builds, shared with a club's members."),
  robots: { index: false, follow: false },
};

export default function ClubPage() {
  const { archetypeFile, playStyles } = siteContent();
  // A club build is read in the browser, so the page carries every PlayStyle's description (as /b/ does, D-121 (4)).
  return (
    <PlayStyleInfoProvider infos={playStyles}>
      <ClubRoute file={archetypeFile} preview={SHOW_DRAFTS} demo={previewDemo()?.page ?? null} />
    </PlayStyleInfoProvider>
  );
}
