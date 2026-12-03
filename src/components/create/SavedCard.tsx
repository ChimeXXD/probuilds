"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { COPIED } from "@/components/builds/ShareSheet";
import { ActionIcon, useFor } from "@/components/ui/ActionIcon";
import { BuildPreviewCard } from "@/components/ui/BuildPreviewCard";
import { buttonClass } from "@/components/ui/Button";
import type { ArchetypeFile } from "@/lib/content/types";
import type { OwnedClub } from "@/lib/create/owned";
import type { SavedBuild } from "@/lib/create/saved";
import { draftCard, draftDocument, today } from "@/lib/create/views";
import { SITE_DOMAIN } from "@/lib/site";
import { makeShareLink, standInFrom } from "@/lib/submit/send";
import { SUPABASE } from "@/lib/supabase/client";
import { AskButton } from "./ClubForm";
import { ClubCrest } from "./ClubCrest";
import type { Say } from "./useToast";

// One saved build in My builds (D-147): its build card (opens it in the builder to change), when it was saved, and
// three actions: Copy link (its own /b/ link, made as Share card makes it), Add to club (the club pages this device
// owns; adding one goes to that page), and More (Edit, Duplicate, Delete, which asks once more).
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
type Open = "none" | "clubs" | "more";

export function SavedCard({
  saved,
  file,
  preview,
  clubs,
  onDuplicate,
  onDelete,
  onAddToClub,
  onToast,
}: {
  saved: SavedBuild;
  file: ArchetypeFile;
  preview: boolean;
  clubs: OwnedClub[];
  onDuplicate: () => void;
  onDelete: () => void;
  onAddToClub: (club: OwnedClub) => Promise<void>;
  onToast: Say;
}) {
  const href = `/create?edit=${saved.id}`;
  const card = draftCard(saved.draft, file, href, today());
  const [open, setOpen] = useState<Open>("none");
  const [copiedAt, setCopiedAt] = useState(0);
  const copied = useFor(copiedAt, 2000);
  const [busy, setBusy] = useState(false);
  // The link made for this version of the build, so a second tap doesn't store it twice.
  const made = useRef<{ key: string; url: string } | null>(null);
  const toggle = (what: Open) => setOpen((o) => (o === what ? "none" : what));

  const copyLink = async () => {
    const { document, ok } = draftDocument(saved.draft, file, today());
    if (!ok) return onToast("Open this build and check it before sharing.", "danger");
    const key = JSON.stringify(document);
    setBusy(true);
    try {
      if (made.current?.key !== key) {
        const standIn = standInFrom({ drafts: preview, config: SUPABASE, search: window.location.search }, "share");
        const id = await makeShareLink(document, { config: SUPABASE, standIn });
        made.current = { key, url: `https://${SITE_DOMAIN}/b/${id}` };
      }
      await navigator.clipboard.writeText(made.current.url);
      setCopiedAt(Date.now());
      onToast(COPIED);
    } catch (error) {
      console.warn("Share link wasn't made", error);
      onToast("Couldn't make the link. Check your connection and try again.", "danger");
    } finally {
      setBusy(false);
    }
  };

  const small = (on: boolean) => buttonClass("secondary", `min-w-0 px-2 ${on ? "bg-action-selected" : ""}`, "small");
  return (
    <li data-testid="saved-build" className="flex flex-col gap-2">
      <BuildPreviewCard build={card} testId={`saved-${saved.id}`} />
      <p className="type-caption px-1 text-text-muted">{`Saved ${day(saved.savedAt)}`}</p>
      <div className="grid grid-cols-3 gap-2">
        <button type="button" data-testid="saved-copy-link" aria-busy={busy || undefined} disabled={busy} className={small(false)} onClick={copyLink}>
          <ActionIcon icon="copy" state={copied ? "done" : "idle"} />
          Link
        </button>
        <button type="button" data-testid="saved-to-club" aria-expanded={open === "clubs"} className={small(open === "clubs")} onClick={() => toggle("clubs")}>
          To club
        </button>
        <button type="button" data-testid="saved-more" aria-expanded={open === "more"} className={small(open === "more")} onClick={() => toggle("more")}>
          More
        </button>
      </div>
      {open === "clubs" && (
        <div data-testid="saved-club-list" className="flex flex-col gap-1 rounded-lg bg-bg-surface p-2">
          {clubs.length === 0 ? (
            <p className="type-caption p-2 text-text-secondary">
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
                data-testid="saved-add-to-club"
                disabled={busy}
                className="flex items-center gap-3 rounded-md p-2 text-left hover:bg-hover-fill disabled:opacity-50"
                onClick={async () => {
                  setBusy(true);
                  await onAddToClub(c);
                  setBusy(false);
                }}
              >
                <ClubCrest name={c.name} logo={c.logo ?? ""} size="small" />
                <span className="type-label min-w-0 flex-1 truncate text-text-primary uppercase">{c.name}</span>
                <span className="type-caption text-text-secondary">Add</span>
              </button>
            ))
          )}
        </div>
      )}
      {open === "more" && (
        <div data-testid="saved-more-list" className="grid grid-cols-3 gap-2">
          <Link href={href} data-testid="saved-edit" className={small(false)}>
            Edit
          </Link>
          <button type="button" data-testid="saved-duplicate" className={small(false)} onClick={onDuplicate}>
            Duplicate
          </button>
          <AskButton testId="saved-delete" label="Delete" ask="Sure?" className="min-w-0 px-2" onConfirm={onDelete} />
        </div>
      )}
    </li>
  );
}
