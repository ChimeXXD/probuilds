"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { COPIED } from "@/components/builds/ShareSheet";
import { ActionIcon, useFor } from "@/components/ui/ActionIcon";
import { BuildPreviewCard } from "@/components/ui/BuildPreviewCard";
import { ButtonLabel, buttonClass } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";
import type { ArchetypeFile } from "@/lib/content/types";
import { writeSaved } from "@/lib/create/local";
import { duplicateSaved, newSavedId, removeSaved, type SavedBuild } from "@/lib/create/saved";
import { draftCard, draftDocument, today } from "@/lib/create/views";
import { SITE_DOMAIN } from "@/lib/site";
import { makeShareLink, standInFrom } from "@/lib/submit/send";
import { SUPABASE } from "@/lib/supabase/client";
import { useSavedBuilds } from "./useCreateStore";

// Create → My builds (D-146, 3 Dec): the builds saved from the builder, in this browser only (no sign-up). Each is a
// build card that opens it in the builder to change (/create?edit=<id>), with Copy link (its own /b/ link, made as
// Share card makes it), Copy and Delete. Delete asks once more on the same button. Club pages pick from this list.
// TODO(Chime): Figma draws no My builds page yet; it reuses the build card and the site's buttons.
const FAILED = "Couldn't make the link. Check your connection and try again.";
const TOAST_MS = 4000;
// Each toast its own id, so the same message twice shows twice.
let toastSeq = 0;

export function MyBuilds({ file, preview }: { file: ArchetypeFile; preview: boolean }) {
  const saved = useSavedBuilds();
  const [toast, setToast] = useState<{ id: number; message: string; tone: "success" | "danger" } | null>(null);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), TOAST_MS);
    return () => clearTimeout(t);
  }, [toast]);
  const say = (message: string, tone: "success" | "danger" = "success") => setToast({ id: ++toastSeq, message, tone });
  const write = (list: SavedBuild[], message: string) => (writeSaved(list) ? say(message) : say("This browser didn't let us save. Private browsing can block it.", "danger"));

  return (
    <main data-testid="my-builds" className="mx-auto flex w-full flex-col gap-6 px-5 pt-10 pb-16 tablet:px-10 tablet:pt-16 tablet:pb-30 desktop:max-w-(--layout-content-max) desktop:px-0">
      <header className="flex flex-col gap-4 tablet:flex-row tablet:items-end tablet:justify-between tablet:gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="type-h1 text-text-primary">My builds</h1>
          <p className="type-body text-text-secondary">Saved on this device only. Clearing your browser&apos;s data removes them.</p>
        </div>
        <Link href="/create" data-testid="new-build" className={buttonClass("primary", "w-full shrink-0 tablet:w-60")}>
          <ButtonLabel icon="plus" iconSide="left">
            New build
          </ButtonLabel>
        </Link>
      </header>
      {saved === null ? (
        <div aria-busy="true" className="min-h-40" />
      ) : saved.length === 0 ? (
        <section data-testid="my-builds-empty" className="flex flex-col gap-2 rounded-lg bg-bg-surface p-5">
          <h2 className="type-h4 text-text-primary">No saved builds yet</h2>
          <p className="type-body text-text-secondary">Make a build, then tap Save to My builds on its last step.</p>
        </section>
      ) : (
        <ul className="grid grid-cols-1 gap-4 tablet:grid-cols-2 desktop:grid-cols-3">
          {saved.map((b) => (
            <SavedRow
              key={b.id}
              saved={b}
              file={file}
              preview={preview}
              onCopy={() => {
                const d = duplicateSaved(saved, b.id, { now: new Date().toISOString(), newId: newSavedId });
                if (d.ok) write(d.list, "Copy saved.");
                else say("My builds is full. Delete a build to make a copy.", "danger");
              }}
              onDelete={() => write(removeSaved(saved, b.id), "Build deleted.")}
              onToast={say}
            />
          ))}
        </ul>
      )}
      <Toast id={toast?.id} message={toast?.message ?? null} tone={toast?.tone} />
    </main>
  );
}

function SavedRow({
  saved,
  file,
  preview,
  onCopy,
  onDelete,
  onToast,
}: {
  saved: SavedBuild;
  file: ArchetypeFile;
  preview: boolean;
  onCopy: () => void;
  onDelete: () => void;
  onToast: (message: string, tone?: "success" | "danger") => void;
}) {
  const card = draftCard(saved.draft, file, `/create?edit=${saved.id}`, today());
  const [copiedAt, setCopiedAt] = useState(0);
  const copied = useFor(copiedAt, 2000);
  const [busy, setBusy] = useState(false);
  // Delete asks once more on the same button, for 3 s.
  const [askAt, setAskAt] = useState(0);
  const asking = useFor(askAt, 3000);
  // The link made for this version of the build, so a second tap doesn't store it twice.
  const made = useRef<{ key: string; url: string } | null>(null);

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
      onToast(FAILED, "danger");
    } finally {
      setBusy(false);
    }
  };

  return (
    <li data-testid="saved-build" className="flex flex-col gap-2">
      <BuildPreviewCard build={card} testId={`saved-${saved.id}`} />
      <div className="grid grid-cols-3 gap-2">
        <button type="button" data-testid="saved-copy-link" aria-busy={busy || undefined} disabled={busy} className={buttonClass("secondary", "min-w-0 px-2", "small")} onClick={copyLink}>
          <ActionIcon icon="copy" state={copied ? "done" : "idle"} />
          Link
        </button>
        <button type="button" data-testid="saved-duplicate" className={buttonClass("secondary", "min-w-0 px-2", "small")} onClick={onCopy}>
          Copy
        </button>
        <button
          type="button"
          data-testid="saved-delete"
          aria-label={asking ? `Tap again to delete ${card.title}` : `Delete ${card.title}`}
          className={buttonClass("secondary", `min-w-0 px-2 ${asking ? "border-status-danger text-status-danger" : ""}`, "small")}
          onClick={() => (asking ? onDelete() : setAskAt(Date.now()))}
        >
          {asking ? "Sure?" : "Delete"}
        </button>
      </div>
    </li>
  );
}
