// Club pages (D-146): a club owner's private page of builds, opened by members at probuilds.club/c/<slug>. Seven calls
// to database functions (docs/supabase-schema.sql, "Club pages"): club_page(slug) reads one page for its members;
// create_club_page makes one and answers its private id, edit key and members' slug; owned_club_page, update_club_page,
// set_club_logo, new_club_link and delete_club_page each need the id and key. The tables stay closed to the browser's anon key.
// With no database (the preview and CI, D-96), a stand-in keeps pages in this browser's localStorage, so the whole
// flow can be tried on one device; ?club=fail makes it fail. The live site never has a stand-in.
import { rpc, type SupabaseConfig, SupabaseError } from "../supabase/client.ts";
import { isLogo } from "./logo.ts";
import { CLUB_SLUG, EDIT_KEY, PAGE_ID } from "./owned.ts";

export { isLogo, LOGO_MAX } from "./logo.ts";

export const NAME_MAX = 40;
export const NOTE_MAX = 200;
/** Builds on one page. */
export const CLUB_BUILDS_MAX = 20;

export interface ClubPage {
  slug: string;
  name: string;
  note: string;
  logo: string;
  /** Build documents (docs/FORMAT.md §Build, drafts), checked again by asSharedBuild before one is shown. */
  builds: Record<string, unknown>[];
  updatedAt: string;
}

export interface ClubOptions {
  config: SupabaseConfig | null;
  /** The preview's stand-in; null on a build with its database, and on the live site. */
  standIn: ClubStandIn | null;
  fetch?: typeof fetch;
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** What the database (or the stand-in) answered, as a page, or null when it isn't one. */
export function asClubPage(v: unknown): ClubPage | null {
  if (!isObj(v)) return null;
  const { slug, name, note, builds, updated_at: updatedAt } = v;
  const logo = v.logo ?? "";
  if (typeof slug !== "string" || !CLUB_SLUG.test(slug)) return null;
  if (typeof name !== "string" || name.trim().length === 0 || name.length > NAME_MAX) return null;
  if (typeof note !== "string" || note.length > NOTE_MAX) return null;
  if (!Array.isArray(builds) || builds.length > CLUB_BUILDS_MAX || !builds.every(isObj)) return null;
  if (!isLogo(logo)) return null;
  return { slug, name, note, logo, builds, updatedAt: typeof updatedAt === "string" ? updatedAt : "" };
}

export interface NewClub {
  id: string;
  key: string;
  slug: string;
}

const asNewClub = (v: unknown): NewClub | null =>
  isObj(v) && typeof v.id === "string" && PAGE_ID.test(v.id) && typeof v.key === "string" && EDIT_KEY.test(v.key) && typeof v.slug === "string" && CLUB_SLUG.test(v.slug)
    ? { id: v.id, key: v.key, slug: v.slug }
    : null;

/** The page's fields as the functions take them. */
export interface ClubFields {
  name: string;
  note: string;
  builds: Record<string, unknown>[];
}

export function checkFields({ name, note, builds }: ClubFields): string | null {
  if (name.trim().length === 0) return "Give the page a name.";
  if (name.length > NAME_MAX) return `Keep the name to ${NAME_MAX} letters.`;
  if (note.length > NOTE_MAX) return `Keep the note to ${NOTE_MAX} letters.`;
  if (builds.length > CLUB_BUILDS_MAX) return `A page holds up to ${CLUB_BUILDS_MAX} builds.`;
  return null;
}

const bad = (what: string) => new SupabaseError("http", `The database didn't answer with ${what}`);

/** The members' view of one page; null when there's no such page (or it was deleted, or its link was replaced). */
export async function fetchClub(slug: string, o: ClubOptions): Promise<ClubPage | null> {
  if (!CLUB_SLUG.test(slug)) return null;
  if (!o.config) return o.standIn ? standInCall(o.standIn, (db) => viewOf(Object.values(db).find((p) => p.slug === slug && !p.removed))) : null;
  return asClubPage(await rpc(o.config, "club_page", { page_slug: slug }, { method: "GET" }, o.fetch));
}

export async function createClub(fields: ClubFields, o: ClubOptions): Promise<NewClub> {
  if (!o.config) {
    if (!o.standIn) throw new SupabaseError("network", "No database is set up for this site");
    return standInCall(o.standIn, (db) => {
      const page: StandInPage = { id: crypto.randomUUID(), key: randomText(24), slug: randomText(10), ...clean(fields), updatedAt: new Date().toISOString(), removed: false };
      db[page.id] = page;
      return { id: page.id, key: page.key, slug: page.slug };
    }, true);
  }
  const made = asNewClub(await rpc(o.config, "create_club_page", { page_name: fields.name, page_note: fields.note, page_builds: fields.builds }, {}, o.fetch));
  if (!made) throw bad("a new club page");
  return made;
}

/** The owner's view (any device with the edit link); null when the id and key don't match a page. */
export async function fetchOwnedClub(id: string, key: string, o: ClubOptions): Promise<ClubPage | null> {
  if (!PAGE_ID.test(id) || !EDIT_KEY.test(key)) return null;
  if (!o.config) return o.standIn ? standInCall(o.standIn, (db) => viewOf(owned(db, id, key))) : null;
  return asClubPage(await rpc(o.config, "owned_club_page", { page_id: id, edit_key: key }, {}, o.fetch));
}

export async function updateClub(id: string, key: string, fields: ClubFields, o: ClubOptions): Promise<ClubPage> {
  if (!o.config) {
    if (!o.standIn) throw new SupabaseError("network", "No database is set up for this site");
    return standInCall(o.standIn, (db) => {
      const page = owned(db, id, key);
      if (!page) throw new SupabaseError("http", "not your club page", 403);
      Object.assign(page, clean(fields), { updatedAt: new Date().toISOString() });
      return viewOf(page)!;
    }, true);
  }
  const page = asClubPage(await rpc(o.config, "update_club_page", { page_id: id, edit_key: key, page_name: fields.name, page_note: fields.note, page_builds: fields.builds }, {}, o.fetch));
  if (!page) throw bad("the club page");
  return page;
}

/** Puts on (or, with "", takes off) the club's logo. */
export async function setClubLogo(id: string, key: string, logo: string, o: ClubOptions): Promise<ClubPage> {
  if (!isLogo(logo)) throw new SupabaseError("http", "That picture can't be a logo");
  if (!o.config) {
    if (!o.standIn) throw new SupabaseError("network", "No database is set up for this site");
    return standInCall(o.standIn, (db) => {
      const page = owned(db, id, key);
      if (!page) throw new SupabaseError("http", "not your club page", 403);
      Object.assign(page, { logo, updatedAt: new Date().toISOString() });
      return viewOf(page)!;
    }, true);
  }
  const page = asClubPage(await rpc(o.config, "set_club_logo", { page_id: id, edit_key: key, page_logo: logo }, {}, o.fetch));
  if (!page) throw bad("the club page");
  return page;
}

/** A new members' link: the old one stops working at once. Answers the new slug. */
export async function newClubLink(id: string, key: string, o: ClubOptions): Promise<string> {
  if (!o.config) {
    if (!o.standIn) throw new SupabaseError("network", "No database is set up for this site");
    return standInCall(o.standIn, (db) => {
      const page = owned(db, id, key);
      if (!page) throw new SupabaseError("http", "not your club page", 403);
      page.slug = randomText(10);
      return page.slug;
    }, true);
  }
  const slug = await rpc<unknown>(o.config, "new_club_link", { page_id: id, edit_key: key }, {}, o.fetch);
  if (typeof slug !== "string" || !CLUB_SLUG.test(slug)) throw bad("a new link");
  return slug;
}

export async function deleteClub(id: string, key: string, o: ClubOptions): Promise<void> {
  if (!o.config) {
    if (!o.standIn) throw new SupabaseError("network", "No database is set up for this site");
    return standInCall(o.standIn, (db) => {
      const page = owned(db, id, key);
      if (page) page.removed = true;
    }, true);
  }
  await rpc(o.config, "delete_club_page", { page_id: id, edit_key: key }, {}, o.fetch);
}

// The stand-in (preview only): one browser's pretend database.
export interface ClubStandIn {
  fail: boolean;
  delayMs: number;
  storage: Pick<Storage, "getItem" | "setItem">;
}
interface StandInPage extends ClubFields {
  logo?: string;
  id: string;
  key: string;
  slug: string;
  updatedAt: string;
  removed: boolean;
}
export const STAND_IN_KEY = "probuilds.standin.clubs.v1";

/** The stand-in for this page, on the preview with no database only: ?club=fail makes every call fail. */
export function clubStandInFrom({ drafts, config, search, storage }: { drafts: boolean; config: SupabaseConfig | null; search: string; storage: ClubStandIn["storage"] }): ClubStandIn | null {
  if (!drafts || config) return null;
  return { fail: new URLSearchParams(search).get("club") === "fail", delayMs: 400, storage };
}

async function standInCall<T>(s: ClubStandIn, run: (db: Record<string, StandInPage>) => T, writes = false): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, s.delayMs));
  if (s.fail) throw new SupabaseError("network", "The preview's stand-in was asked to fail");
  let db: Record<string, StandInPage> = {};
  try {
    const parsed: unknown = JSON.parse(s.storage.getItem(STAND_IN_KEY) ?? "{}");
    if (isObj(parsed)) db = parsed as Record<string, StandInPage>;
  } catch {
    db = {};
  }
  const result = run(db);
  if (writes) s.storage.setItem(STAND_IN_KEY, JSON.stringify(db));
  return result;
}

const owned = (db: Record<string, StandInPage>, id: string, key: string) => {
  const page = db[id];
  return page && page.key === key && !page.removed ? page : undefined;
};
const viewOf = (page: StandInPage | undefined): ClubPage | null =>
  page ? asClubPage({ slug: page.slug, name: page.name, note: page.note, logo: page.logo ?? "", builds: page.builds, updated_at: page.updatedAt }) : null;
const clean = (f: ClubFields): ClubFields => ({ name: f.name.trim(), note: f.note.trim(), builds: f.builds });
const randomText = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => "abcdefghijkmnpqrstuvwxyz23456789"[b % 32]).join("");
