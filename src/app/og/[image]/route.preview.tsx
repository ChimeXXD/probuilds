import { siteContent } from "@/lib/content/site-content";
import { buildPreview, buildPreviewPath, SHARED_PREVIEW, sharedPreviewPath } from "@/lib/link-preview";
import { previewResponse } from "@/lib/og/preview-image";

// The link preview images (Figma 319:885, D-64 (3), D-99 (2)), written into the static export as /og/<name>.png: one
// per build page, and one generic image for shared builds. Preview only, like the pages that use them (D-105). The
// drawing is shared with the site's default image (lib/og/preview-image.tsx).
export const dynamic = "force-static";
export const dynamicParams = false;

const fileName = (path: string) => path.slice(path.lastIndexOf("/") + 1);

export function generateStaticParams() {
  return [...siteContent().builds.map((b) => ({ image: fileName(buildPreviewPath(b)) })), { image: fileName(sharedPreviewPath) }];
}

export async function GET(_request: Request, { params }: { params: Promise<{ image: string }> }) {
  const { image } = await params;
  const build = siteContent().builds.find((b) => fileName(buildPreviewPath(b)) === image);
  return previewResponse(build ? buildPreview(build) : SHARED_PREVIEW);
}
