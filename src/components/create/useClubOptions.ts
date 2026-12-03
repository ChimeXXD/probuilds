"use client";

import { useEffect, useState } from "react";
import { type ClubOptions, clubStandInFrom } from "@/lib/create/clubs";
import { SUPABASE } from "@/lib/supabase/client";

// How Create's club pages reach the database (D-146): the live site's Supabase project, or on the preview (no
// database) the stand-in in this browser's localStorage. Null until the browser has read the address (?club=fail).
export function useClubOptions(preview: boolean): ClubOptions | null {
  const [options, setOptions] = useState<ClubOptions | null>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() =>
      setOptions({ config: SUPABASE, standIn: clubStandInFrom({ drafts: preview, config: SUPABASE, search: window.location.search, storage: window.localStorage }) }),
    );
    return () => cancelAnimationFrame(frame);
  }, [preview]);
  return options;
}

/** The members' link and the owner's edit link, on this site's own address (the preview's on the preview). */
export const membersLink = (slug: string) => `${window.location.origin}/c/${slug}`;
export const editLink = (id: string, key: string) => `${window.location.origin}/create/clubs#edit=${id}.${key}`;

/** Copies `text`; false when the browser refuses. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
