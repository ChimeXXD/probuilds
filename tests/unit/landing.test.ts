import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { archetypeBuilds } from "@/lib/archetype-page";
import { loadContent } from "@/lib/content/load";
import { landingBuilds, landingCaption, landingHint } from "@/lib/landing";
import { searchIndex, searchResults } from "@/lib/search";

// The landing's build chart reads the site's own builds (combined audit, 4 Dec): its counts were typed into the page
// and named a draft on probuilds.club ("Meta Finisher", 9 builds when the site had 6; Magician 5 when it had 6).
const live = loadContent(join(process.cwd(), "content"), { includeDrafts: false, demoValues: false });
const preview = loadContent(join(process.cwd(), "content"), { includeDrafts: true, demoValues: false });

describe("landing build chart", () => {
  it("counts each archetype's builds as its page lists them, on each site", () => {
    for (const content of [live, preview]) {
      const chart = landingBuilds(content);
      for (const a of content.archetypeFile.archetypes) {
        const builds = archetypeBuilds(content.builds, a.id);
        if (builds.length === 0) continue;
        expect(chart[a.id]?.count).toBe(String(builds.length));
        expect(chart[a.id]?.title).toBe(builds[0]?.title);
      }
    }
  });

  it("names no draft on probuilds.club", () => {
    const drafts = new Set(preview.builds.filter((b) => !live.builds.some((l) => l.id === b.id)).map((b) => b.title));
    for (const b of Object.values(landingBuilds(live))) expect(drafts.has(b.title)).toBe(false);
  });

  it("says the level, body and season of the build it shows", () => {
    const b = { name: "Finisher", title: "Goated Striker Finisher build", pos: ["ST"], cm: "185", kg: "70", level: 55, count: "6", stats: [], badge: "Recommended", season: 2 };
    expect(landingCaption(b)).toBe("Goated Striker Finisher build · ST · Level 55 · 185 cm · 70 kg");
    expect(landingHint(b)).toBe("Recommended · FC 27 · Season 2");
    expect(landingHint({ badge: null, season: 3 })).toBe("Top build · FC 27 · Season 3");
  });
});

describe("search, combined audit", () => {
  const index = searchIndex(live, () => true);

  it("suggests footballers and forward archetypes, not the alphabet's first names", () => {
    expect(index.suggestions).toHaveLength(6);
    expect(index.suggestions).not.toContain("Ana de Armas");
    const footballers = new Set(index.faces.filter((f) => f.kind === "footballer").map((f) => f.title));
    for (const s of index.suggestions.slice(0, 3)) expect(footballers.has(s)).toBe(true);
    expect(index.suggestions.slice(3)).toEqual(["Spark", "Magician", "Finisher"]);
  });

  it("names the face a build was found through", () => {
    const r = searchResults(index, "2008 Ronaldo");
    const viaFace = r.builds.find((b) => b.via !== null);
    expect(viaFace?.via).toBe("2008 Ronaldo");
    expect(searchResults(index, "finisher").builds.every((b) => b.via === null)).toBe(true);
  });
});
