import type { MetadataRoute } from "next";
import { SHOW_DRAFTS } from "@/lib/drafts";
import { siteOrigin } from "@/lib/link-preview";

// /robots.txt (audit #19): open to every crawler, with probuilds.club's sitemap. The preview is kept out of search by
// its noindex tag, not here: X's card crawler obeys robots.txt, and a Disallow would blank its link previews.
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, ...(SHOW_DRAFTS ? {} : { sitemap: `${siteOrigin(process.env)}/sitemap.xml` }) };
}
