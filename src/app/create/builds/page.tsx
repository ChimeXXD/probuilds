import type { Metadata } from "next";
import { Suspense } from "react";
import { PlayStyleInfoProvider } from "@/components/builds/PlayStyleInfo";
import { MyBuilds } from "@/components/create/MyBuilds";
import { siteContent } from "@/lib/content/site-content";
import { previewDemo } from "@/lib/create/preview-demo";
import { SHOW_DRAFTS } from "@/lib/drafts";
import { pageMeta } from "@/lib/page-meta";

// Create → My builds (D-146): the builds saved in this browser.
export const metadata: Metadata = pageMeta("My builds", "The FC 27 Pro Clubs builds you saved on this device: change them, share them, or put them on a club page.", undefined, "/create/builds");

export default function MyBuildsPage() {
  const { archetypeFile, playStyles } = siteContent();
  return (
    <PlayStyleInfoProvider infos={playStyles}>
      {/* A build opened from the list is ?b=<id>, read in the browser: the static page is the list's frame. */}
      <Suspense fallback={<main aria-busy="true" className="min-h-[60vh]" />}>
        <MyBuilds file={archetypeFile} preview={SHOW_DRAFTS} demo={previewDemo()} />
      </Suspense>
    </PlayStyleInfoProvider>
  );
}
