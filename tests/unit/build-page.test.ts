import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  attributeGroups,
  buildPageView,
  heightLine,
  masteryNote,
  pageBuilds,
  playStyleBadge,
  specializationView,
  stars,
  weightLine,
} from "@/lib/build-page";
import { loadContent, type LoadedBuild } from "@/lib/content/load";
import { sampleOnly } from "./sample-builds";

// The build page's rules (`/builds/[archetype]/[build]`, Figma 298:3630 / 306:794 / 306:1286; D-63), read from the
// real content with drafts on, as the preview builds it. The draft's values are "PLACEHOLDER" and reach the page as
// written: nothing here works out a game number the build file doesn't hold (CLAUDE.md, D-43).
const content = loadContent(join(process.cwd(), "content"), { includeDrafts: true, demoValues: false });
const draft = content.builds.find((b) => b.id === "spark-2008-winger") as LoadedBuild;
const sources = content.archetypeFile.sources;
const finisher = content.archetypeFile.archetypes.find((a) => a.id === "finisher");
if (!finisher) throw new Error("finisher");

/** A recorded-looking Finisher build, for the wording only (test data, not content). */
const recorded = (over: Partial<LoadedBuild> = {}): LoadedBuild => ({
  ...draft,
  id: "meta-finisher",
  slug: "meta-finisher",
  status: "published",
  title: "Meta Finisher",
  archetype: finisher,
  positions: ["ST", "CF"],
  level: 55,
  body: { heightCm: 185, weightKg: 80, accelerate: "controlled" },
  attributes: [
    { name: "Acceleration", value: 87 },
    { name: "Finishing", value: 94 },
    { name: "Ball Control", value: 92 },
    { name: "Composure", value: 92 },
    { name: "Reactions", value: 92 },
  ],
  playStyles: { signature: ["Low Driven Shot", "First Touch"], plus: [], regular: ["Finesse Shot", "Power Shot"] },
  specialization: "Finisher+",
  skillMoves: 4,
  weakFoot: 4,
  ...over,
});

describe("build page data", () => {
  it("gives every shown build its page under its archetype", () => {
    expect(pageBuilds(sampleOnly(content).builds)).toEqual([
      { archetype: "finisher", build: "finisher-leski" },
      { archetype: "maestro", build: "maestro-leski" },
      { archetype: "finisher", build: "meta-finisher" },
      { archetype: "finisher", build: "quick-finisher" },
      { archetype: "spark", build: "spark-2008-winger" },
      { archetype: "finisher", build: "tall-finisher" },
    ]);
    // Over all the content: one page per build, under its own archetype.
    const all = pageBuilds(content.builds);
    expect(all).toHaveLength(content.builds.length);
    for (const b of content.builds) expect(all).toContainEqual({ archetype: b.archetype.id, build: b.slug });
  });

  it("has a badge file for every regular PlayStyle in the Figma PlayStyle set (D-39)", () => {
    const names = [
      "Chip Shot", "Power Shot", "Dead Ball", "Acrobatic", "Gamechanger", "Tiki Taka", "Block", "Slide Tackle",
      "Long Throw", "Far Throw", "1v1 Close Down", "Rapid",
    ];
    for (const name of names) {
      const badge = playStyleBadge(name);
      expect(badge, name).not.toBeNull();
      expect(existsSync(join(process.cwd(), "public", badge as string)), name).toBe(true);
    }
    expect(playStyleBadge("PLACEHOLDER")).toBeNull();
  });

  it("words height in feet and inches and weight in pounds beside the metric value (D-92)", () => {
    expect(heightLine(185)).toBe("6'1\" · 185 cm");
    expect(heightLine(170)).toBe("5'7\" · 170 cm");
    expect(heightLine(183)).toBe("6'0\" · 183 cm");
    expect(weightLine(80)).toBe("176 lb · 80 kg");
    expect(weightLine(65)).toBe("143 lb · 65 kg");
    // A placeholder stays as written.
    expect(heightLine("PLACEHOLDER" as never)).toBe("PLACEHOLDER cm");
    expect(weightLine("PLACEHOLDER" as never)).toBe("PLACEHOLDER kg");
  });

  it("draws star ratings as stars and says the number for screen readers", () => {
    expect(stars(4)).toEqual({ text: "★★★★", label: "4 stars" });
    expect(stars(1)).toEqual({ text: "★", label: "1 star" });
    expect(stars("PLACEHOLDER" as never)).toEqual({ text: "PLACEHOLDER", label: "PLACEHOLDER" });
  });

  it("groups the build's attributes in the game's order, marks mastery, and leaves out empty groups", () => {
    const groups = attributeGroups(recorded().attributes, ["Composure", "Finishing"]);
    expect(groups.map((g) => g.name)).toEqual(["Pace", "Shooting", "Dribbling"]);
    expect(groups[1]).toEqual({
      code: "SHO",
      name: "Shooting",
      value: null,
      attributes: [{ name: "Finishing", value: 94, mastery: 4, percent: 94 }],
    });
    expect(groups[2]?.attributes.map((a) => a.name)).toEqual(["Reactions", "Ball Control", "Composure"]);
    // Season 3 (D-152): the first mastery attribute gets +2 by level 55, the second +4.
    expect(groups[2]?.attributes.map((a) => a.mastery)).toEqual([null, null, 2]);
    // The draft's placeholder values stay as written, with an empty bar.
    expect(attributeGroups(draft.attributes, [])[0]?.attributes[0]).toEqual({
      name: "Acceleration",
      value: "PLACEHOLDER",
      mastery: null,
      percent: 0,
    });
  });

  it("explains the archetype's mastery and links its source, or says nothing when no source gave it", () => {
    expect(masteryNote(finisher, sources)).toEqual({
      note: "Mastery: levelling Finisher to 55 adds +2 Composure and +4 Finishing (+1 to both at level 10, +2 Finishing at 30, +1 to both at 55), on every Finisher build. Not included in the values below.",
      source: { label: "EA Season 3", url: "https://www.ea.com/games/ea-sports-fc/fc-27/news/fc-27-season-3-pl-barclaysmen" },
    });
    expect(masteryNote({ ...draft.archetype, masteryAttributes: null }, sources)).toBeNull();
    // EA's Pitch Notes keep their short label; a source other than EA's is named by its own title, never as EA's.
    const boss = content.archetypeFile.archetypes.find((a) => a.id === "boss");
    const only = (id: string) => boss && masteryNote({ ...boss, masteryAttributes: { attributes: ["Aggression", "Strength"], sourceIds: [id] } }, sources)?.source;
    expect(only("ea-grounds-deep-dive")?.label).toBe("EA Pitch Notes");
    expect(only("dexerto-levels")).toEqual({
      label: "Dexerto, how to level up archetypes (FC 27)",
      url: "https://www.dexerto.com/wikis/ea-fc-27/how-to-level-up-archetypes/",
    });
  });

  it("reads the specialization's PlayStyle+ and targets from the archetype file, the build's values beside them", () => {
    expect(specializationView(recorded())).toEqual({
      name: "Finisher+",
      plus: "Chip Shot+",
      icon: "/art/playstyles-plus/chip-shot.webp",
      targets: [
        { attribute: "Ball Control", value: 92, target: 90 },
        { attribute: "Composure", value: 92, target: 92 },
        { attribute: "Reactions", value: 92, target: 90 },
      ],
      reachedAt: 55,
      note: null,
      reachedFrom: null,
    });
    // A target the build doesn't reach: no "Reached" line.
    const short = recorded({ attributes: [{ name: "Ball Control", value: 80 }, { name: "Composure", value: 92 }, { name: "Reactions", value: 92 }] });
    expect(specializationView(short)?.reachedAt).toBeNull();
    // An attribute the build doesn't list has no value.
    expect(specializationView(recorded({ attributes: [] }))?.targets[0]).toEqual({ attribute: "Ball Control", value: null, target: 90 });
    // The draft names a placeholder: shown as written, with nothing else.
    expect(specializationView(draft)).toEqual({ name: "PLACEHOLDER", plus: null, icon: null, targets: [], reachedAt: null, note: null, reachedFrom: null });
    expect(specializationView(recorded({ specialization: null }))).toBeNull();
  });

  it("turns the draft into its page with every value as written", () => {
    const view = buildPageView(draft, sources);
    expect(view).toMatchObject({
      id: "spark-2008-winger",
      title: "2008 Winger",
      draft: true,
      badge: null,
      archetype: { id: "spark", name: "Spark", groupLabel: "Forward" },
      versionTag: "FC 27 · Season 2",
      checked: false,
      olderSeason: "Made for Season 2. Values may have changed since.", // Season 3 began 3 Dec (D-152)
      credit: "Made by Chime in game",
      reference: null,
      uncheckedNote: null,
      picture: { src: "/builds/faces/players/ronaldo-2008.webp", alt: "ProBuilds face in the style of Cristiano Ronaldo in 2008" },
      positions: ["RW", "LW"],
      body: "Level PLACEHOLDER · PLACEHOLDER cm · PLACEHOLDER kg",
      mastery: {
        note: "Mastery: levelling Spark to 55 adds +2 Crossing and +4 Dribbling (+1 to both at level 10, +2 Dribbling at 30, +1 to both at 55), on every Spark build. Not included in the values below.",
        source: { label: "EA Season 3", url: "https://www.ea.com/games/ea-sports-fc/fc-27/news/fc-27-season-3-pl-barclaysmen" },
      },
    });
    expect(view.facts).toEqual([
      { term: "Built at level", value: "PLACEHOLDER" },
      { term: "Height", value: "PLACEHOLDER cm" },
      { term: "Weight", value: "PLACEHOLDER kg" },
      { term: "AcceleRATE", value: "PLACEHOLDER" },
      { term: "Skill moves", value: "PLACEHOLDER", label: "PLACEHOLDER" },
      { term: "Weak foot", value: "PLACEHOLDER", label: "PLACEHOLDER" },
    ]);
    expect(view.playStylesPlus).toEqual([
      { name: "Trickster", icon: "/art/playstyles-plus/trickster.webp", signature: true, from: null },
      { name: "Rapid", icon: "/art/playstyles-plus/rapid.webp", signature: true, from: null },
      { name: "PLACEHOLDER", icon: null, signature: false, from: null },
    ]);
    expect(view.playStyles).toEqual([{ name: "PLACEHOLDER", icon: null }]);
    expect(view.keyStats.map((s) => s.code)).toEqual(["PAC", "SHO", "PAS", "DRI", "DEF", "PHY"]);
  });

  // Audit #12 (29 Nov): beside "Not yet checked in game" the line contradicted the version tag.
  it("says a Meta pick was played for one match only once it is checked in game", () => {
    expect(buildPageView(recorded({ badge: "meta", status: "draft" }), sources).credit).toBe("Made by Chime in game");
  });

  it("words a recorded Meta pick as the design does", () => {
    // A published Meta pick has been checked in game (validate.ts, D-30).
    const view = buildPageView(recorded({ badge: "meta", versionTag: { ...draft.versionTag, verifiedOn: "2026-11-19" } }), sources);
    expect(view.badge).toBe("Meta pick");
    expect(view.credit).toBe("Made by Chime in game · Played for one match before it's called meta");
    expect(view.facts.slice(0, 4)).toEqual([
      { term: "Built at level", value: "55" },
      { term: "Height", value: "6'1\" · 185 cm" },
      { term: "Weight", value: "176 lb · 80 kg" },
      { term: "AcceleRATE", value: "Controlled" },
    ]);
    expect(view.facts[4]).toEqual({ term: "Skill moves", value: "★★★★", label: "4 stars", stars: 4 });
    expect(view.playStyles).toEqual([
      { name: "Finesse Shot", icon: "/art/playstyles/finesse-shot.webp" },
      { name: "Power Shot", icon: "/art/playstyles/power-shot.webp" },
    ]);
  });

  it("leaves out AcceleRATE when the file has none", () => {
    const view = buildPageView(recorded({ body: { heightCm: 185, weightKg: 80, accelerate: null } }), sources);
    expect(view.facts.map((f) => f.term)).not.toContain("AcceleRATE");
  });

  it("credits a build read from a streamer's video and says it isn't checked yet (D-66)", () => {
    const view = buildPageView(
      recorded({ credits: [{ role: "reference", name: "Leski", url: "https://www.youtube.com/watch?v=x", creatorId: null, creator: null }] }),
      sources,
    );
    expect(view.credit).toBeNull();
    expect(view.reference).toEqual({ name: "Leski", url: "https://www.youtube.com/watch?v=x" });
    // No "Not yet checked in game" note (D-145).
    expect(view.uncheckedNote).toBeNull();
    const checked = buildPageView(
      recorded({
        versionTag: { ...draft.versionTag, verifiedOn: "2026-11-19" },
        credits: [{ role: "reference", name: "Leski", url: "https://www.youtube.com/watch?v=x", creatorId: null, creator: null }],
      }),
      sources,
    );
    expect(checked.uncheckedNote).toBeNull();
  });

  it("warns on a build from an older season (D-05)", () => {
    const view = buildPageView(recorded({ versionTag: { ...draft.versionTag, season: 2, verifiedOn: "2026-11-19" } }), sources, 3);
    expect(view.versionTag).toBe("FC 27 · Season 2 · verified 19 Nov 2026");
    expect(view.olderSeason).toBe("Made for Season 2. Values may have changed since.");
  });
});

// The specialization's PlayStyle+ names it, as a signature one says "Signature" (combined audit, 4 Dec).
describe("build page: where a PlayStyle+ comes from", () => {
  it("names the specialization under its PlayStyle+", async () => {
    const { join } = await import("node:path");
    const { loadContent } = await import("@/lib/content/load");
    const { buildPageView } = await import("@/lib/build-page");
    const content = loadContent(join(process.cwd(), "content"), { includeDrafts: false, demoValues: false });
    const build = content.builds.find((b) => b.slug === "magician-samtaptap-level-70");
    expect(build).toBeDefined();
    const view = buildPageView(build!, content.archetypeFile.sources, 3, content.prices);
    const spec = view.specialization;
    expect(spec?.plus).toBe("Incisive Pass+");
    expect(view.playStylesPlus.find((p) => p.name === "Incisive Pass")?.from).toBe(spec?.name);
    expect(view.playStylesPlus.filter((p) => p.signature).every((p) => p.from === null)).toBe(true);
  });
});
