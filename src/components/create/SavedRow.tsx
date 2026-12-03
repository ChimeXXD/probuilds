"use client";

import Link from "next/link";
import { useState } from "react";
import type { ArchetypeFile } from "@/lib/content/types";
import type { OwnedClub } from "@/lib/create/owned";
import type { SavedBuild } from "@/lib/create/saved";
import { draftCard, today } from "@/lib/create/views";
import { BuildRow } from "./BuildRow";
import { ClubCrest } from "./ClubCrest";
import { MENU_ITEM, MenuConfirm, RowMenu } from "./RowMenu";
import { SavedShare } from "./SavedShare";

// One build in My builds (redesigned 3 Dec; Mobbin: NYT's Saved and Rodeo's My Saves, each row with its own share
// and more): the build as a squad row (BuildRow) with when it was saved. Tapping it opens the build's own view
// (/create/builds?b=<id>, SavedBuildView) with Share build; it no longer drops you in the builder. On the row: the
// share icon (the Share build sheet) and More: Open, Edit, Add to club, Duplicate, Delete.
export const savedDay = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
export const savedHref = (id: string) => `/create/builds?b=${id}`;

export interface SavedActions {
  onDuplicate: () => void;
  onDelete: () => void;
  onAddToClub: (club: OwnedClub) => Promise<void>;
}

export function SavedRow({ saved, file, preview, clubs, actions }: { saved: SavedBuild; file: ArchetypeFile; preview: boolean; clubs: OwnedClub[]; actions: SavedActions }) {
  const card = draftCard(saved.draft, file, savedHref(saved.id), today());
  const archetype = file.archetypes.find((a) => a.id === saved.draft.archetype) ?? file.archetypes[0]!;
  return (
    <BuildRow
      card={card}
      archetype={archetype}
      testId="saved-build"
      titleId={`saved-${saved.id}-title`}
      sub={`Saved ${savedDay(saved.savedAt)}`}
      actions={
        <>
          <SavedShare saved={saved} file={file} preview={preview} variant="icon" />
          <RowMenu label="More" testId="saved-more">
            {(close) => <SavedMenu saved={saved} clubs={clubs} actions={actions} close={close} withOpen />}
          </RowMenu>
        </>
      }
    />
  );
}

/** More's items, or the list of this device's club pages after Add to club. */
export function SavedMenu({
  saved,
  clubs,
  actions,
  close,
  withOpen = false,
  start = "main",
}: {
  saved: SavedBuild;
  clubs: OwnedClub[];
  actions: SavedActions;
  close: () => void;
  withOpen?: boolean;
  start?: "main" | "clubs";
}) {
  const [list, setList] = useState<"main" | "clubs">(start);
  const [busy, setBusy] = useState(false);
  if (list === "clubs")
    return (
      <div data-testid="saved-club-list" className="flex flex-col gap-0.5">
        <p className="type-caption px-3 pt-1 pb-2 text-text-secondary">Add to which club page?</p>
        {clubs.length === 0 ? (
          <p className="type-caption px-3 pb-2 text-text-secondary">
            No club pages yet.{" "}
            <Link href="/create/clubs" className="text-text-primary underline underline-offset-4">
              Make one
            </Link>
            , then add this build to it.
          </p>
        ) : (
          clubs.map((c) => (
            <button
              key={c.id}
              type="button"
              role="menuitem"
              data-testid="saved-add-to-club"
              disabled={busy}
              className={MENU_ITEM}
              onClick={async () => {
                setBusy(true);
                await actions.onAddToClub(c);
                setBusy(false);
                close();
              }}
            >
              <ClubCrest name={c.name} logo={c.logo ?? ""} size="small" className="size-8! rounded-sm!" />
              <span className="min-w-0 flex-1 truncate uppercase">{c.name}</span>
            </button>
          ))
        )}
      </div>
    );
  return (
    <>
      {withOpen && (
        <Link href={savedHref(saved.id)} role="menuitem" className={MENU_ITEM}>
          Open
        </Link>
      )}
      <Link href={`/create?edit=${saved.id}`} role="menuitem" data-testid="saved-edit" className={MENU_ITEM}>
        Edit in the builder
      </Link>
      <button type="button" role="menuitem" data-testid="saved-to-club" className={MENU_ITEM} onClick={() => setList("clubs")}>
        Add to a club page
      </button>
      <button
        type="button"
        role="menuitem"
        data-testid="saved-duplicate"
        className={MENU_ITEM}
        onClick={() => {
          close();
          actions.onDuplicate();
        }}
      >
        Duplicate
      </button>
      <MenuConfirm
        testId="saved-delete"
        label="Delete"
        ask="Delete. Sure?"
        onConfirm={() => {
          close();
          actions.onDelete();
        }}
      />
    </>
  );
}
