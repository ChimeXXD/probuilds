import type { Content } from "@/lib/content/load";

// The builds these unit tests were written about: Figma's samples, the 2008 Winger draft and Leski's first two drafts.
// Builds read from creators' videos keep arriving in content/builds (D-135), so tests that pin exact lists, orders or
// counts look at this set; the rules themselves are also checked over all the content (archetype-page, build-page,
// search, home tests).
export const SAMPLE_BUILD_IDS = new Set(["meta-finisher", "tall-finisher", "quick-finisher", "spark-2008-winger", "finisher-leski", "maestro-leski"]);

/** The content with only the sample builds, for assertions that pin exact lists. */
export const sampleOnly = (content: Content): Content => ({ ...content, builds: content.builds.filter((b) => SAMPLE_BUILD_IDS.has(b.id)) });
