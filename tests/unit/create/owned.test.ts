import { describe, expect, it } from "vitest";
import { clubPath, editHash, parseEditHash, parseOwned, removeOwned, upsertOwned, type OwnedClub } from "@/lib/create/owned";

// The club pages this browser owns (D-146), and the two links: the members' /c/<slug> and the owner's edit link.
const id = "3f1c8a52-9d0e-4b2a-8f51-6a1d2c3b4e5f";
const key = "abcdefghijkmnpqrstuvwxyz";
const club: OwnedClub = { id, key, slug: "k7x2m9ab3d", name: "Protégé", addedAt: "2026-12-03T10:00:00Z" };

describe("parseOwned", () => {
  it("keeps owned pages and drops anything else", () => {
    const raw = JSON.stringify([club, { ...club }, { ...club, id: "nope" }, { ...club, id: "11111111-2222-3333-4444-555555555555", key: "short" }]);
    expect(parseOwned(raw)).toEqual([club]);
    expect(parseOwned("nope")).toEqual([]);
  });
  it("keeps a page's logo and count (D-147), and drops a record whose logo isn't one", () => {
    const withLogo = { ...club, logo: "data:image/png;base64,iVBORw0KGgo=", count: 3 };
    expect(parseOwned(JSON.stringify([withLogo]))).toEqual([withLogo]);
    expect(parseOwned(JSON.stringify([{ ...club, logo: "https://x.y/z.png" }, { ...club, id: "11111111-2222-3333-4444-555555555555", count: 99 }]))).toEqual([]);
  });
  it("adds a new page first and refreshes a known one in place", () => {
    const other = { ...club, id: "11111111-2222-3333-4444-555555555555", name: "Other" };
    const list = upsertOwned(upsertOwned([], club), other);
    expect(list.map((c) => c.name)).toEqual(["Other", "Protégé"]);
    expect(upsertOwned(list, { ...club, slug: "zzzzzzzzzz", addedAt: "later" }).find((c) => c.id === id)).toEqual({ ...club, slug: "zzzzzzzzzz" });
    expect(removeOwned(list, id)).toEqual([other]);
  });
});

describe("edit links", () => {
  it("round-trips the hash and refuses anything else", () => {
    expect(parseEditHash(editHash(id, key))).toEqual({ id, key });
    expect(parseEditHash("#edit=nope.nope")).toBeNull();
    expect(parseEditHash(`#edit=${id}`)).toBeNull();
    expect(parseEditHash("")).toBeNull();
  });
});

describe("clubPath", () => {
  it("reads the slug and the build's number (from 1)", () => {
    expect(clubPath("/c/k7x2m9ab3d")).toEqual({ slug: "k7x2m9ab3d", index: null });
    expect(clubPath("/c/k7x2m9ab3d/")).toEqual({ slug: "k7x2m9ab3d", index: null });
    expect(clubPath("/c/k7x2m9ab3d/3")).toEqual({ slug: "k7x2m9ab3d", index: 2 });
    expect(clubPath("/c/k7x2m9ab3d/0")).toBeNull();
    expect(clubPath("/c/short")).toBeNull();
    expect(clubPath("/b/k7x2m9")).toBeNull();
  });
});
