// The preview's demo (D-148), made once per build from the site's content; null on the live site.
import { siteContent } from "../content/site-content.ts";
import { SHOW_DRAFTS } from "../drafts.ts";
import { type Demo, makeDemo } from "./demo.ts";

export function previewDemo(): Demo | null {
  if (!SHOW_DRAFTS) return null;
  const { builds, archetypeFile } = siteContent();
  return makeDemo(builds, archetypeFile, new Date().toISOString().slice(0, 10));
}
