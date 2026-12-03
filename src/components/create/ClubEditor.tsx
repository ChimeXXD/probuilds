"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ButtonLabel, buttonClass } from "@/components/ui/Button";
import { useFor } from "@/components/ui/ActionIcon";
import type { ArchetypeFile } from "@/lib/content/types";
import { CLUB_BUILDS_MAX, type ClubFields, type ClubOptions, type ClubPage, checkFields, deleteClub, fetchOwnedClub, NAME_MAX, newClubLink, NOTE_MAX, updateClub } from "@/lib/create/clubs";
import { readOwned, writeOwned } from "@/lib/create/local";
import { type OwnedClub, removeOwned, upsertOwned } from "@/lib/create/owned";
import { documentCard, draftDocument, today } from "@/lib/create/views";
import { ClubBuildRows } from "./ClubBuildRows";
import { AREA, FIELD } from "./fields";
import { copyText, editLink, membersLink } from "./useClubOptions";
import { useSavedBuilds } from "./useCreateStore";

// One club page, for its owner (D-146): its name and note, the builds on it (added from My builds, removed, or
// updated after a change in My builds; each change saves at once), the members' link and the owner's edit link, a
// new members' link (the old one stops working) and Delete. Everything checks the page's id and edit key.
// TODO(Chime): Figma draws no club page editor yet; it uses the site's fields, buttons and surfaces.
type Toast = (message: string, tone?: "success" | "danger") => void;
const FAILED = "That didn't go through. Check your connection and try again.";

export function ClubEditor({ club, file, options, onToast, onGone }: { club: OwnedClub; file: ArchetypeFile; options: ClubOptions; onToast: Toast; onGone: () => void }) {
  const saved = useSavedBuilds() ?? [];
  const [page, setPage] = useState<ClubPage | null | "missing">(null);
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [askAt, setAskAt] = useState<{ what: "link" | "delete"; at: number }>({ what: "link", at: 0 });
  const asking = useFor(askAt.at, 3000);
  const live = useRef(true);

  useEffect(() => {
    live.current = true;
    fetchOwnedClub(club.id, club.key, options)
      .then((p) => {
        if (!live.current) return;
        setPage(p ?? "missing");
        if (p) {
          setName(p.name);
          setNote(p.note);
        }
      })
      .catch(() => live.current && setPage("missing"));
    return () => {
      live.current = false;
    };
  }, [club.id, club.key, options]);

  if (page === null) return <div aria-busy="true" className="min-h-40" />;
  if (page === "missing")
    return (
      <div data-testid="club-missing" className="flex flex-col gap-3">
        <p className="type-body text-text-secondary">This page didn&apos;t load. It may have been deleted, or the connection dropped.</p>
        <button type="button" className={buttonClass("secondary", "w-full tablet:w-60", "medium", "surface")} onClick={() => writeOwned(removeOwned(readOwned(), club.id)) && onGone()}>
          Remove it from this device
        </button>
      </div>
    );

  const sources = page.builds.map((_, i) => club.sources?.[i] ?? "");
  const remember = (next: Partial<OwnedClub>) => writeOwned(upsertOwned(readOwned(), { ...club, ...next }));

  /** Saves the page's fields; `sourcesNext` follows the builds. True when it went through. */
  const save = async (fields: ClubFields, sourcesNext: string[], message: string) => {
    const problem = checkFields(fields);
    if (problem) {
      onToast(problem, "danger");
      return false;
    }
    setBusy(true);
    try {
      const next = await updateClub(club.id, club.key, fields, options);
      setPage(next);
      remember({ name: next.name, sources: sourcesNext });
      onToast(message);
      return true;
    } catch (error) {
      console.warn("Club page didn't save", error);
      onToast(FAILED, "danger");
      return false;
    } finally {
      setBusy(false);
    }
  };
  const fields = (builds = page.builds): ClubFields => ({ name: page.name, note: page.note, builds });

  const add = (savedId: string) => {
    const b = saved.find((s) => s.id === savedId);
    if (!b) return;
    const { document, ok } = draftDocument(b.draft, file, today());
    if (!ok) return onToast("Open this build in My builds and check it first.", "danger");
    if (page.builds.length >= CLUB_BUILDS_MAX) return onToast(`A page holds up to ${CLUB_BUILDS_MAX} builds.`, "danger");
    void save(fields([...page.builds, document]), [...sources, savedId], "Build added to the page.");
  };
  const remove = (index: number) =>
    void save(fields(page.builds.filter((_, i) => i !== index)), sources.filter((_, i) => i !== index), "Build removed from the page.");
  const update = (index: number, document: Record<string, unknown>) =>
    void save(fields(page.builds.map((d, i) => (i === index ? document : d))), sources, "Build updated on the page.");

  const copy = async (text: string, message: string) => {
    if (await copyText(text)) onToast(message);
    else onToast("Your browser didn't let us copy.", "danger");
  };
  const freshLink = async () => {
    setBusy(true);
    try {
      const slug = await newClubLink(club.id, club.key, options);
      setPage({ ...page, slug });
      remember({ slug });
      setAskAt({ what: "link", at: 0 });
      onToast("New link made. The old one no longer works.");
    } catch {
      onToast(FAILED, "danger");
    } finally {
      setBusy(false);
    }
  };
  const remove_ = async () => {
    setBusy(true);
    try {
      await deleteClub(club.id, club.key, options);
      writeOwned(removeOwned(readOwned(), club.id));
      onToast("Club page deleted.");
      onGone();
    } catch {
      onToast(FAILED, "danger");
      setBusy(false);
    }
  };

  const onPage = new Set(sources.filter(Boolean));
  const rows = page.builds.map((document, i) => {
    const source = saved.find((s) => s.id === sources[i]);
    const latest = source ? draftDocument(source.draft, file, today()) : null;
    const changed = latest?.ok && JSON.stringify({ ...latest.document, history: null, createdAt: null, updatedAt: null }) !== JSON.stringify({ ...document, history: null, createdAt: null, updatedAt: null });
    return { card: documentCard(document, file, `/c/${page.slug}/${i + 1}`), update: changed && latest ? () => update(i, latest.document) : null, remove: () => remove(i) };
  });

  return (
    <div data-testid="club-editor" aria-busy={busy || undefined} className="flex flex-col gap-6">
      <section aria-label="Links" className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 tablet:flex-row">
          <button type="button" data-testid="copy-members-link" className={buttonClass("primary", "w-full tablet:flex-1")} onClick={() => copy(membersLink(page.slug), "Members' link copied. Send it to your club.")}>
            <ButtonLabel icon="copy" iconSide="left">
              Copy members&apos; link
            </ButtonLabel>
          </button>
          <Link href={`/c/${page.slug}`} data-testid="open-club-page" className={buttonClass("secondary", "w-full tablet:flex-1", "large", "surface")}>
            <ButtonLabel icon="arrow-right">Open the page</ButtonLabel>
          </Link>
        </div>
        <p className="type-caption text-text-muted">Anyone with the members&apos; link can see this page. It isn&apos;t listed anywhere on ProBuilds, and search engines don&apos;t show it.</p>
      </section>

      <form
        className="flex flex-col gap-4 desktop:max-w-180"
        onSubmit={(e) => {
          e.preventDefault();
          void save({ name, note, builds: page.builds }, sources, "Page details saved.");
        }}
      >
        <label className="flex flex-col gap-2">
          <span className="type-label text-text-primary">Page name</span>
          <input data-testid="club-name" className={FIELD} maxLength={NAME_MAX} value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
        </label>
        <label className="flex flex-col gap-2">
          <span className="type-label text-text-primary">Note for your members</span>
          <textarea data-testid="club-note" className={AREA} maxLength={NOTE_MAX} value={note} placeholder="Optional, such as when to use these builds" onChange={(e) => setNote(e.target.value)} />
        </label>
        <button type="submit" data-testid="save-club" disabled={busy || (name === page.name && note === page.note)} className={buttonClass("secondary", "w-full tablet:w-60 disabled:opacity-50", "large", "surface")}>
          Save details
        </button>
      </form>

      <ClubBuildRows rows={rows} saved={saved.filter((s) => !onPage.has(s.id))} file={file} full={page.builds.length >= CLUB_BUILDS_MAX} busy={busy} onAdd={add} />

      <section aria-labelledby={`owner-${club.id}`} className="flex flex-col gap-3 border-t border-system-divider pt-5">
        <h3 id={`owner-${club.id}`} className="type-label text-text-primary">
          Your edit link
        </h3>
        <p className="type-caption text-text-secondary">This page is saved on this device. To change it from another phone or computer, open your edit link there. Keep it to yourself: anyone with it can change the page.</p>
        <button type="button" data-testid="copy-edit-link" className={buttonClass("secondary", "w-full tablet:w-60", "medium", "surface")} onClick={() => copy(editLink(club.id, club.key), "Edit link copied. Keep it somewhere safe.")}>
          Copy edit link
        </button>
        <div className="flex flex-col gap-3 pt-2 tablet:flex-row">
          <button
            type="button"
            data-testid="new-club-link"
            disabled={busy}
            className={buttonClass("secondary", `w-full tablet:w-60 ${asking && askAt.what === "link" ? "border-status-danger" : ""}`, "medium", "surface")}
            onClick={() => (asking && askAt.what === "link" ? void freshLink() : setAskAt({ what: "link", at: Date.now() }))}
          >
            {asking && askAt.what === "link" ? "Old link stops working. Sure?" : "Make a new members' link"}
          </button>
          <button
            type="button"
            data-testid="delete-club"
            disabled={busy}
            className={buttonClass("secondary", `w-full tablet:w-60 ${asking && askAt.what === "delete" ? "border-status-danger text-status-danger" : ""}`, "medium", "surface")}
            onClick={() => (asking && askAt.what === "delete" ? void remove_() : setAskAt({ what: "delete", at: Date.now() }))}
          >
            {asking && askAt.what === "delete" ? "Delete for everyone. Sure?" : "Delete page"}
          </button>
        </div>
      </section>
    </div>
  );
}
