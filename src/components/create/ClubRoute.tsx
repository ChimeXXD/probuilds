"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BuildPageView } from "@/components/builds/BuildPageView";
import { BuildPreviewCard } from "@/components/ui/BuildPreviewCard";
import { buttonClass } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";
import type { BuildPageView as View } from "@/lib/build-page";
import type { ArchetypeFile } from "@/lib/content/types";
import { type ClubPage, fetchClub } from "@/lib/create/clubs";
import { readSaved, writeSaved } from "@/lib/create/local";
import { clubPath } from "@/lib/create/owned";
import { newSavedId, saveDraft } from "@/lib/create/saved";
import { documentCard, documentDraft } from "@/lib/create/views";
import { asSharedBuild, sharedBuildPageView } from "@/lib/shared-build";
import { SITE_DOMAIN } from "@/lib/site";
import { ClubMissing } from "./ClubMissing";
import { useClubOptions } from "./useClubOptions";

// The members' page behind probuilds.club/c/<slug> (D-146): one static page (public/_redirects rewrites /c/* here)
// that reads the slug in the browser and loads the page from the database. /c/<slug> lists the page's builds as
// build cards, each with Save to My builds; /c/<slug>/<n> opens build n as the Build page, with a "Club build" tag and
// Back to the club page. Kept out of search (noindex, src/app/c/page.tsx). A link that doesn't load (a wrong link,
// a deleted page, or one whose owner made a new link) is "This club link doesn't work".
type State = { kind: "loading" } | { kind: "missing" } | { kind: "list"; page: ClubPage } | { kind: "build"; page: ClubPage; view: View };
let toastSeq = 0;

export function ClubRoute({ file, preview }: { file: ArchetypeFile; preview: boolean }) {
  const options = useClubOptions(preview);
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    if (!options) return;
    let live = true;
    const settle = (next: State) => live && setState(next);
    const where = clubPath(window.location.pathname);
    if (!where) settle({ kind: "missing" });
    else
      fetchClub(where.slug, options)
        .then((page) => {
          if (!page) return settle({ kind: "missing" });
          if (where.index === null) return settle({ kind: "list", page });
          const doc = page.builds[where.index];
          const build = doc ? asSharedBuild(doc, file) : null;
          if (!build) return settle({ kind: "missing" });
          settle({ kind: "build", page, view: clubBuildView(sharedBuildPageView(build, file.sources, "club"), page, where.index) });
        })
        .catch(() => settle({ kind: "missing" }));
    return () => {
      live = false;
    };
  }, [options, file]);

  if (state.kind === "loading") return <main aria-busy="true" className="min-h-[60vh]" />;
  if (state.kind === "missing") return <ClubMissing />;
  if (state.kind === "build") return <BuildPageView view={state.view} />;
  return <ClubList page={state.page} file={file} />;
}

/** The Build page's view for build `index` of a club page: tagged as the club's, with Back to the page. */
function clubBuildView(view: View, page: ClubPage, index: number): View {
  return {
    ...view,
    shared: { tag: "Club build", line: `On ${page.name}'s club page`, makeYourOwn: { label: "Back to the club page", href: `/c/${page.slug}` } },
    uncheckedNote: null,
    credit: view.credit?.replace(/ · shared from Create$/, "") ?? null,
    share: { ...view.share, overview: { ...view.share.overview, link: `${SITE_DOMAIN}/c/${page.slug}/${index + 1}` } },
  };
}

function ClubList({ page, file }: { page: ClubPage; file: ArchetypeFile }) {
  const [toast, setToast] = useState<{ id: number; message: string; tone: "success" | "danger" } | null>(null);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);
  const say = (message: string, tone: "success" | "danger" = "success") => setToast({ id: ++toastSeq, message, tone });
  const keep = (doc: Record<string, unknown>) => {
    const draft = documentDraft(doc, file);
    if (!draft) return say("This build can't be saved. Ask your club for a new one.", "danger");
    const result = saveDraft(readSaved(), draft, { now: new Date().toISOString(), newId: newSavedId });
    if (!result.ok) return say("My builds is full. Delete a build there to save this one.", "danger");
    if (!writeSaved(result.list)) return say("This browser didn't let us save. Private browsing can block it.", "danger");
    say("Saved to My builds. Change it there to make it yours.");
  };

  return (
    <main data-testid="club-page" className="mx-auto flex w-full flex-col gap-6 px-5 pt-10 pb-16 tablet:px-10 tablet:pt-16 tablet:pb-30 desktop:max-w-(--layout-content-max) desktop:px-0">
      <header className="flex max-w-180 flex-col items-start gap-3">
        <span className="type-label pill bg-bg-raised py-[3px] [--pill-h:26px] [--pill-x:10px] text-text-primary">Club page</span>
        <h1 className="type-h1 break-words text-text-primary uppercase">{page.name}</h1>
        {page.note && <p className="type-body-lg whitespace-pre-line text-text-secondary">{page.note}</p>}
        <p className="type-caption text-text-muted">Private: only people with this link can see it. Builds made by players, not checked by ProBuilds.</p>
      </header>
      {page.builds.length === 0 ? (
        <p data-testid="club-page-empty" className="type-body rounded-lg bg-bg-surface p-5 text-text-secondary">
          No builds on this page yet.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-4 tablet:grid-cols-2 desktop:grid-cols-3">
          {page.builds.map((doc, i) => {
            const card = documentCard(doc, file, `/c/${page.slug}/${i + 1}`);
            if (!card) return null;
            return (
              <li key={i} data-testid="club-build" className="flex flex-col gap-2">
                <BuildPreviewCard build={card} testId={`club-build-${i + 1}`} />
                <button type="button" data-testid="club-save-build" className={buttonClass("secondary", "w-full", "small")} onClick={() => keep(doc)}>
                  Save to My builds
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="flex flex-col gap-3 border-t border-system-divider pt-6 tablet:flex-row">
        <Link href="/create/clubs" className={buttonClass("secondary", "w-full tablet:w-auto")}>
          Make a page for your club
        </Link>
      </div>
      <Toast id={toast?.id} message={toast?.message ?? null} tone={toast?.tone} />
    </main>
  );
}
