"use client";

import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";
import type { BuildPreviewView } from "@/lib/build-preview";
import { CLUB_BUILDS_MAX } from "@/lib/create/clubs";
import type { SavedBuild } from "@/lib/create/saved";
import { draftCard, today } from "@/lib/create/views";
import type { ArchetypeFile } from "@/lib/content/types";

// A club page's builds for its owner (D-146): one compact row each (name, positions and line), with Update when the
// build changed in My builds since it was added, and Remove; then the saved builds not on the page, each with Add.
export interface ClubRow {
  card: BuildPreviewView | null;
  update: (() => void) | null;
  remove: () => void;
}

function Row({ card, children }: { card: { title: string; positions: string[]; line: string }; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3 border-b border-system-divider py-3 last:border-0">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="type-label truncate text-text-primary uppercase">{card.title}</span>
        <span className="type-caption truncate text-text-secondary">{[card.positions.join(" "), card.line].filter(Boolean).join(" · ")}</span>
      </div>
      <div className="flex shrink-0 gap-2">{children}</div>
    </li>
  );
}

export function ClubBuildRows({ rows, saved, file, full, busy, onAdd }: { rows: ClubRow[]; saved: SavedBuild[]; file: ArchetypeFile; full: boolean; busy: boolean; onAdd: (id: string) => void }) {
  return (
    <>
      <section aria-labelledby="club-builds" className="flex flex-col gap-2">
        <h3 id="club-builds" className="type-h4 text-text-primary">
          Builds on this page <span className="type-caption text-text-muted">{`${rows.length} of ${CLUB_BUILDS_MAX}`}</span>
        </h3>
        {rows.length === 0 ? (
          <p data-testid="club-no-builds" className="type-body text-text-secondary">
            None yet. Add builds from My builds below.
          </p>
        ) : (
          <ul data-testid="club-builds">
            {rows.map((r, i) => (
              <Row key={i} card={r.card ?? { title: "A build that no longer loads", positions: [], line: "" }}>
                {r.update && (
                  <button type="button" data-testid="club-update-build" disabled={busy} className={buttonClass("secondary", "", "small", "surface")} onClick={r.update}>
                    Update
                  </button>
                )}
                <button type="button" data-testid="club-remove-build" disabled={busy} className={buttonClass("secondary", "", "small", "surface")} onClick={r.remove}>
                  Remove
                </button>
              </Row>
            ))}
          </ul>
        )}
      </section>
      <section aria-labelledby="club-add" className="flex flex-col gap-2">
        <h3 id="club-add" className="type-h4 text-text-primary">
          Add from My builds
        </h3>
        {saved.length === 0 ? (
          <p data-testid="club-nothing-to-add" className="type-body text-text-secondary">
            Nothing to add. Make a build and save it to My builds,{" "}
            <Link href="/create" className="text-text-primary underline underline-offset-4">
              in New build
            </Link>
            .
          </p>
        ) : (
          <ul data-testid="club-add-list">
            {saved.map((s) => (
              <Row key={s.id} card={draftCard(s.draft, file, "", today())}>
                <button type="button" data-testid="club-add-build" disabled={busy || full} className={buttonClass("secondary", "", "small", "surface")} onClick={() => onAdd(s.id)}>
                  Add
                </button>
              </Row>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
