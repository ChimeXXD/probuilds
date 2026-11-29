import type { MetadataRoute } from "next";
import { pageBuilds } from "@/lib/build-page";
import { siteContent } from "@/lib/content/site-content";
import { SHOW_DRAFTS } from "@/lib/drafts";
import { siteOrigin } from "@/lib/link-preview";

// /sitemap.xml (audit #19): every page this build has, so a search engine finds the archetype and build pages the
// Builds rail used to reach only by script. probuilds.club lists its own pages; the preview also lists its preview-only
// ones (its noindex tag keeps it out of search).
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteOrigin(process.env);
  const paths = ["/", "/changelog", "/about", "/takedown"];
  if (SHOW_DRAFTS) {
    const { faces, builds, archetypeFile } = siteContent();
    paths.push(
      "/faces",
      ...faces.map((f) => `/faces/${f.slug}`),
      "/builds",
      ...archetypeFile.archetypes.map((a) => `/builds/${a.id}`),
      ...pageBuilds(builds).map((b) => `/builds/${b.archetype}/${b.build}`),
      "/submit",
      "/submit/request",
    );
  }
  return paths.map((path) => ({ url: `${origin}${path}` }));
}
