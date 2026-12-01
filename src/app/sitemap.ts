import type { MetadataRoute } from "next";
import { pageBuilds } from "@/lib/build-page";
import { siteContent } from "@/lib/content/site-content";
import { REQUESTS_ON } from "@/lib/drafts";
import { siteOrigin } from "@/lib/link-preview";

// /sitemap.xml (audit #19): every page this build has, so a search engine finds the archetype and build pages the
// Builds rail used to reach only by script. probuilds.club lists its own pages; the preview also lists its preview-only
// ones (its noindex tag keeps it out of search).
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteOrigin(process.env);
  const { faces, builds, archetypeFile } = siteContent();
  // Faces, Builds and Submit are on probuilds.club since D-144; Request a face waits on its database (REQUESTS_ON).
  const paths = [
    "/",
    "/changelog",
    "/about",
    "/takedown",
    "/faces",
    ...faces.map((f) => `/faces/${f.slug}`),
    "/builds",
    ...archetypeFile.archetypes.map((a) => `/builds/${a.id}`),
    ...pageBuilds(builds).map((b) => `/builds/${b.archetype}/${b.build}`),
    "/submit",
  ];
  if (REQUESTS_ON) paths.push("/submit/request");
  return paths.map((path) => ({ url: `${origin}${path}` }));
}
