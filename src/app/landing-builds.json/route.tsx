import { siteContent } from "@/lib/content/site-content";
import { landingBuilds } from "@/lib/landing";

// The landing's build chart data (lib/landing.ts), written once at build time; scripts/preview-home.mjs puts it into
// the landing page and removes this file. A .tsx route so both builds' page extensions pick it up.
export const dynamic = "force-static";

export function GET() {
  return Response.json(landingBuilds(siteContent()));
}
