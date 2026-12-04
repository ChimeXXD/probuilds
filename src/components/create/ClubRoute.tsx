"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BuildPageView } from "@/components/builds/BuildPageView";
import { buttonClass } from "@/components/ui/Button";
import type { BuildPageView as View } from "@/lib/build-page";
import type { ArchetypeFile } from "@/lib/content/types";
import { type ClubPage, fetchClub, fetchOwnedClub } from "@/lib/create/clubs";
import type { Demo } from "@/lib/create/demo";
import { refreshDemo } from "@/lib/create/demo-seed";
import { readOwned } from "@/lib/create/local";
import { clubPath, type OwnedClub } from "@/lib/create/owned";
import { asSharedBuild, sharedBuildPageView } from "@/lib/shared-build";
import { SITE_DOMAIN } from "@/lib/site";
import type { EditorPrices } from "@/lib/submit/editor";
import { ClubGuard } from "./ClubGuard";
import { keepClubBuild, SaveToMine } from "./ClubSave";
import { ClubMissing } from "./ClubMissing";
import { ClubOwner } from "./ClubOwner";
import { CLUB_MAIN, ClubBuilds, ClubGround, ClubHeader, PRIVATE_NOTE } from "./ClubView";
import { useClubOptions } from "./useClubOptions";
import { useToast } from "./useToast";
import { photoOf, photoPicture } from "@/lib/create/photo";

// The club page behind probuilds.club/c/<slug> (D-146, D-147): one static page (public/_redirects rewrites /c/* here)
// that reads the slug in the browser. On the device that owns the page (its edit key is in this browser) it opens
// with the owner's tools (ClubOwner); anyone else gets the members' page, each build with Save to My builds.
// /c/<slug>/<n> opens build n as the Build page, with a "Club build" tag and Back to the club page. Kept out of search
// (noindex, src/app/c/page.tsx). A link that doesn't load is "This club link doesn't work".
type State =
  | { kind: "loading" }
  | { kind: "missing" }
  | { kind: "list"; page: ClubPage }
  | { kind: "owner"; page: ClubPage; club: OwnedClub }
  | { kind: "build"; page: ClubPage; view: View };

export function ClubRoute({ file, prices, preview, demo = null }: { file: ArchetypeFile; prices?: EditorPrices; preview: boolean; demo?: Demo | null }) {
  const options = useClubOptions(preview);
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    if (!options) return;
    let live = true;
    const settle = (next: State) => live && setState(next);
    const where = clubPath(window.location.pathname);
    if (!where) return void settle({ kind: "missing" });
    // The preview's demo page, if this browser loaded an older demo, is brought up to date first.
    if (demo) refreshDemo(demo, window.localStorage);
    const club = where.index === null ? readOwned().find((c) => c.slug === where.slug) : undefined;
    // The preview's demo page opens for anyone with its link, loaded or not (D-148).
    const members = () => fetchClub(where.slug, options).then((p) => p ?? (demo && demo.page.slug === where.slug ? demo.page : null));
    const load = club ? fetchOwnedClub(club.id, club.key, options).then((p) => p ?? members()) : members();
    load
      .then((page) => {
        if (!page) return settle({ kind: "missing" });
        if (club && page.slug === where.slug) return settle({ kind: "owner", page, club });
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
  }, [options, file, demo]);

  if (state.kind === "loading") return <main aria-busy="true" className="min-h-[60vh]" />;
  if (state.kind === "missing") return <ClubMissing />;
  if (state.kind === "build")
    // A club's build stays on the page: no Share build (its link and story images would carry it off the page), the
    // breadcrumb goes back to the club, and the page has the club page's screenshot guard.
    return (
      <ClubGuard club={state.page.name}>
        <BuildPageView view={state.view} slots={{ share: null, back: { href: `/c/${state.page.slug}`, label: state.page.name } }} />
      </ClubGuard>
    );
  if (state.kind === "owner" && options) return <ClubOwner initial={state.page} club={state.club} file={file} prices={prices} options={options} preview={preview} />;
  return <ClubMembers page={state.kind === "owner" || state.kind === "list" ? state.page : null} file={file} />;
}

/** The Build page's view for build `index` of a club page: tagged as the club's, with Back to the page. */
function clubBuildView(view: View, page: ClubPage, index: number): View {
  return {
    ...view,
    picture: photoPicture(photoOf(page.builds[index] ?? {}), view.title) ?? view.picture,
    shared: { tag: "Club build", line: `On ${page.name}'s club page`, makeYourOwn: { label: "Back to the club page", href: `/c/${page.slug}` } },
    uncheckedNote: null,
    credit: view.credit?.replace(/ · shared from Create$/, "") ?? null,
    share: { ...view.share, overview: { ...view.share.overview, link: `${SITE_DOMAIN}/c/${page.slug}/${index + 1}` } },
  };
}

function ClubMembers({ page, file }: { page: ClubPage | null; file: ArchetypeFile }) {
  const { say, toast } = useToast();
  if (!page) return <ClubMissing />;
  return (
    <ClubGuard club={page.name}>
      <main data-testid="club-page" className={CLUB_MAIN}>
        <ClubHeader page={page} file={file} />
        {page.builds.length === 0 ? (
          <p data-testid="club-page-empty" className="type-body rounded-lg bg-bg-surface p-5 text-text-secondary">
            No builds on this page yet. Check back soon.
          </p>
        ) : (
          <ClubBuilds page={page} file={file} actions={(i) => <SaveToMine onSave={() => keepClubBuild(page.builds[i]!, file, say)} />} />
        )}
        <footer className="flex flex-col gap-4 border-t border-system-divider pt-6 tablet:flex-row tablet:items-center tablet:justify-between">
          <p className="type-caption max-w-140 text-text-muted">{PRIVATE_NOTE}</p>
          <Link href="/create/clubs" data-testid="make-club-page" className={buttonClass("secondary", "w-full shrink-0 tablet:w-auto")}>
            Make a page for your club
          </Link>
        </footer>
        {toast}
        <ClubGround />
      </main>
    </ClubGuard>
  );
}
