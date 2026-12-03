"use client";

import { useMemo, useRef, useState } from "react";
import { ShareSheet, type ShareSheetHandle } from "@/components/builds/ShareSheet";
import { Icon } from "@/components/shell/Icon";
import { buttonClass } from "@/components/ui/Button";
import type { ArchetypeFile } from "@/lib/content/types";
import type { SavedBuild } from "@/lib/create/saved";
import { draftDocument, today } from "@/lib/create/views";
import { SITE_DOMAIN } from "@/lib/site";
import { submitShareCards } from "@/lib/submit/document";
import { titleOf } from "@/lib/submit/editor";
import { makeShareLink, standInFrom } from "@/lib/submit/send";
import { SUPABASE } from "@/lib/supabase/client";
import { withoutPhoto } from "@/lib/create/photo";

// Share on a saved build (Chime, 3 Dec: "why is there not an option… to share the build?"): the Build page's Share
// build sheet (ShareSheet: Copy link, Share via…, Save images), for a build in My builds. Its /b/ link is made the
// first time it's asked for and kept for this version of the build while the site is open, so sharing twice doesn't
// store it twice. Two triggers: the lime Share build on the build's own view, and a share icon on its row.
const FAILED = "Couldn't make the link. Check your connection and try again.";
const made = new Map<string, { key: string; id: Promise<string> }>();

export function SavedShare({ saved, file, preview, variant }: { saved: SavedBuild; file: ArchetypeFile; preview: boolean; variant: "button" | "icon" }) {
  const sheet = useRef<ShareSheetHandle>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const stored = Boolean(SUPABASE) || preview;
  const archetype = file.archetypes.find((a) => a.id === saved.draft.archetype) ?? file.archetypes[0]!;
  // A share link is public: its build goes without the photo (D-150); the story images still show it.
  const key = useMemo(() => JSON.stringify(withoutPhoto(draftDocument(saved.draft, file, today()).document)), [saved.draft, file]);
  // The short id once made, so the story images print the real link (as the builder's Share card does).
  const [link, setLink] = useState<{ key: string; id: string } | null>(null);
  const shareId = link?.key === key ? link.id : null;
  const cards = useMemo(() => submitShareCards(saved.draft, file, { link: shareId, picture: saved.draft.photo ?? null, stored }), [saved.draft, file, shareId, stored]);

  const linkUrl = async (): Promise<string> => {
    const { document, ok } = draftDocument(saved.draft, file, today());
    if (!ok) throw new Error("This build doesn't pass the checks; open it in the builder first.");
    let entry = made.get(saved.id);
    if (entry?.key !== key) {
      const standIn = standInFrom({ drafts: preview, config: SUPABASE, search: window.location.search }, "share");
      const id = makeShareLink(withoutPhoto(document), { config: SUPABASE, standIn });
      entry = { key, id };
      made.set(saved.id, entry);
      // A failed try is forgotten, so the next tap tries again.
      id.catch(() => made.get(saved.id)?.id === id && made.delete(saved.id));
    }
    const id = await entry.id;
    setLink({ key, id });
    return `https://${SITE_DOMAIN}/b/${id}`;
  };

  const open = (e: React.MouseEvent) => sheet.current?.open(trigger.current, e.detail === 0);
  return (
    <>
      {variant === "button" ? (
        <button ref={trigger} type="button" data-testid="saved-share" aria-haspopup="dialog" className={buttonClass("primary", "w-full")} onClick={open}>
          Share build
        </button>
      ) : (
        <button
          ref={trigger}
          type="button"
          data-testid="saved-share"
          aria-haspopup="dialog"
          aria-label={`Share ${titleOf(saved.draft, archetype)}`}
          className="tap-target flex size-10 items-center justify-center rounded-full text-text-secondary transition-colors duration-(--dur-fast) hover:bg-hover-fill hover:text-text-primary"
          onClick={open}
        >
          <Icon name="share" size={20} />
        </button>
      )}
      <ShareSheet ref={sheet} title={titleOf(saved.draft, archetype)} share={cards} linkUrl={stored ? linkUrl : undefined} linkFailed={FAILED} noLink={!stored} />
    </>
  );
}
