// The club pages this browser owns (D-146): each one's private id and edit key (the edit link's two halves), its
// members' link and its name, so Create → Club pages can list and edit them. The key is the only proof of ownership:
// it lives here and in the edit link, never on the members' page. Pure functions; local.ts stores the list.
import { isLogo } from "./logo.ts";

export interface OwnedClub {
  /** The page's private id (a UUID): only the owner's edit link carries it. */
  id: string;
  /** The edit key the database checks before any change. */
  key: string;
  /** The members' link: probuilds.club/c/<slug>. Changes when the owner makes a new link. */
  slug: string;
  name: string;
  addedAt: string;
  /**
   * Which saved build (My builds id) each of the page's builds came from, in the page's order ("" when unknown), so
   * the owner can update one after changing it in My builds. Kept on this device only.
   */
  sources?: string[];
  /** The page's logo and number of builds when this device last saw it, for the list of pages (D-147). */
  logo?: string;
  count?: number;
}

export const PAGE_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export const EDIT_KEY = /^[a-z0-9]{24}$/;
export const CLUB_SLUG = /^[a-z0-9]{10}$/;

const isOwned = (v: unknown): v is OwnedClub => {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.id === "string" &&
    PAGE_ID.test(o.id) &&
    typeof o.key === "string" &&
    EDIT_KEY.test(o.key) &&
    typeof o.slug === "string" &&
    CLUB_SLUG.test(o.slug) &&
    typeof o.name === "string" &&
    o.name.length <= 80 &&
    typeof o.addedAt === "string" &&
    (o.logo === undefined || isLogo(o.logo)) &&
    (o.count === undefined || (Number.isInteger(o.count) && (o.count as number) >= 0 && (o.count as number) <= 20)) &&
    (o.sources === undefined || (Array.isArray(o.sources) && o.sources.length <= 20 && o.sources.every((s) => typeof s === "string" && s.length <= 8)))
  );
};

/** The stored list, newest first; anything that isn't an owned page is dropped. */
export function parseOwned(raw: string | null): OwnedClub[] {
  if (!raw) return [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  const seen = new Set<string>();
  return data.filter(isOwned).filter((c) => !seen.has(c.id) && Boolean(seen.add(c.id)));
}

/** Adds or refreshes a page (by id), keeping it where it was or putting a new one first. */
export function upsertOwned(list: OwnedClub[], club: OwnedClub): OwnedClub[] {
  return list.some((c) => c.id === club.id) ? list.map((c) => (c.id === club.id ? { ...club, addedAt: c.addedAt } : c)) : [club, ...list];
}

export const removeOwned = (list: OwnedClub[], id: string) => list.filter((c) => c.id !== id);

/** The edit link's hash, "#edit=<id>.<key>": in the hash, so it never reaches a server log. */
export const editHash = (id: string, key: string) => `#edit=${id}.${key}`;

/** "#edit=<id>.<key>" → its two halves, or null for anything else. */
export function parseEditHash(hash: string): { id: string; key: string } | null {
  const m = /^#edit=([0-9a-f-]{36})\.([a-z0-9]{24})$/.exec(hash.trim());
  if (!m || !PAGE_ID.test(m[1]!) || !EDIT_KEY.test(m[2]!)) return null;
  return { id: m[1]!, key: m[2]! };
}

/** "/c/<slug>" or "/c/<slug>/<n>" (n from 1) → the slug and the build's index (from 0), or null. */
export function clubPath(path: string): { slug: string; index: number | null } | null {
  const m = /^\/c\/([^/]+)(?:\/(\d{1,2}))?\/?$/.exec(path);
  if (!m || !CLUB_SLUG.test(m[1]!)) return null;
  const n = m[2] === undefined ? null : Number(m[2]);
  if (n !== null && n < 1) return null;
  return { slug: m[1]!, index: n === null ? null : n - 1 };
}
