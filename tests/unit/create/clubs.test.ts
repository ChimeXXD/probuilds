import { describe, expect, it, vi } from "vitest";
import { checkFields, clubStandInFrom, createClub, deleteClub, fetchClub, fetchOwnedClub, isLogo, LOGO_MAX, newClubLink, setClubLogo, STAND_IN_KEY, updateClub } from "@/lib/create/clubs";
import { SupabaseError } from "@/lib/supabase/client";

// Club pages (D-146): the database functions, and the preview's stand-in that keeps them in this browser.
const config = { url: "https://abc.supabase.co", anonKey: "anon" };
const id = "3f1c8a52-9d0e-4b2a-8f51-6a1d2c3b4e5f";
const key = "abcdefghijkmnpqrstuvwxyz";
const build = { id: "my-finisher", status: "draft" };
const page = { slug: "k7x2m9ab3d", name: "Protégé", note: "Wear these on Friday", builds: [build], updated_at: "2026-12-03T10:00:00Z" };

const answer = (status: number, body: unknown) =>
  vi.fn(async () => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));
const call = (fetch: ReturnType<typeof answer>) => {
  const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
  return { url, method: init.method, body: init.body ? JSON.parse(String(init.body)) : null };
};

describe("with the database", () => {
  it("reads a page for its members with GET club_page", async () => {
    const fetch = answer(200, page);
    expect(await fetchClub("k7x2m9ab3d", { config, standIn: null, fetch })).toEqual({
      slug: page.slug,
      name: page.name,
      note: page.note,
      logo: "",
      builds: page.builds,
      updatedAt: page.updated_at,
    });
    expect(call(fetch)).toEqual({ url: "https://abc.supabase.co/rest/v1/rpc/club_page?page_slug=k7x2m9ab3d", method: "GET", body: null });
  });
  it("is null for no page, a malformed answer, or a malformed slug (without asking)", async () => {
    expect(await fetchClub("k7x2m9ab3d", { config, standIn: null, fetch: answer(200, null) })).toBeNull();
    expect(await fetchClub("k7x2m9ab3d", { config, standIn: null, fetch: answer(200, { ...page, builds: "x" }) })).toBeNull();
    const fetch = answer(200, page);
    expect(await fetchClub("BAD", { config, standIn: null, fetch })).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });
  it("creates a page and answers its id, key and slug", async () => {
    const fetch = answer(200, { id, key, slug: "k7x2m9ab3d" });
    expect(await createClub({ name: "Protégé", note: "", builds: [build] }, { config, standIn: null, fetch })).toEqual({ id, key, slug: "k7x2m9ab3d" });
    expect(call(fetch)).toEqual({ url: "https://abc.supabase.co/rest/v1/rpc/create_club_page", method: "POST", body: { page_name: "Protégé", page_note: "", page_builds: [build] } });
    await expect(createClub({ name: "x", note: "", builds: [] }, { config, standIn: null, fetch: answer(200, { id }) })).rejects.toBeInstanceOf(SupabaseError);
  });
  it("updates, makes a new link and deletes with the id and key", async () => {
    const up = answer(200, page);
    expect((await updateClub(id, key, { name: "Protégé", note: "n", builds: [] }, { config, standIn: null, fetch: up })).slug).toBe("k7x2m9ab3d");
    expect(call(up).body).toEqual({ page_id: id, edit_key: key, page_name: "Protégé", page_note: "n", page_builds: [] });
    expect(await newClubLink(id, key, { config, standIn: null, fetch: answer(200, "zzzzzzzzzz") })).toBe("zzzzzzzzzz");
    const del = answer(200, null);
    await deleteClub(id, key, { config, standIn: null, fetch: del });
    expect(call(del).url).toBe("https://abc.supabase.co/rest/v1/rpc/delete_club_page");
  });
  it("fails when the database refuses (not the owner, or a rate limit)", async () => {
    await expect(updateClub(id, key, { name: "a", note: "", builds: [] }, { config, standIn: null, fetch: answer(403, { message: "not your club page", code: "42501" }) })).rejects.toBeInstanceOf(SupabaseError);
  });
});

describe("with no database", () => {
  it("never pretends on the live site", async () => {
    await expect(createClub({ name: "a", note: "", builds: [] }, { config: null, standIn: null })).rejects.toBeInstanceOf(SupabaseError);
    expect(await fetchClub("k7x2m9ab3d", { config: null, standIn: null })).toBeNull();
  });
  it("on the preview, the stand-in keeps pages in this browser: create, read, edit, new link, delete", async () => {
    const store = new Map<string, string>();
    const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
    const standIn = { fail: false, delayMs: 0, storage };
    const o = { config: null, standIn };
    const made = await createClub({ name: " Protégé ", note: "", builds: [build] }, o);
    expect(store.has(STAND_IN_KEY)).toBe(true);
    expect((await fetchClub(made.slug, o))?.name).toBe("Protégé");
    expect(await fetchOwnedClub(made.id, "wrongwrongwrongwrongwron", o)).toBeNull();
    await updateClub(made.id, made.key, { name: "Protégé FC", note: "Friday", builds: [] }, o);
    expect((await fetchOwnedClub(made.id, made.key, o))?.name).toBe("Protégé FC");
    const fresh = await newClubLink(made.id, made.key, o);
    expect(await fetchClub(made.slug, o)).toBeNull();
    expect((await fetchClub(fresh, o))?.note).toBe("Friday");
    await setClubLogo(made.id, made.key, LOGO, o);
    expect((await fetchClub(fresh, o))?.logo).toBe(LOGO);
    await deleteClub(made.id, made.key, o);
    expect(await fetchClub(fresh, o)).toBeNull();
    await expect(createClub({ name: "a", note: "", builds: [] }, { config: null, standIn: { ...standIn, fail: true } })).rejects.toBeInstanceOf(SupabaseError);
  });
  it("has a stand-in on the preview only, and never beside a database", () => {
    const storage = { getItem: () => null, setItem: () => undefined };
    expect(clubStandInFrom({ drafts: false, config: null, search: "", storage })).toBeNull();
    expect(clubStandInFrom({ drafts: true, config, search: "", storage })).toBeNull();
    expect(clubStandInFrom({ drafts: true, config: null, search: "?club=fail", storage })?.fail).toBe(true);
  });
});

describe("checkFields", () => {
  it("asks for a name and keeps the note and the list short", () => {
    expect(checkFields({ name: " ", note: "", builds: [] })).toBe("Give the page a name.");
    expect(checkFields({ name: "a".repeat(41), note: "", builds: [] })).toMatch(/40/);
    expect(checkFields({ name: "a", note: "n".repeat(201), builds: [] })).toMatch(/200/);
    expect(checkFields({ name: "a", note: "", builds: Array(21).fill(build) })).toMatch(/20 builds/);
    expect(checkFields({ name: "Protégé", note: "", builds: [build] })).toBeNull();
  });
});

const LOGO = "data:image/png;base64,iVBORw0KGgo=";
describe("logos (D-147)", () => {
  it("are small PNG, JPEG or WebP data: URLs, or none; never SVG or a web address", () => {
    expect(isLogo("")).toBe(true);
    expect(isLogo(LOGO)).toBe(true);
    expect(isLogo("data:image/webp;base64,UklGRg==")).toBe(true);
    expect(isLogo("data:image/svg+xml;base64,PHN2Zz4=")).toBe(false);
    expect(isLogo("https://example.com/crest.png")).toBe(false);
    expect(isLogo(`data:image/png;base64,${"A".repeat(LOGO_MAX)}`)).toBe(false);
  });
  it("a page whose logo isn't one isn't a page; setClubLogo sends set_club_logo with the id and key", async () => {
    expect(await fetchClub("k7x2m9ab3d", { config, standIn: null, fetch: answer(200, { ...page, logo: "javascript:alert(1)" }) })).toBeNull();
    const fetch = answer(200, { ...page, logo: LOGO });
    expect((await setClubLogo(id, key, LOGO, { config, standIn: null, fetch })).logo).toBe(LOGO);
    expect(call(fetch).body).toEqual({ page_id: id, edit_key: key, page_logo: LOGO });
    await expect(setClubLogo(id, key, "data:image/svg+xml;base64,PHN2Zz4=", { config, standIn: null, fetch })).rejects.toBeInstanceOf(SupabaseError);
  });
});
