import type { Metadata } from "next";
import { PlayStyleInfoProvider } from "@/components/builds/PlayStyleInfo";
import { MyBuilds } from "@/components/create/MyBuilds";
import { siteContent } from "@/lib/content/site-content";
import { previewDemo } from "@/lib/create/preview-demo";
import { SHOW_DRAFTS } from "@/lib/drafts";
import { pageMeta } from "@/lib/page-meta";

// Create → My builds (D-146): the builds saved in this browser.
export const metadata: Metadata = pageMeta("My builds", "The FC 27 Pro Clubs builds you saved on this device: change them, share them, or put them on a club page.");

export default function MyBuildsPage() {
  const { archetypeFile, playStyles } = siteContent();
  return (
    <PlayStyleInfoProvider infos={playStyles}>
      <MyBuilds file={archetypeFile} preview={SHOW_DRAFTS} demo={previewDemo()} />
    </PlayStyleInfoProvider>
  );
}
