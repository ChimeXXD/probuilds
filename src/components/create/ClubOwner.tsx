"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/shell/Icon";
import { ButtonLabel, buttonClass } from "@/components/ui/Button";
import type { ArchetypeFile } from "@/lib/content/types";
import { CLUB_BUILDS_MAX, type ClubFields, type ClubOptions, type ClubPage, checkFields, deleteClub, newClubLink, setClubLogo, updateClub } from "@/lib/create/clubs";
import { rememberPage } from "@/lib/create/club-owner";
import { readOwned, writeOwned } from "@/lib/create/local";
import { type OwnedClub, removeOwned } from "@/lib/create/owned";
import { draftDocument, today } from "@/lib/create/views";
import { ClubAddPanel } from "./ClubAddPanel";
import { AskButton, ClubForm, type ClubDetails } from "./ClubForm";
import { CLUB_MAIN, ClubBuilds, ClubGround, ClubHeader, PRIVATE_NOTE } from "./ClubView";
import { copyText, editLink, membersLink } from "./useClubOptions";
import { useSavedBuilds } from "./useCreateStore";
import { useToast } from "./useToast";

// A club page on the device that owns it (D-147): the members' page (ClubView) with the owner's tools around it.
// Edit page (crest and logo, name, note), Copy members' link, Add a build (make a new one in the builder, or pick
// from My builds), Update or Remove under each build, See it as a member, and the page's settings: the edit link,
// a new members' link, Delete. Every change saves at once; the database checks the page's id and edit key.
const FAILED = "That didn't go through. Check your connection and try again.";

export function ClubOwner({ initial, club: firstClub, file, options }: { initial: ClubPage; club: OwnedClub; file: ArchetypeFile; options: ClubOptions }) {
  const router = useRouter();
  const saved = useSavedBuilds() ?? [];
  const { say, toast } = useToast();
  const [page, setPage] = useState(initial);
  const [club, setClub] = useState(() => rememberPage(firstClub, initial));
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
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
  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    try {
      await work();
    } catch (error) {
      console.warn("Club page change didn't go through", error);
      say(FAILED, "danger");
    } finally {
      setBusy(false);
    }
  };
  const save = (fields: ClubFields, sourcesNext: string[], message: string) => {
    const problem = checkFields(fields);
    if (problem) return say(problem, "danger");
    void run(async () => {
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
    save(fields([...page.builds, document]), [...sources, savedId], "Build added to the page.");
  };
  const remove = (i: number) => save(fields(page.builds.filter((_, n) => n !== i)), sources.filter((_, n) => n !== i), "Build removed from the page.");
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
  const openAdd = () => {
    setAdding(true);
    requestAnimationFrame(() => document.getElementById("club-add")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  if (asMember)
    return (
      <main data-testid="club-member-view" className={CLUB_MAIN}>
        <div className="flex flex-col gap-3 rounded-lg bg-bg-raised p-4 tablet:flex-row tablet:items-center">
          <p className="type-body min-w-0 flex-1 text-text-primary">This is what your members see.</p>
          <button type="button" data-testid="back-to-editing" className={buttonClass("primary", "w-full tablet:w-auto", "medium")} onClick={() => setAsMember(false)}>
            Back to editing
          </button>
        </div>
        <ClubHeader page={page} />
        <ClubBuilds page={page} file={file} actions={() => null} />
        <p className="type-caption border-t border-system-divider pt-6 text-text-muted">{PRIVATE_NOTE}</p>
        <ClubGround />
      </main>
    );

  return (
    <main data-testid="club-owner" aria-busy={busy || undefined} className={CLUB_MAIN}>
      <div data-testid="owner-bar" className="flex flex-col gap-3 rounded-lg bg-bg-raised p-4 tablet:flex-row tablet:items-center">
        <p className="type-body min-w-0 flex-1 text-text-primary">
          <span className="type-label">Your club page.</span> <span className="text-text-secondary">Only this device can change it. Members see it without these tools.</span>
        </p>
        <button type="button" data-testid="see-as-member" className={buttonClass("secondary", "w-full shrink-0 tablet:w-auto", "small", "raised")} onClick={() => setAsMember(true)}>
          See it as a member
        </button>
      </div>

      {editing ? (
        <ClubForm testId="club-edit-form" title="Edit page" submit="Save page" initial={{ name: page.name, note: page.note, logo: page.logo }} busy={busy} onSubmit={details} onCancel={() => setEditing(false)} onToast={say} />
      ) : (
        <ClubHeader page={page}>
          <button type="button" data-testid="edit-club" className={buttonClass("secondary", "w-full shrink-0 tablet:w-auto tablet:self-start", "small", "surface")} onClick={() => setEditing(true)}>
            Edit page
          </button>
        </ClubHeader>
      )}

      <div className="flex flex-col gap-3 tablet:flex-row">
        <button type="button" data-testid="copy-members-link" className={buttonClass("primary", "w-full tablet:w-auto")} onClick={() => copy(membersLink(page.slug), "Members' link copied. Send it to your club.")}>
          <ButtonLabel icon="copy" iconSide="left">
            Copy members&apos; link
          </ButtonLabel>
        </button>
        <button type="button" data-testid="open-add" className={buttonClass("secondary", "w-full tablet:w-auto")} onClick={openAdd}>
          <ButtonLabel icon="plus" iconSide="left">
            Add a build
          </ButtonLabel>
        </button>
      </div>

      {(adding || page.builds.length === 0) && (
        <ClubAddPanel
          file={file}
          clubId={club.id}
          clubName={page.name}
          saved={saved.filter((s) => !onPage.has(s.id))}
          full={full}
          busy={busy}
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
              <div className="flex gap-2">
                {next && (
                  <button type="button" data-testid="club-update-build" disabled={busy} className={buttonClass("secondary", "min-w-0 flex-1", "small")} onClick={() => save(fields(page.builds.map((d, n) => (n === i ? next : d))), sources, "Build updated on the page.")}>
                    Update
                  </button>
                )}
                <AskButton testId="club-remove-build" label="Remove" ask="Remove. Sure?" disabled={busy} className="min-w-0 flex-1" onConfirm={() => remove(i)} />
              </div>
            );
          }}
          extra={
            !full && !adding ? (
              <button type="button" data-testid="add-tile" onClick={openAdd} className="type-label flex min-h-24 w-full flex-col items-center justify-center gap-2 rounded-lg border-[1.5px] border-dashed border-border-strong text-text-secondary transition-colors hover:bg-hover-fill-page hover:text-text-primary">
                <Icon name="plus" size={24} />
                Add a build
              </button>
            ) : null
          }
        />
      )}

      <section aria-labelledby="club-settings" data-testid="club-settings" className="flex flex-col gap-4 border-t border-system-divider pt-6">
        <h2 id="club-settings" className="type-h4 text-text-primary">
          Page settings
        </h2>
        <Setting title="Change it from another device" text="Open your edit link there. Keep it to yourself: anyone with it can change the page.">
          <button type="button" data-testid="copy-edit-link" className={buttonClass("secondary", "w-full tablet:w-52", "small")} onClick={() => copy(editLink(club.id, club.key), "Edit link copied. Keep it somewhere safe.")}>
            Copy edit link
          </button>
        </Setting>
        <Setting title="Link passed around?" text="Make a new members' link. The old one stops working, so send the new one to your club.">
          <AskButton testId="new-club-link" label="Make a new link" ask="Old link stops. Sure?" disabled={busy} className="w-full tablet:w-52" onConfirm={() => void freshLink()} />
        </Setting>
        <Setting title="Delete this page" text="For everyone: the members' link stops working.">
          <AskButton testId="delete-club" label="Delete page" ask="Delete for all. Sure?" disabled={busy} className="w-full tablet:w-52" onConfirm={() => void removePage()} />
        </Setting>
        <p className="type-caption text-text-muted">{PRIVATE_NOTE}</p>
      </section>
      {toast}
      <ClubGround />
    </main>
  );
}

function Setting({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 rounded-lg bg-bg-surface p-4 tablet:flex-row tablet:items-center tablet:gap-6">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h3 className="type-label text-text-primary">{title}</h3>
        <p className="type-caption text-text-secondary">{text}</p>
      </div>
      {children}
    </div>
  );
}
