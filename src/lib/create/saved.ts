// My builds (D-146, 3 Dec): the builds a player saves from Create, kept in this browser only (no sign-up). Pure
// functions over the list, so they can be tested without a browser; src/lib/create/local.ts reads and writes the
// list in localStorage. What comes back from storage is never trusted (CLAUDE.md rule 6): anything that isn't a
// saved build is dropped, not shown.
import type { SubmitDraft } from "../submit/editor.ts";
import { isPhoto } from "./photo.ts";

export interface SavedBuild {
  /** Eight letters and digits, made on this device. */
  id: string;
  draft: SubmitDraft;
  /** ISO time it was last saved. */
  savedAt: string;
}

/** A player can keep this many; the oldest stays until they delete one (the save says so). */
export const SAVED_MAX = 100;

const ALPHABET = "abcdefghijkmnpqrstuvwxyz23456789";
const ID = /^[a-z0-9]{8}$/;

/** A new id from the browser's random source (32 symbols, as the database's share ids). */
export function newSavedId(random: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  return Array.from(random(8), (b) => ALPHABET[b % 32]).join("");
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isInt = (v: unknown, min: number, max: number) => typeof v === "number" && Number.isInteger(v) && v >= min && v <= max;
const isText = (v: unknown, max: number) => typeof v === "string" && v.length <= max;
const isTextList = (v: unknown, maxItems: number) => Array.isArray(v) && v.length <= maxItems && v.every((x) => isText(x, 60));

/** True for an editor draft as SubmitDraft describes it (the editor's own limits, loosely). */
export function isDraft(v: unknown): v is SubmitDraft {
  if (!isObj(v)) return false;
  return (
    isText(v.archetype, 40) &&
    isTextList(v.positions, 12) &&
    isInt(v.level, 1, 100) &&
    isInt(v.heightCm, 100, 250) &&
    isInt(v.weightKg, 30, 200) &&
    Array.isArray(v.attributes) &&
    v.attributes.length <= 40 &&
    v.attributes.every((a) => isObj(a) && isText(a.name, 40) && isInt(a.value, 0, 100)) &&
    isInt(v.skillMoves, 1, 5) &&
    isInt(v.weakFoot, 1, 5) &&
    Array.isArray(v.plus) &&
    v.plus.length === 2 &&
    v.plus.every((p) => isText(p, 60)) &&
    isTextList(v.regular, 20) &&
    isText(v.title, 80) &&
    isText(v.credit, 80) &&
    (v.photo === undefined || isPhoto(v.photo))
  );
}

const isSaved = (v: unknown): v is SavedBuild =>
  isObj(v) && typeof v.id === "string" && ID.test(v.id) && typeof v.savedAt === "string" && !Number.isNaN(Date.parse(v.savedAt)) && isDraft(v.draft);

/** The list as stored (JSON), newest first; anything else in it is dropped. */
export function parseSaved(raw: string | null): SavedBuild[] {
  if (!raw) return [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  const seen = new Set<string>();
  return data
    .filter(isSaved)
    .filter((b) => !seen.has(b.id) && Boolean(seen.add(b.id)))
    .sort((a, b) => b.savedAt.localeCompare(a.savedAt))
    .slice(0, SAVED_MAX);
}

export type SaveResult = { ok: true; list: SavedBuild[]; id: string } | { ok: false; reason: "full" };

/**
 * Saves `draft`: over the build with `id` when it is still in the list, else as a new build at the top. A new build
 * past SAVED_MAX isn't saved (the player deletes one first); nothing is dropped behind their back.
 */
export function saveDraft(list: SavedBuild[], draft: SubmitDraft, { id, now, newId }: { id?: string | null; now: string; newId: () => string }): SaveResult {
  const copy = structuredClone(draft);
  if (id && list.some((b) => b.id === id)) {
    return { ok: true, id, list: [{ id, draft: copy, savedAt: now }, ...list.filter((b) => b.id !== id)] };
  }
  if (list.length >= SAVED_MAX) return { ok: false, reason: "full" };
  let fresh = newId();
  while (list.some((b) => b.id === fresh)) fresh = newId();
  return { ok: true, id: fresh, list: [{ id: fresh, draft: copy, savedAt: now }, ...list] };
}

export const removeSaved = (list: SavedBuild[], id: string) => list.filter((b) => b.id !== id);

/** A copy of a saved build, named "<name> (copy)", at the top. */
export function duplicateSaved(list: SavedBuild[], id: string, { now, newId }: { now: string; newId: () => string }): SaveResult {
  const from = list.find((b) => b.id === id);
  if (!from) return { ok: true, id, list };
  const title = from.draft.title.trim() ? `${from.draft.title.trim()} (copy)`.slice(0, 40) : "";
  return saveDraft(list, { ...from.draft, title }, { now, newId });
}
