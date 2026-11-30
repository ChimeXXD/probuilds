import type { Metadata } from "next";
import { BuildsView } from "@/components/builds/BuildsView";
import { PlayStyleInfoProvider } from "@/components/builds/PlayStyleInfo";
import { archetypeViews } from "@/lib/builds";
import { infosFor } from "@/lib/content/playstyles";
import { siteContent } from "@/lib/content/site-content";
import { pageMeta } from "@/lib/page-meta";
import { PageGround } from "@/components/ui/PageGround";

export const metadata: Metadata = pageMeta("Builds", "Meta builds for all 13 FC 27 Pro Clubs archetypes: one card per build, each with its season and source.");

// The archetype picker (Figma 241:556 / 279:1399 / 276:1073; D-57, D-60). Preview only for now (D-105); its emblems
// ship since D-106. Rename this file to page.tsx to put the page on probuilds.club.
export default function BuildsPage() {
  const { archetypeFile, playStyles } = siteContent();
  const archetypes = archetypeViews(archetypeFile);
  // Every signature (PlayStyle) and specialization (PlayStyle+) badge opens what it does (D-121 (4)).
  const uses = archetypes.flatMap((a) => [
    ...a.signature.map((p) => ({ name: p.name, tier: "playStyle" as const })),
    ...a.specializations.map((s) => ({ name: s.plus.name, tier: "plus" as const })),
  ]);
  return (
    <PlayStyleInfoProvider infos={infosFor(playStyles, uses)}>
      <PageGround />
      <BuildsView archetypes={archetypes} />
    </PlayStyleInfoProvider>
  );
}
