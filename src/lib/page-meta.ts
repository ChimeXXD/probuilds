// Each page's description and link preview (audit #4, 29 Nov): a page pasted into WhatsApp or X shows its title, a
// line and a picture instead of a bare link. Next replaces the layout's openGraph and twitter objects with a page's
// own rather than merging them, so each page sets all three here. Wording drafted for Chime (D-134).
import type { Metadata } from "next";
import { PREVIEW_SIZE, sitePreviewPath } from "./link-preview.ts";
import { SITE_NAME } from "./site.ts";

export const SITE_DESCRIPTION =
  "Lookalike and era faces for EA SPORTS FC 27 Pro Clubs, each a step-by-step recipe with a build to match, and meta builds for all 13 archetypes. Always free.";

/** "Faces · ProBuilds", its description, and the site image unless the page has its own. */
export function pageMeta(
  title: string | null,
  description: string,
  image: { url: string; alt: string } = { url: sitePreviewPath, alt: `${SITE_NAME}: look like a legend, play like one` },
): Metadata {
  const full = title ? `${title} · ${SITE_NAME}` : SITE_NAME;
  return {
    title: full,
    description,
    openGraph: {
      title: full,
      description,
      siteName: SITE_NAME,
      type: "website",
      images: [{ url: image.url, width: PREVIEW_SIZE.width, height: PREVIEW_SIZE.height, alt: image.alt }],
    },
    twitter: { card: "summary_large_image", title: full, description, images: [image.url] },
  };
}
