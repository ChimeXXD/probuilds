"use client";

import { useEffect, useRef, useState } from "react";
import { readSaved, writeSaved } from "@/lib/create/local";
import { newSavedId, saveDraft } from "@/lib/create/saved";
import type { SubmitDraft } from "@/lib/submit/editor";

// Save to My builds (D-146): the editor saves its draft into this browser's list, over the build it opened from My
// builds (/create?edit=<id>) or as a new one. The address keeps ?edit=<id>, so a reload keeps editing the same build.
const SAVED = "Saved to My builds.";
const SAVED_CHANGES = "Changes saved in My builds.";
const FULL = "My builds is full. Delete a build there to save this one.";
const NO_STORAGE = "This browser didn't let us save. Private browsing can block it.";

function markEditing(id: string | null) {
  const url = new URL(window.location.href);
  if (id) url.searchParams.set("edit", id);
  else url.searchParams.delete("edit");
  window.history.replaceState(window.history.state, "", url);
}

export function useSaveDraft({
  draft,
  onOpen,
  onToast,
}: {
  draft: SubmitDraft;
  /** A saved build was opened from the address: load it into the editor. */
  onOpen: (draft: SubmitDraft) => void;
  onToast: (message: string, tone: "success" | "danger") => void;
}) {
  // The saved build being edited, or null for a new one.
  const [editing, setEditing] = useState<string | null>(null);
  const open = useRef(onOpen);

  // Read once from the address: a known id opens that build; an unknown one is dropped from the address.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("edit");
    if (!id) return;
    const saved = readSaved().find((b) => b.id === id);
    if (!saved) return markEditing(null);
    open.current(saved.draft);
    const frame = requestAnimationFrame(() => setEditing(saved.id));
    return () => cancelAnimationFrame(frame);
  }, []);

  const save = (): boolean => {
    const result = saveDraft(readSaved(), draft, { id: editing, now: new Date().toISOString(), newId: newSavedId });
    if (!result.ok) {
      onToast(FULL, "danger");
      return false;
    }
    if (!writeSaved(result.list)) {
      onToast(NO_STORAGE, "danger");
      return false;
    }
    onToast(editing ? SAVED_CHANGES : SAVED, "success");
    setEditing(result.id);
    markEditing(result.id);
    return true;
  };

  /** Starts a new build: no longer editing a saved one. */
  const forget = () => {
    setEditing(null);
    markEditing(null);
  };

  return { editing, save, forget };
}
