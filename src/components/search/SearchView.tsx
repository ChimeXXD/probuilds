"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { FaceCard } from "@/components/faces/FaceCard";
import { FaceSearch } from "@/components/faces/FaceSearch";
import { buttonClass } from "@/components/ui/Button";
import { BuildPreviewCard } from "@/components/ui/BuildPreviewCard";
import { SmallChip } from "@/components/ui/SmallChip";
import { QUERY_MAX, resultsLine, type SearchIndex, searchResults } from "@/lib/search";

// Figma "Search results (Should)" (phone 376:2282, tablet 376:2393, desktop 376:2491; D-80 (3)): "Search" (H1), the
// search field (filled: the query and Clear; 560 px from tablet), "N results for “query”" (caption, muted), then the
// Faces and Builds groups, each "Faces" (H3) with its count (Label/Default, muted) and its cards: faces in the
// library's columns (two, three, four since D-135) and builds in Home's (one, two, three), 24 px apart. Content 16 px from the top
// bar, 24 px between blocks. The query lives in the address (?q=), so results survive a reload and can be shared.
// Empty and nothing-found (audit #9, D-134; no Figma frame yet, built first and mirrored to Figma after): empty offers
// a few names and archetypes to try and the two libraries; nothing found says so, then the two libraries and Request
// a face. TODO(Chime): the wording of both.
/** `requests`: Request a face is on (REQUESTS_ON, D-144); off, "nothing found" doesn't offer it. */
export function SearchView({ index, requests = true }: { index: SearchIndex; requests?: boolean }) {
  const [query, setQuery] = useState("");
  // Whether the address's query has been read: until then the empty state would flash before a shared search's results.
  const [read, setRead] = useState(false);

  useEffect(() => {
    // The static page can't know the address's query; read it once in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuery((new URLSearchParams(window.location.search).get("q") ?? "").slice(0, QUERY_MAX));
    setRead(true);
  }, []);

  const change = (value: string) => {
    setQuery(value);
    const url = new URL(window.location.href);
    if (value.trim()) url.searchParams.set("q", value);
    else url.searchParams.delete("q");
    window.history.replaceState(null, "", url);
  };

  const results = searchResults(index, query);
  const searched = query.trim() !== "";
  return (
    <main className="flex flex-col gap-6 px-5 pt-4 pb-12 tablet:px-10 desktop:mx-auto desktop:w-full desktop:max-w-(--layout-content-max) desktop:px-0">
      <h1 className="type-h1 text-text-primary uppercase">Search</h1>
      <FaceSearch value={query} onChange={change} placeholder="Search faces and builds" width="tablet:w-[560px]" />
      {searched && (
        <p data-testid="search-count" role="status" className="type-caption text-text-muted [overflow-wrap:anywhere]">
          {resultsLine(results, query)}
        </p>
      )}
      {read && !searched && <Suggestions suggestions={index.suggestions} onPick={change} />}
      {searched && results.faces.length + results.builds.length === 0 && <NothingFound requests={requests} />}
      {results.faces.length > 0 && (
        <Group id="search-faces" title="Faces" count={results.faces.length}>
          <ul className="grid grid-cols-2 gap-6 tablet:grid-cols-3 desktop:grid-cols-4">
            {results.faces.map((face, i) => (
              <FaceCard key={face.id} card={face} place={i + 1} heading="h3" />
            ))}
          </ul>
        </Group>
      )}
      {results.builds.length > 0 && (
        <Group id="search-builds" title="Builds" count={results.builds.length}>
          <ul className="grid grid-cols-1 items-start gap-6 tablet:grid-cols-2 desktop:grid-cols-3">
            {results.builds.map((build, i) => (
              <li key={build.href} className="flex flex-col gap-2">
                {/* Found through a face (combined audit, 4 Dec: "ronaldo" found "Meta Winger Spark build" with no word why). */}
                {build.via && <p className="type-caption text-text-muted">{`The build for ${build.via}`}</p>}
                <BuildPreviewCard build={build} testId={`build-preview-${i + 1}`} />
              </li>
            ))}
          </ul>
        </Group>
      )}
    </main>
  );
}

const LIBRARIES = [
  { href: "/faces", label: "Browse faces" },
  { href: "/builds", label: "Browse builds" },
];

function Suggestions({ suggestions, onPick }: { suggestions: string[]; onPick: (query: string) => void }) {
  return (
    <section data-testid="search-empty" aria-labelledby="search-try" className="flex flex-col gap-3">
      <h2 id="search-try" className="type-label text-text-secondary">
        Try a name, an archetype or a position
      </h2>
      <div className="flex flex-wrap gap-2">
        {suggestions.map((s) => (
          <SmallChip key={s} label={s} pressed={false} onPress={() => onPick(s)} />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-3">
        {LIBRARIES.map((l) => (
          <Link key={l.href} href={l.href} className={buttonClass("secondary", "", "medium")}>
            {l.label}
          </Link>
        ))}
      </div>
    </section>
  );
}

function NothingFound({ requests }: { requests: boolean }) {
  return (
    <section data-testid="search-none" className="flex flex-col gap-4">
      <p className="type-body text-text-secondary">Check the spelling, or try a name, an archetype or a position.</p>
      <div className="flex flex-wrap gap-3">
        {[...LIBRARIES, ...(requests ? [{ href: "/faces/request", label: "Request a face" }] : [])].map((l) => (
          <Link key={l.href} href={l.href} className={buttonClass("secondary", "", "medium")}>
            {l.label}
          </Link>
        ))}
      </div>
    </section>
  );
}

function Group({ id, title, count, children }: { id: string; title: string; count: number; children: ReactNode }) {
  return (
    <section data-testid={id} aria-labelledby={`${id}-title`} className="flex flex-col gap-3">
      <div className="flex items-baseline gap-2">
        <h2 id={`${id}-title`} className="type-h3 text-text-primary">
          {title}
        </h2>
        <span className="type-label text-text-muted">{count}</span>
      </div>
      {children}
    </section>
  );
}
