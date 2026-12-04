"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/shell/Icon";
import { ButtonLabel, buttonClass } from "@/components/ui/Button";
import type { ArchetypeFile } from "@/lib/content/types";
import { CLUB_BUILDS_MAX, type ClubFields, type ClubOptions, type ClubPage, checkFields, deleteClub, newClubLink, setClubLogo, updateClub } from "@/lib/create/clubs";
import { rememberPage } from "@/lib/create/club-owner";
import { type OwnedClub, removeOwned } from "@/lib/create/owned";
import { readOwned, readSaved, writeOwned, writeSaved } from "@/lib/create/local";
import { newSavedId, saveDraft } from "@/lib/create/saved";
import { draftDocument, today } from "@/lib/create/views";
import { type EditorPrices, SAMPLE_DRAFT, type SubmitDraft } from "@/lib/submit/editor";
import { ClubAddPanel } from "./ClubAddPanel";
import { ClubGuard } from "./ClubGuard";
import { keepClubBuild, SaveToMine } from "./ClubSave";
import { MENU_ITEM, MenuConfirm, RowMenu } from "./RowMenu";
import Link from "next/link";
import { ClubForm, type ClubDetails } from "./ClubForm";
import { ClubSettings } from "./ClubSettings";
import { SubmitEditor } from "@/components/submit/SubmitEditor";
import { CLUB_MAIN, ClubBuilds, ClubGround, ClubHeader, PRIVATE_NOTE } from "./ClubView";
import { copyText, editLink, membersLink } from "./useClubOptions";
import { useSavedBuilds } from "./useCreateStore";
import { useToast } from "./useToast";

// A club page on the device that owns it (D-147): the members' page (ClubView) with the owner's tools around it.
// Edit page (crest and logo, name, note), Copy members' link, Add a build (make a new one right here in the builder,
// D-148, or pick from My builds), Update or Remove under each build, See it as a member, and the page's settings: the edit link,
// a new members' link, Delete. Every change saves at once; the database checks the page's id and edit key.
const FAILED = "That didn't go through. Check your connection and try again.";

export function ClubOwner({
  initial,
  club: firstClub,
  file,
  prices,
  options,
  preview,
}: {
  initial: ClubPage;
  club: OwnedClub;
  file: ArchetypeFile;
  prices?: EditorPrices;
  options: ClubOptions;
  preview: boolean;
}) {
  const router = useRouter();
  const saved = useSavedBuilds() ?? [];
  const { say, toast } = useToast();
  const [page, setPage] = useState(initial);
  const [club, setClub] = useState(() => rememberPage(firstClub, initial));
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [building, setBuilding] = useState(false);
  const [asMember, setAsMember] = useState(false);
  const arrived = useRef(say);

  // Arriving from Make the page (?made) opens Add a build; from the builder's Add to the club (?added), a toast.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const made = params.has("made");
    const added = params.has("added");
    if (!made && !added) return;
    window.history.replaceState(window.history.state, "", window.location.pathname);
    const frame = requestAnimationFrame(() => {
      if (made) setAdding(true);
      arrived.current(made ? "Page made. Now add your club's builds." : "Build added to the page.");
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const sources = page.builds.map((_, i) => club.sources?.[i] ?? "");
  /** Runs one change; true when it went through. */
  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    try {
      await work();
      return true;
    } catch (error) {
      console.warn("Club page change didn't go through", error);
      say(FAILED, "danger");
      return false;
    } finally {
      setBusy(false);
    }
  };
  const save = async (fields: ClubFields, sourcesNext: string[], message: string) => {
    const problem = checkFields(fields);
    if (problem) {
      say(problem, "danger");
      return false;
    }
    return run(async () => {
      const next = await updateClub(club.id, club.key, fields, options);
      setPage(next);
      setClub(rememberPage(club, next, sourcesNext));
      say(message);
    });
  };
  const fields = (builds = page.builds): ClubFields => ({ name: page.name, note: page.note, builds });

  const add = (savedId: string) => {
    const b = saved.find((s) => s.id === savedId);
    if (!b) return;
    const { document, ok } = draftDocument(b.draft, file, today());
    if (!ok) return say("Open this build in My builds and check it first.", "danger");
    void save(fields([...page.builds, document]), [...sources, savedId], "Build added to the page.");
  };
  // Make a new build, inside this page (D-148): the builder's Add to <club> saves it to My builds and puts it here.
  const addNew = async (draft: SubmitDraft) => {
    const { document: doc, ok } = draftDocument(draft, file, today());
    const kept = ok && page.builds.length < CLUB_BUILDS_MAX ? saveDraft(readSaved(), draft, { now: new Date().toISOString(), newId: newSavedId }) : null;
    if (!ok) say("Check the build's steps first: something isn't filled in.", "danger");
    else if (!kept) say(`A page holds up to ${CLUB_BUILDS_MAX} builds.`, "danger");
    else if (!kept.ok || !writeSaved(kept.list)) say("My builds is full, or this browser didn't let us save.", "danger");
    if (!kept?.ok) return false;
    const done = await save(fields([...page.builds, doc]), [...sources, kept.id], "Build added to the page.");
    if (!done) return false;
    const n = page.builds.length + 1;
    setBuilding(false);
    setAdding(false);
    requestAnimationFrame(() => window.document.querySelector(`[data-testid="club-build-${n}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" }));
    return true;
  };
  const remove = (i: number) => void save(fields(page.builds.filter((_, n) => n !== i)), sources.filter((_, n) => n !== i), "Build removed from the page.");
  const latest = (i: number) => {
    const source = saved.find((s) => s.id === sources[i]);
    const now = source ? draftDocument(source.draft, file, today()) : null;
    if (!now?.ok) return null;
    const same = (d: Record<string, unknown>) => JSON.stringify({ ...d, history: null, createdAt: null, updatedAt: null });
    return same(now.document) === same(page.builds[i]!) ? null : now.document;
  };

  const details = (d: ClubDetails) => {
    const problem = checkFields({ ...d, builds: page.builds });
    if (problem) return say(problem, "danger");
    void run(async () => {
      let next = page;
      if (d.name !== page.name || d.note !== page.note) next = await updateClub(club.id, club.key, { name: d.name, note: d.note, builds: page.builds }, options);
      if (d.logo !== page.logo) next = await setClubLogo(club.id, club.key, d.logo, options);
      setPage(next);
      setClub(rememberPage(club, next, sources));
      setEditing(false);
      say("Page saved.");
    });
  };
  const copy = async (text: string, message: string) => (await copyText(text)) ? say(message) : say("Your browser didn't let us copy.", "danger");
  const freshLink = () =>
    run(async () => {
      const slug = await newClubLink(club.id, club.key, options);
      const next = { ...page, slug };
      setPage(next);
      setClub(rememberPage(club, next, sources));
      window.history.replaceState(window.history.state, "", `/c/${slug}`);
      say("New link made. The old one no longer works.");
    });
  const removePage = () =>
    run(async () => {
      await deleteClub(club.id, club.key, options);
      writeOwned(removeOwned(readOwned(), club.id));
      router.push("/create/clubs");
    });

  const onPage = new Set(sources.filter(Boolean));
  const full = page.builds.length >= CLUB_BUILDS_MAX;
  const startBuilding = () => {
    setBuilding(true);
    requestAnimationFrame(() => window.document.getElementById("club-builder-title")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const openAdd = () => {
    setAdding(true);
    requestAnimationFrame(() => document.getElementById("club-add")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  if (asMember)
    return (
      <ClubGuard club={page.name}>
        <main data-testid="club-member-view" className={CLUB_MAIN}>
          <div className="flex flex-col gap-3 rounded-lg bg-bg-raised p-4 tablet:flex-row tablet:items-center">
            <p className="type-body min-w-0 flex-1 text-text-primary">This is what your members see.</p>
            <button type="button" data-testid="back-to-editing" className={buttonClass("primary", "w-full tablet:w-auto", "medium")} onClick={() => setAsMember(false)}>
              Back to editing
            </button>
          </div>
          <ClubHeader page={page} file={file} />
          <ClubBuilds page={page} file={file} actions={(i) => <SaveToMine onSave={() => keepClubBuild(page.builds[i]!, file, say)} />} />
          <p className="type-caption border-t border-system-divider pt-6 text-text-muted">{PRIVATE_NOTE}</p>
          {toast}
          <ClubGround />
        </main>
      </ClubGuard>
    );

  return (
    <ClubGuard club={page.name}>
      <main data-testid="club-owner" aria-busy={busy || undefined} className={CLUB_MAIN}>
        <div data-testid="owner-bar" className="flex flex-col gap-3 rounded-lg border border-border-subtle bg-bg-surface px-4 py-3 tablet:flex-row tablet:items-center">
          <p className="type-body min-w-0 flex-1 text-text-primary">
            <span className="type-label">You manage this page.</span> <span className="text-text-secondary">Only this device can change it. Members see it without these tools.</span>
          </p>
          <button type="button" data-testid="see-as-member" className={buttonClass("secondary", "w-full shrink-0 tablet:w-auto", "small", "surface")} onClick={() => setAsMember(true)}>
            See it as a member
          </button>
        </div>

        {editing ? (
          <ClubForm testId="club-edit-form" title="Edit page" submit="Save page" initial={{ name: page.name, note: page.note, logo: page.logo }} busy={busy} onSubmit={details} onCancel={() => setEditing(false)} onToast={say} />
        ) : (
          <ClubHeader page={page} file={file}>
            <button type="button" data-testid="copy-members-link" className={buttonClass("primary", "min-w-0", "medium")} onClick={() => copy(membersLink(page.slug), "Members' link copied. Send it to your club.")}>
              <ButtonLabel icon="copy" iconSide="left">
                Members&apos; link
              </ButtonLabel>
            </button>
            {!building && !full && (
              <button type="button" data-testid="open-add" className={buttonClass("secondary", "min-w-0", "medium", "surface")} onClick={openAdd}>
                {/* The plus only from tablet up: on a phone the button is half the width and the label would wrap. */}
                <span className="hidden tablet:contents">
                  <Icon name="plus" size={20} />
                </span>
                Add a build
              </button>
            )}
            <button type="button" data-testid="edit-club" className={buttonClass("secondary", "min-w-0", "medium", "surface")} onClick={() => setEditing(true)}>
              Edit page
            </button>
          </ClubHeader>
        )}

        {building ? (
          <section aria-labelledby="club-builder-title" data-testid="club-builder" className="flex flex-col border-t border-system-divider pt-6">
            <div className="flex items-center gap-3">
              <h2 id="club-builder-title" className="type-h3 min-w-0 flex-1 text-text-primary">{`New build for ${page.name}`}</h2>
              <button type="button" data-testid="club-builder-cancel" className={buttonClass("secondary", "shrink-0", "small")} onClick={() => setBuilding(false)}>
                Cancel
              </button>
            </div>
            <SubmitEditor file={file} prices={prices} initial={SAMPLE_DRAFT} preview={preview} club={{ name: page.name, onAdd: addNew }} />
          </section>
        ) : (
          <>
            {(adding || page.builds.length === 0) && (
              <ClubAddPanel
                file={file}
                clubName={page.name}
                saved={saved.filter((s) => !onPage.has(s.id))}
                full={full}
                busy={busy}
                onNewBuild={startBuilding}
                onAdd={add}
                onClose={page.builds.length > 0 ? () => setAdding(false) : undefined}
              />
            )}
            {page.builds.length > 0 && (
              <ClubBuilds
                page={page}
                file={file}
                actions={(i) => {
                  const next = latest(i);
                  return (
                    <RowMenu label="Build options" testId="club-build-more">
                      {(close) => (
                        <>
                          <Link href={`/c/${page.slug}/${i + 1}`} role="menuitem" className={MENU_ITEM}>
                            Open build
                          </Link>
                          {next && (
                            <button
                              type="button"
                              role="menuitem"
                              data-testid="club-update-build"
                              disabled={busy}
                              className={MENU_ITEM}
                              onClick={() => {
                                close();
                                void save(fields(page.builds.map((d, n) => (n === i ? next : d))), sources, "Build updated on the page.");
                              }}
                            >
                              Update to your latest version
                            </button>
                          )}
                          <MenuConfirm
                            testId="club-remove-build"
                            label="Remove from page"
                            ask="Remove from page. Sure?"
                            disabled={busy}
                            onConfirm={() => {
                              close();
                              remove(i);
                            }}
                          />
                        </>
                      )}
                    </RowMenu>
                  );
                }}
                extra={
                  !full && !adding ? (
                    <button type="button" data-testid="add-tile" onClick={openAdd} className="type-label flex min-h-18 w-full items-center justify-center gap-2 rounded-lg border-[1.5px] border-dashed border-border-strong text-text-secondary transition-colors hover:bg-hover-fill-page hover:text-text-primary">
                      <Icon name="plus" size={20} />
                      Add a build
                    </button>
                  ) : null
                }
              />
            )}
            <ClubSettings
              busy={busy}
              onCopyEdit={() => copy(editLink(club.id, club.key), "Edit link copied. Keep it somewhere safe.")}
              onNewLink={() => void freshLink()}
              onDelete={() => void removePage()}
            />
          </>
        )}
        {toast}
        <ClubGround />
      </main>
    </ClubGuard>
  );
}
