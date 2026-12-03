"use client";

import { useSyncExternalStore } from "react";
import { readOwned, readSaved, subscribe } from "@/lib/create/local";
import type { OwnedClub } from "@/lib/create/owned";
import type { SavedBuild } from "@/lib/create/saved";

// My builds and the owned club pages as React state, kept in step with localStorage (src/lib/create/local.ts). The
// static page renders with neither (null), so a list never flashes "nothing saved" before the browser reads it.
const notYet = () => null;

export function useSavedBuilds(): SavedBuild[] | null {
  return useSyncExternalStore(subscribe, readSaved, notYet);
}

export function useOwnedClubs(): OwnedClub[] | null {
  return useSyncExternalStore(subscribe, readOwned, notYet);
}
