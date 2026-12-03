"use client";

import { Icon } from "@/components/shell/Icon";
import { buttonClass } from "@/components/ui/Button";
import type { ArchetypeFile } from "@/lib/content/types";
import { readSaved, writeSaved } from "@/lib/create/local";
import { newSavedId, saveDraft } from "@/lib/create/saved";
import { documentDraft } from "@/lib/create/views";

/** A build from a club page into this browser's My builds, as the member's own copy. */
export function keepClubBuild(doc: Record<string, unknown>, file: ArchetypeFile, say: (m: string, t?: "success" | "danger") => void) {
  const draft = documentDraft(doc, file);
  if (!draft) return say("This build can't be saved. Ask your club for a new one.", "danger");
  const result = saveDraft(readSaved(), draft, { now: new Date().toISOString(), newId: newSavedId });
  if (!result.ok) return say("My builds is full. Delete a build there to save this one.", "danger");
  if (!writeSaved(result.list)) return say("This browser didn't let us save. Private browsing can block it.", "danger");
  say("Saved to My builds. Change it there to make it yours.");
}

/** A member's Save on a build row: the plus, with "Save" beside it from tablet up. */
export function SaveToMine({ onSave }: { onSave: () => void }) {
  return (
    <button type="button" data-testid="club-save-build" aria-label="Save to My builds" className={buttonClass("secondary", "px-3", "small", "surface")} onClick={onSave}>
      <Icon name="plus" size={16} />
      <span className="hidden tablet:inline">Save</span>
    </button>
  );
}
