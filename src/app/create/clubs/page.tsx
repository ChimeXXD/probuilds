import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClubPages } from "@/components/create/ClubPages";
import { siteContent } from "@/lib/content/site-content";
import { CLUBS_ON, SHOW_DRAFTS } from "@/lib/drafts";
import { pageMeta } from "@/lib/page-meta";

// Create → Club pages (D-146): a club owner's private pages of builds. Needs the database (or the preview's stand-in).
export const metadata: Metadata = pageMeta("Club pages", "Private pages of FC 27 Pro Clubs builds for your club. Only people with the link can open them.");

export default function ClubPagesPage() {
  if (!CLUBS_ON) notFound();
  return <ClubPages file={siteContent().archetypeFile} preview={SHOW_DRAFTS} />;
}
