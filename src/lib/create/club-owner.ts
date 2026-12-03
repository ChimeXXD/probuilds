// What a club page's owner does from more than one place (D-147): add a build to the page (from the page itself, from
// the builder's "Add to <club>", or from My builds), and keep this device's record of the page (its slug, name, logo,
// number of builds, and which saved build each came from) in step with what the database answered.
import { CLUB_BUILDS_MAX, type ClubOptions, type ClubPage, fetchOwnedClub, updateClub } from "./clubs.ts";
import { readOwned, writeOwned } from "./local.ts";
import { type OwnedClub, upsertOwned } from "./owned.ts";

export function rememberPage(club: OwnedClub, page: ClubPage, sources: string[] = club.sources ?? []): OwnedClub {
  const next: OwnedClub = { ...club, slug: page.slug, name: page.name, logo: page.logo, count: page.builds.length, sources: sources.slice(0, page.builds.length) };
  writeOwned(upsertOwned(readOwned(), next));
  return next;
}

export type AddResult = { ok: true; page: ClubPage } | { ok: false; reason: "full" | "missing" };

/** Adds one build document to the end of the page, reading the page first so another device's changes stay. */
export async function addBuildToClub(club: OwnedClub, document: Record<string, unknown>, sourceId: string, o: ClubOptions): Promise<AddResult> {
  const page = await fetchOwnedClub(club.id, club.key, o);
  if (!page) return { ok: false, reason: "missing" };
  if (page.builds.length >= CLUB_BUILDS_MAX) return { ok: false, reason: "full" };
  const sources = page.builds.map((_, i) => club.sources?.[i] ?? "");
  const next = await updateClub(club.id, club.key, { name: page.name, note: page.note, builds: [...page.builds, document] }, o);
  rememberPage(club, next, [...sources, sourceId]);
  return { ok: true, page: next };
}
