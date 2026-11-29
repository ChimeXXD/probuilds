import { SITE_PREVIEW } from "@/lib/link-preview";
import { previewResponse } from "@/lib/og/preview-image";

// The site's own link preview, /og/site.png (audit #4): what a chat shows for a page without an image of its own.
// On probuilds.club as well as the preview, since the shared layout points every page at it.
export const dynamic = "force-static";

export function GET() {
  return previewResponse(SITE_PREVIEW);
}
