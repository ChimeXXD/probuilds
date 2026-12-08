import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { FacesView } from "@/components/faces/FacesView";
import { siteContent } from "@/lib/content/site-content";
import { REQUESTS_ON } from "@/lib/drafts";
import { aToZ, faceCards } from "@/lib/faces";
import { pageMeta } from "@/lib/page-meta";

export const metadata: Metadata = pageMeta("Faces", "Lookalike and era faces for FC 27 Pro Clubs, each a step-by-step recipe with a build to match.");

// The Faces library (Figma 333:1139 / 345:1310 / 345:1391; D-70), on probuilds.club since the faces were published
// (D-143, D-144). Faces are listed A to Z, numbers and "#" first (D-159). A face's picture shows only when its file is in
// public/.
const publicDir = join(process.cwd(), "public");

export default function FacesPage() {
  const cards = aToZ(faceCards(siteContent().faces, (file) => existsSync(join(publicDir, file))));
  return (
    <>
      <FacesView cards={cards} requests={REQUESTS_ON} />
    </>
  );
}
