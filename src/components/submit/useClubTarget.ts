"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useClubOptions } from "@/components/create/useClubOptions";
import type { ArchetypeFile } from "@/lib/content/types";
import { addBuildToClub } from "@/lib/create/club-owner";
import { readOwned, readSaved, writeSaved } from "@/lib/create/local";
import type { OwnedClub } from "@/lib/create/owned";
import { newSavedId, saveDraft } from "@/lib/create/saved";
import { draftDocument, today } from "@/lib/create/views";
import type { SubmitDraft } from "@/lib/submit/editor";
import type { EmbeddedClub } from "./editorFrame";

// A new build for a club page (D-147): the club page's Make a new build opens the builder at /create?club=<id>. The
// last step then has Add to <club>, which saves the build to My builds (so it can be changed and updated later),
// puts it on the page and goes back to the page. Only a page this device owns counts; any other id is ignored. Inside a
// club page (`embedded`, D-148) the page itself does the adding, and nothing navigates.
export function useClubTarget({
  draft,
  file,
  preview,
  editing,
  embedded,
  onToast,
}: {
  draft: SubmitDraft;
  file: ArchetypeFile;
  preview: boolean;
  /** The saved build being edited, so adding it doesn't save a second copy. */
  editing: string | null;
  embedded?: EmbeddedClub;
  onToast: (message: string, tone: "success" | "danger") => void;
}) {
  const router = useRouter();
  const options = useClubOptions(preview);
  const [club, setClub] = useState<OwnedClub | null>(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (embedded) return;
    const id = new URLSearchParams(window.location.search).get("club");
    const owned = id ? readOwned().find((c) => c.id === id) : undefined;
    if (!owned) return;
    const frame = requestAnimationFrame(() => setClub(owned));
    return () => cancelAnimationFrame(frame);
  }, [embedded]);

  const add = async () => {
    if (embedded) {
      setAdding(true);
      if (!(await embedded.onAdd(draft))) setAdding(false);
      return;
    }
    if (!club || !options) return;
    const { document, ok } = draftDocument(draft, file, today());
    if (!ok) return onToast("Check the build's steps first: something isn't filled in.", "danger");
    const saved = saveDraft(readSaved(), draft, { id: editing, now: new Date().toISOString(), newId: newSavedId });
    if (!saved.ok) return onToast("My builds is full. Delete a build there to add this one.", "danger");
    if (!writeSaved(saved.list)) return onToast("This browser didn't let us save. Private browsing can block it.", "danger");
    setAdding(true);
    try {
      const result = await addBuildToClub(club, document, saved.id, options);
      if (result.ok) return router.push(`/c/${result.page.slug}?added=1`);
      onToast(result.reason === "full" ? "The page is full: 20 builds. It's saved in My builds." : "The club page didn't load. It's saved in My builds.", "danger");
    } catch (error) {
      console.warn("Build wasn't added to the club page", error);
      onToast("That didn't go through. Check your connection and try again.", "danger");
    }
    setAdding(false);
  };

  return { club: embedded ? { name: embedded.name } : club ? { name: club.name } : null, adding, add };
}
