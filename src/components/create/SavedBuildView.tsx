"use client";

import Link from "next/link";
import { useState } from "react";
import { BuildPageView } from "@/components/builds/BuildPageView";
import { buttonClass } from "@/components/ui/Button";
import type { ArchetypeFile } from "@/lib/content/types";
import type { OwnedClub } from "@/lib/create/owned";
import type { SavedBuild } from "@/lib/create/saved";
import { draftDocument, today } from "@/lib/create/views";
import { asSharedBuild, sharedBuildPageView } from "@/lib/shared-build";
import { AskButton } from "./ClubForm";
import { type SavedActions, SavedMenu, savedDay } from "./SavedRow";
import { SavedShare } from "./SavedShare";
import { photoPicture } from "@/lib/create/photo";

// A build in My builds, opened (Chime, 3 Dec: tapping a saved build "takes me to new build"): the Build page as any
// build has it (face, key stats, level switch, details, attributes), tagged "My build" with when it was saved, and
// its own actions under the name: Share build (lime, the Share build sheet), Edit in the builder, then Add to a club
// page, Duplicate and Delete. The breadcrumb goes back to My builds.
export function SavedBuildView({ saved, file, preview, clubs, actions }: { saved: SavedBuild; file: ArchetypeFile; preview: boolean; clubs: OwnedClub[]; actions: SavedActions }) {
  const [toClub, setToClub] = useState(false);
  const { document, ok } = draftDocument(saved.draft, file, today());
  const build = ok ? asSharedBuild(document, file) : null;
  const edit = `/create?edit=${saved.id}`;

  if (!build)
    return (
      <main data-testid="saved-view-broken" className="mx-auto flex w-full max-w-160 flex-col items-start gap-4 px-5 pt-10 pb-16 tablet:px-10">
        <Link href="/create/builds" className="type-label text-text-secondary underline-offset-4 hover:underline">
          My builds
        </Link>
        <h1 className="type-h2 text-text-primary uppercase">{saved.draft.title || "This build"}</h1>
        <p className="type-body text-text-secondary">Something in this build needs a fix before it can be shown or shared. Open it in the builder to check it.</p>
        <Link href={edit} className={buttonClass("primary")}>
          Edit in the builder
        </Link>
      </main>
    );

  const base = sharedBuildPageView(build, file.sources, saved.id);
  const view = {
    ...base,
    picture: photoPicture(saved.draft.photo, saved.draft.title) ?? base.picture,
    shared: { tag: "My build", line: `Saved ${savedDay(saved.savedAt)} · kept on this device`, makeYourOwn: { label: "Edit in the builder", href: edit } },
    uncheckedNote: null,
    credit: base.credit?.replace(/ · shared from Create$/, "") ?? null,
  };
  const small = buttonClass("secondary", "min-w-0 px-2", "small");
  return (
    <div data-testid="saved-view">
      <BuildPageView
        view={view}
        slots={{
          back: { href: "/create/builds", label: "My builds" },
          share: <SavedShare saved={saved} file={file} preview={preview} variant="button" />,
          extra: (
            <div className="flex flex-col gap-2">
              <div className="grid grid-cols-3 gap-2">
                <button type="button" data-testid="saved-to-club" aria-expanded={toClub} className={`${small} ${toClub ? "bg-action-selected" : ""}`} onClick={() => setToClub((o) => !o)}>
                  To club
                </button>
                <button type="button" data-testid="saved-duplicate" className={small} onClick={actions.onDuplicate}>
                  Duplicate
                </button>
                <AskButton testId="saved-delete" label="Delete" ask="Sure?" className="min-w-0 px-2" onConfirm={actions.onDelete} />
              </div>
              {toClub && (
                <div className="rounded-lg border border-border-subtle bg-bg-surface p-2">
                  <SavedMenu saved={saved} clubs={clubs} actions={actions} close={() => setToClub(false)} start="clubs" />
                </div>
              )}
            </div>
          ),
        }}
      />
    </div>
  );
}
