"use client";

import Link from "next/link";
import { Icon } from "@/components/shell/Icon";
import { Emblem } from "@/components/builds/Emblem";
import { ButtonLabel, buttonClass } from "@/components/ui/Button";
import type { ArchetypeFile } from "@/lib/content/types";
import type { SavedBuild } from "@/lib/create/saved";
import { draftCard, today } from "@/lib/create/views";

// Add a build to a club page (D-147, Chime: "click Add a New Build, and it should start adding the build"): first
// Make a new build, which opens the builder for this club (/create?club=<id>) and comes back here with the build
// on the page; then the owner's saved builds not on the page yet, each with Add.
export function ClubAddPanel({
  file,
  clubId,
  clubName,
  saved,
  full,
  busy,
  onAdd,
  onClose,
}: {
  file: ArchetypeFile;
  clubId: string;
  clubName: string;
  saved: SavedBuild[];
  full: boolean;
  busy: boolean;
  onAdd: (savedId: string) => void;
  onClose?: () => void;
}) {
  return (
    <section id="club-add" aria-labelledby="club-add-title" data-testid="club-add-panel" className="flex scroll-mt-24 flex-col gap-5 rounded-xl border border-border-subtle bg-bg-surface p-5 tablet:p-8">
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 id="club-add-title" className="type-h3 text-text-primary">
            Add a build
          </h2>
          <p className="type-body text-text-secondary">{full ? "This page is full: 20 builds. Remove one to add another." : `Make one for ${clubName}, or pick one you saved.`}</p>
        </div>
        {onClose && (
          <button type="button" aria-label="Close" data-testid="club-add-close" className="tap-target flex size-9 shrink-0 items-center justify-center rounded-full text-text-secondary hover:bg-hover-fill" onClick={onClose}>
            <Icon name="close" size={20} />
          </button>
        )}
      </div>
      {!full && (
        <Link href={`/create?club=${clubId}`} data-testid="club-new-build" className={buttonClass("primary", "w-full tablet:w-80")}>
          <ButtonLabel icon="plus" iconSide="left">
            Make a new build
          </ButtonLabel>
        </Link>
      )}
      <div className="flex flex-col gap-2">
        <h3 className="type-label text-text-primary">From My builds</h3>
        {saved.length === 0 ? (
          <p data-testid="club-nothing-to-add" className="type-body text-text-secondary">
            Nothing saved here yet. Builds you save in the builder show up here.
          </p>
        ) : (
          <ul data-testid="club-add-list" className="flex flex-col">
            {saved.map((s) => {
              const card = draftCard(s.draft, file, "", today());
              return (
                <li key={s.id} className="flex items-center gap-3 border-b border-system-divider py-3 last:border-0">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-bg-raised">
                    <Emblem id={s.draft.archetype} className="size-6" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="type-label truncate text-text-primary uppercase">{card.title}</span>
                    <span className="type-caption truncate text-text-secondary">{[card.positions.join(" "), card.line].filter(Boolean).join(" · ")}</span>
                  </div>
                  <button type="button" data-testid="club-add-build" disabled={busy || full} className={buttonClass("secondary", "shrink-0", "small", "surface")} onClick={() => onAdd(s.id)}>
                    Add
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
