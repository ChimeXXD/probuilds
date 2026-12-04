import type { Metadata } from "next";
import { PlayStyleInfoProvider } from "@/components/builds/PlayStyleInfo";
import { SubmitEditor } from "@/components/submit/SubmitEditor";
import { siteContent } from "@/lib/content/site-content";
import { SHOW_DRAFTS } from "@/lib/drafts";
import { editorPrices, SAMPLE_DRAFT } from "@/lib/submit/editor";
import { pageMeta } from "@/lib/page-meta";

// Submit a build (Figma "Phase 4 · Changelog & Submit": start 400:3219, attributes 399:3121, PlayStyles 406:3024,
// name and share 401:3616, sent for listing 429:5828, and their states; D-85 to D-90, D-99, D-100). Preview only
// The editor opens on Figma's sample build (D-107), and counts AP at each archetype's prices (prices-fc27.json).
export const metadata: Metadata = pageMeta("Create a build", "Make a build for FC 27 Pro Clubs step by step, save it, share it, or put it on your club's private page.", undefined, "/create");

export default function SubmitPage() {
  const { archetypeFile, playStyles, prices } = siteContent();
  // The PlayStyles step lists every PlayStyle, each with an info button (D-121 (4)).
  return (
    <PlayStyleInfoProvider infos={playStyles}>
      <SubmitEditor file={archetypeFile} prices={editorPrices(prices)} initial={SAMPLE_DRAFT} preview={SHOW_DRAFTS} />
    </PlayStyleInfoProvider>
  );
}
