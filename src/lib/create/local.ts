// This browser's copy of My builds and of the club pages it owns (D-146), in localStorage. Reads are parsed with the
// pure checks in saved.ts and owned.ts; every write tells the open page (and other tabs, through the storage event)
// so lists stay in step. A browser that refuses storage (private mode, full) makes writes return false.
import { type OwnedClub, parseOwned } from "./owned.ts";
import { parseSaved, type SavedBuild } from "./saved.ts";

export const BUILDS_KEY = "probuilds.my-builds.v1";
export const CLUBS_KEY = "probuilds.my-clubs.v1";
const EVENT = "probuilds:create-store";

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(EVENT));
  return true;
}

// Cached by the raw string, so useSyncExternalStore gets the same array until storage changes.
const cache = new Map<string, { raw: string | null; value: unknown }>();
function cached<T>(key: string, parse: (raw: string | null) => T): T {
  const raw = read(key);
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  const value = parse(raw);
  cache.set(key, { raw, value });
  return value;
}

export const readSaved = (): SavedBuild[] => cached(BUILDS_KEY, parseSaved);
export const writeSaved = (list: SavedBuild[]) => write(BUILDS_KEY, list);
export const readOwned = (): OwnedClub[] => cached(CLUBS_KEY, parseOwned);
export const writeOwned = (list: OwnedClub[]) => write(CLUBS_KEY, list);

/** Calls `listener` when either list changes, here or in another tab. */
export function subscribe(listener: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === BUILDS_KEY || e.key === CLUBS_KEY) listener();
  };
  window.addEventListener(EVENT, listener);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, listener);
    window.removeEventListener("storage", onStorage);
  };
}

const EMPTY: never[] = [];
/** For useSyncExternalStore's server snapshot: the static page renders with nothing saved. */
export const emptyList = <T,>(): T[] => EMPTY;
