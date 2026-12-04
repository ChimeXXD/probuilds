import type { Metadata } from "next";
import { RequestFace } from "@/components/faces/RequestFace";
import { SHOW_DRAFTS } from "@/lib/drafts";
import { pageMeta } from "@/lib/page-meta";

// Request a face, Submit's second tab (D-121 (5); Figma "Phase 4 · Changelog & Submit": 402:3451 / 418:9607 / 418:9742
// and its states; D-83, D-84, D-96). On both builds since the Supabase project exists (2 Dec); its links show where
// REQUESTS_ON. With no project the preview shows Figma's sample list (D-107).
export const metadata: Metadata = pageMeta("Request a face", "Ask for the face you want made next, and vote for other players' requests.", undefined, "/faces/request");

export default function RequestFacePage() {
  return <RequestFace preview={SHOW_DRAFTS} />;
}
