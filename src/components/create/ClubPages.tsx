"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/shell/Icon";
import { ButtonLabel, buttonClass } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";
import type { ArchetypeFile } from "@/lib/content/types";
import { type ClubOptions, checkFields, createClub, fetchOwnedClub, NAME_MAX, NOTE_MAX } from "@/lib/create/clubs";
import { readOwned, writeOwned } from "@/lib/create/local";
import { parseEditHash, upsertOwned } from "@/lib/create/owned";
import { ClubEditor } from "./ClubEditor";
import { AREA, FIELD } from "./fields";
import { useClubOptions } from "./useClubOptions";
import { useOwnedClubs } from "./useCreateStore";

// Create → Club pages (D-146, 3 Dec): a club owner's private pages of builds. "New club page" asks for a name and an
// optional note; each page this device owns opens into its editor (ClubEditor). Opening an edit link
// (/create/clubs#edit=<id>.<key>) on another device adds that page here. Members open probuilds.club/c/<slug>.
// TODO(Chime): Figma draws no Club pages screen yet; it uses the site's fields, buttons and surfaces.
const TOAST_MS = 4000;
let toastSeq = 0;

export function ClubPages({ file, preview }: { file: ArchetypeFile; preview: boolean }) {
  const options = useClubOptions(preview);
  const owned = useOwnedClubs();
  const [open, setOpen] = useState<string | null>(null);
  const [making, setMaking] = useState(false);
  const [toast, setToast] = useState<{ id: number; message: string; tone: "success" | "danger" } | null>(null);
  const say = (message: string, tone: "success" | "danger" = "success") => setToast({ id: ++toastSeq, message, tone });
  const sayOnce = useRef(say);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), TOAST_MS);
    return () => clearTimeout(t);
  }, [toast]);

  // An edit link opened on this device: check it with the database, then keep the page here and open it.
  // Also when the link is pasted into this tab's address bar (only the hash changes, so the page doesn't reload).
  useEffect(() => {
    if (!options) return;
    const take = () => {
      const link = parseEditHash(window.location.hash);
      if (!link) return;
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
      void fetchOwnedClub(link.id, link.key, options)
        .then((page) => {
          if (!page) return sayOnce.current("That edit link doesn't work. The page may have been deleted.", "danger");
          const known = readOwned().find((c) => c.id === link.id);
          writeOwned(upsertOwned(readOwned(), { id: link.id, key: link.key, slug: page.slug, name: page.name, addedAt: new Date().toISOString(), sources: known?.sources ?? [] }));
          setOpen(link.id);
          sayOnce.current(`${page.name} is on this device now.`);
        })
        .catch(() => sayOnce.current("That edit link didn't load. Check your connection and try again.", "danger"));
    };
    take();
    window.addEventListener("hashchange", take);
    return () => window.removeEventListener("hashchange", take);
  }, [options]);

  return (
    <main data-testid="club-pages" className="mx-auto flex w-full flex-col gap-6 px-5 pt-10 pb-16 tablet:px-10 tablet:pt-16 tablet:pb-30 desktop:max-w-(--layout-content-max) desktop:px-0">
      <header className="flex flex-col gap-4 tablet:flex-row tablet:items-end tablet:justify-between tablet:gap-8">
        <div className="flex max-w-160 flex-col gap-2">
          <h1 className="type-h1 text-text-primary">Club pages</h1>
          <p className="type-body text-text-secondary">A private page of builds for your club. Send the link to your members: only people with it can open the page.</p>
        </div>
        {!making && (
          <button type="button" data-testid="new-club" disabled={!options} className={buttonClass("primary", "w-full shrink-0 tablet:w-60")} onClick={() => setMaking(true)}>
            <ButtonLabel icon="plus" iconSide="left">
              New club page
            </ButtonLabel>
          </button>
        )}
      </header>
      {making && options && (
        <NewClub
          options={options}
          onCancel={() => setMaking(false)}
          onMade={(id) => {
            setMaking(false);
            setOpen(id);
            say("Club page made. Add builds, then copy the members' link.");
          }}
          onToast={say}
        />
      )}
      {owned === null || !options ? (
        <div aria-busy="true" className="min-h-40" />
      ) : owned.length === 0 ? (
        !making && (
          <section data-testid="club-pages-empty" className="flex flex-col gap-2 rounded-lg bg-bg-surface p-5">
            <h2 className="type-h4 text-text-primary">No club pages yet</h2>
            <p className="type-body text-text-secondary">Make one for your club, add builds from My builds, and send your members the link.</p>
          </section>
        )
      ) : (
        <ul className="flex flex-col gap-4">
          {owned.map((club) => {
            const here = open === club.id;
            return (
              <li key={club.id} data-testid="owned-club" className="rounded-lg bg-bg-surface">
                <button
                  type="button"
                  aria-expanded={here}
                  className="flex w-full items-center gap-3 rounded-lg p-5 text-left"
                  onClick={() => setOpen(here ? null : club.id)}
                >
                  <span className="type-h4 min-w-0 flex-1 truncate text-text-primary">{club.name}</span>
                  <span className={`flex text-text-secondary transition-transform duration-(--dur-fast) ${here ? "rotate-180" : ""}`}>
                    <Icon name="chevron-down" size={20} />
                  </span>
                </button>
                {here && (
                  <div className="px-5 pb-5">
                    <ClubEditor club={club} file={file} options={options} onToast={say} onGone={() => setOpen(null)} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <Toast id={toast?.id} message={toast?.message ?? null} tone={toast?.tone} />
    </main>
  );
}

function NewClub({ options, onCancel, onMade, onToast }: { options: ClubOptions; onCancel: () => void; onMade: (id: string) => void; onToast: (m: string, t?: "success" | "danger") => void }) {
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      data-testid="new-club-form"
      className="flex flex-col gap-4 rounded-lg bg-bg-surface p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        const fields = { name, note, builds: [] };
        const problem = checkFields(fields);
        if (problem) return onToast(problem, "danger");
        setBusy(true);
        try {
          const made = await createClub(fields, options);
          writeOwned(upsertOwned(readOwned(), { ...made, name: name.trim(), addedAt: new Date().toISOString(), sources: [] }));
          onMade(made.id);
        } catch (error) {
          console.warn("Club page wasn't made", error);
          onToast("Couldn't make the page. Check your connection and try again.", "danger");
          setBusy(false);
        }
      }}
    >
      <h2 className="type-h4 text-text-primary">New club page</h2>
      <label className="flex flex-col gap-2">
        <span className="type-label text-text-primary">Page name</span>
        <input data-testid="new-club-name" className={FIELD} maxLength={NAME_MAX} value={name} placeholder="Your club's name" onChange={(e) => setName(e.target.value)} autoComplete="off" autoFocus />
      </label>
      <label className="flex flex-col gap-2">
        <span className="type-label text-text-primary">Note for your members</span>
        <textarea data-testid="new-club-note" className={AREA} maxLength={NOTE_MAX} value={note} placeholder="Optional, such as when to use these builds" onChange={(e) => setNote(e.target.value)} />
      </label>
      <div className="flex flex-col gap-3 tablet:flex-row">
        <button type="submit" data-testid="make-club" disabled={busy} aria-busy={busy || undefined} className={buttonClass("primary", "w-full tablet:w-60")}>
          Make the page
        </button>
        <button type="button" className={buttonClass("secondary", "w-full tablet:w-40", "large", "surface")} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
