import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { PlayStyleInfoProvider } from "@/components/builds/PlayStyleInfo";
import { SearchView } from "@/components/search/SearchView";
import { infosFor, plusUses } from "@/lib/content/playstyles";
import { siteContent } from "@/lib/content/site-content";
import { REQUESTS_ON } from "@/lib/drafts";
import { searchIndex } from "@/lib/search";
import { pageMeta } from "@/lib/page-meta";

export const metadata: Metadata = pageMeta("Search", "Search ProBuilds' faces, builds and archetypes.", undefined, "/search");

// Search results (Figma 376:2282 / 376:2393 / 376:2491; D-80 (3), a Should), opened from the top bar's search button.
// Preview only (D-105) while the faces and builds it searches are Figma's samples (D-107): rename this file to
// page.tsx to put it on probuilds.club. Everything searched is in the page; the search runs in the browser.
const publicDir = join(process.cwd(), "public");

export default function SearchPage() {
  const index = searchIndex(siteContent(), (file) => existsSync(join(publicDir, file)));
  // The found builds' PlayStyle+ badges open what each does (D-121 (4)).
  return (
    <PlayStyleInfoProvider infos={infosFor(siteContent().playStyles, plusUses(index.builds))}>
      <SearchView index={index} requests={REQUESTS_ON} />
      {/* Search runs in the browser (audit #31): without JavaScript, say so and point to the two libraries.
          TODO(Chime): this line's wording is drafted, not yet in D-134's list for your OK. */}
      <noscript>
        <p className="type-body px-5 pb-12 text-text-secondary tablet:px-10 desktop:mx-auto desktop:max-w-(--layout-content-max) desktop:px-0">
          {/* Plain links: this shows only without JavaScript, where Link can't route. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          Search needs JavaScript. You can still browse <a href="/faces" className="text-accent-text underline">faces</a> and{" "}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/builds" className="text-accent-text underline">builds</a>.
        </p>
      </noscript>
    </PlayStyleInfoProvider>
  );
}
