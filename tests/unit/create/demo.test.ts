import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadContent } from "@/lib/content/load";
import { asClubPage, STAND_IN_KEY } from "@/lib/create/clubs";
import { DEMO_SLUG, makeDemo } from "@/lib/create/demo";
import { demoMark, refreshDemo } from "@/lib/create/demo-seed";
import { parseSaved } from "@/lib/create/saved";
import { asSharedBuild } from "@/lib/shared-build";

// The preview's demo (D-148): Protégé FC's page with a whole XI (a left and a right back), and two for My builds.
const { archetypeFile, builds } = loadContent(join(process.cwd(), "content"), { includeDrafts: true });
const demo = makeDemo(builds, archetypeFile, "2026-12-03");

describe("demo", () => {
  it("is a whole club page: crest, an XI in ten archetypes with a left and a right back, each one a build the site shows", () => {
    expect(asClubPage({ ...demo.page, updated_at: demo.page.updatedAt })).not.toBeNull();
    expect(demo.page.slug).toBe(DEMO_SLUG);
    expect(demo.page.logo).toMatch(/^data:image\/jpeg;base64,/);
    expect(demo.page.builds).toHaveLength(11);
    expect(new Set(demo.page.builds.map((b) => b.archetype)).size).toBe(10);
    const positions = demo.page.builds.flatMap((b) => b.positions as string[]);
    for (const p of ["GK", "LB", "CB", "RB", "CDM", "CM", "CAM", "LW", "ST"]) expect(positions, p).toContain(p);
    for (const b of demo.page.builds) expect(asSharedBuild(b, archetypeFile), String(b.title)).not.toBeNull();
  });
  it("gives My builds two builds in archetypes the club page doesn't use", () => {
    expect(parseSaved(JSON.stringify(demo.saved))).toHaveLength(2);
    const club = new Set(demo.page.builds.map((b) => b.archetype));
    for (const s of demo.saved) expect(club.has(s.draft.archetype)).toBe(false);
  });
  it("a page loaded from an older demo is brought up to date when opened; the current one, or a deleted one, is left alone", () => {
    const store = new Map<string, string>();
    const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
    const old = { id: demo.id, key: demo.key, slug: demo.page.slug, name: demo.page.name, note: "", logo: "", builds: demo.page.builds.slice(0, 10), updatedAt: "2026-12-02T09:00:00.000Z", removed: false };
    store.set(STAND_IN_KEY, JSON.stringify({ [demo.id]: old }));
    expect(refreshDemo(demo, storage)).toBe(true);
    const page = JSON.parse(store.get(STAND_IN_KEY)!)[demo.id];
    expect(page.builds).toHaveLength(11);
    expect(page.demo).toBe(demoMark(demo));
    // The owner's changes to the current demo stay; the same demo made on another day has the same mark.
    store.set(STAND_IN_KEY, JSON.stringify({ [demo.id]: { ...page, builds: page.builds.slice(0, 5) } }));
    expect(refreshDemo(demo, storage)).toBe(false);
    expect(demoMark(makeDemo(builds, archetypeFile, "2026-12-04"))).toBe(demoMark(demo));
    store.set(STAND_IN_KEY, JSON.stringify({ [demo.id]: { ...old, removed: true } }));
    expect(refreshDemo(demo, storage)).toBe(false);
  });
});
