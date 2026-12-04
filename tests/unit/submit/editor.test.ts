import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadContent } from "@/lib/content/load";
import {
  apAtLevel,
  apCounter,
  archetypesIn,
  attributeError,
  bodyChanges,
  bodyRange,
  editorPrices,
  groupAverage,
  heightImperial,
  LEVEL_MAX,
  levelLine,
  nextAttribute,
  plusOptions,
  pickPlus,
  POSITIONS_BY_ARCHETYPE,
  POSITIONS_BY_GROUP,
  pricesFor,
  SAMPLE_DRAFT,
  stepLine,
  weightImperial,
  withArchetype,
} from "@/lib/submit/editor";

// Submit a build, the editor's rules (D-85 to D-90) and Figma's sample (400:3219, 399:3121, 406:3024; D-107).
const { archetypeFile, prices } = loadContent(join(process.cwd(), "content"), { includeDrafts: true });
const pagePrices = editorPrices(prices);
const finisherPrices = pricesFor(pagePrices, "finisher")!;
const finisher = archetypeFile.archetypes.find((a) => a.id === "finisher")!;

describe("AP by level (RESEARCH §10.1)", () => {
  it("gives each level's total, as the table adds up", () => {
    expect(apAtLevel(1)).toBe(100);
    expect(apAtLevel(4)).toBe(127);
    expect(apAtLevel(40)).toBe(962);
    expect(apAtLevel(44)).toBe(1062);
    expect(apAtLevel(45)).toBe(1106);
    expect(apAtLevel(55)).toBe(1419);
    // Season 3's levels 56 to 70 (D-152): 25 a level, 50 at 60, 65 and 70.
    expect(apAtLevel(56)).toBe(1444);
    expect(apAtLevel(60)).toBe(1569);
    expect(apAtLevel(65)).toBe(1719);
    expect(apAtLevel(70)).toBe(1869);
    expect(LEVEL_MAX).toBe(70);
  });

  it("words the level card as Figma 400:3372 does", () => {
    expect(levelLine(44)).toEqual({ spend: "1,062 AP to spend", next: "Level 45 adds 44 AP" });
    expect(levelLine(55).next).toBe("Level 56 adds 25 AP");
    expect(levelLine(70).next).toBeNull();
  });
});

describe("height and weight (RESEARCH §10.3, D-90)", () => {
  it("uses the archetype's range read in game", () => {
    expect(bodyRange("finisher")).toEqual({ height: { min: 165, max: 190 }, weight: { min: 70, max: 90 } });
    expect(bodyRange("boss")).toEqual({ height: { min: 180, max: 196 }, weight: { min: 80, max: 100 } });
  });

  it("shows feet and pounds beside the metric value", () => {
    expect(heightImperial(185)).toBe("6'1\"");
    expect(weightImperial(80)).toBe("176 lb");
  });

  it("shows Figma's sample body changes only for the sample's body; no other body has figures yet", () => {
    expect(bodyChanges(SAMPLE_DRAFT)).toEqual({
      changes: [
        { attribute: "Acceleration", delta: -2 },
        { attribute: "Agility", delta: -2 },
        { attribute: "Strength", delta: 2 },
      ],
      accelerate: "Controlled",
      rule: "Explosive needs 182 cm or less. Updates as you set attributes.",
    });
    expect(bodyChanges({ ...SAMPLE_DRAFT, heightCm: 186 })).toBeNull();
    expect(bodyChanges({ ...SAMPLE_DRAFT, archetype: "target" })).toBeNull();
  });
});

describe("archetypes and positions", () => {
  it("lists the group's archetypes in the file's order, with their two signature PlayStyles", () => {
    expect(archetypesIn(archetypeFile, "attacker").map((a) => a.id)).toEqual(["spark", "magician", "finisher", "target"]);
  });

  it("lists Figma's forward positions in its order", () => {
    expect(POSITIONS_BY_GROUP.attacker).toEqual(["ST", "CF", "LW", "RW", "CAM", "LM", "RM"]);
  });

  it("gives each line the positions its archetypes are played in, and each archetype's within its line (D-147)", () => {
    expect(POSITIONS_BY_GROUP.midfielder).toEqual(["CDM", "CM", "CAM"]);
    expect(POSITIONS_BY_GROUP.defender).toEqual(["CB", "LB", "RB", "CDM"]);
    expect(POSITIONS_BY_GROUP.goalkeeper).toEqual(["GK"]);
    for (const a of archetypeFile.archetypes) {
      expect(POSITIONS_BY_ARCHETYPE[a.id]?.length, a.id).toBeGreaterThan(0);
      for (const p of POSITIONS_BY_ARCHETYPE[a.id]!) expect(POSITIONS_BY_GROUP[a.positionGroup], `${a.id} ${p}`).toContain(p);
    }
    const marauder = archetypeFile.archetypes.find((a) => a.id === "marauder")!;
    expect(withArchetype(SAMPLE_DRAFT, marauder).positions).toEqual(["LB"]);
  });

  it("keeps each value inside the new archetype's start and cap", () => {
    const target = archetypeFile.archetypes.find((x) => x.id === "target")!;
    const tp = pricesFor(pagePrices, "target")!;
    const moved = withArchetype({ ...SAMPLE_DRAFT, skillMoves: 1, weakFoot: 5 }, target, tp);
    for (const { name, value } of moved.attributes) {
      const p = tp.attributes[name];
      if (!p) continue;
      expect(value, name).toBeGreaterThanOrEqual(p.start);
      expect(value, name).toBeLessThanOrEqual(p.max);
    }
    expect(moved.skillMoves).toBe(tp.skillMoves!.start);
    expect(moved.weakFoot).toBeLessThanOrEqual(tp.weakFoot!.max);
    // With no prices the values are left as they were.
    expect(withArchetype(SAMPLE_DRAFT, target).attributes).toEqual(SAMPLE_DRAFT.attributes);
  });
});

describe("attributes (D-85)", () => {
  it("averages each group (Figma's sample, its values under the Finisher's start raised to it)", () => {
    const av = (code: string) => groupAverage(SAMPLE_DRAFT.attributes, code);
    expect(["PAC", "SHO", "PAS", "DRI", "DEF", "PHY"].map(av)).toEqual([87, 83, 69, 85, 56, 74]);
  });

  it("opens on a sample the game allows: every value within the Finisher's start and cap", () => {
    for (const { name, value } of SAMPLE_DRAFT.attributes) {
      const p = finisherPrices.attributes[name]!;
      expect(value, name).toBeGreaterThanOrEqual(p.start);
      expect(value, name).toBeLessThanOrEqual(p.max);
    }
  });

  it("stops values over 99 (428:5513)", () => {
    expect(attributeError(100)).toBe("Attributes go up to 99");
    expect(attributeError(99)).toBeNull();
    expect(attributeError(0)).toBeNull();
  });

  it("stops values over the archetype's cap", () => {
    expect(attributeError(95, 94, "Finisher")).toBe("Up to 94 for a Finisher");
    expect(attributeError(94, 94, "Finisher")).toBeNull();
    expect(attributeError(100, 94, "Finisher")).toBe("Attributes go up to 99");
  });

  it("names the next attribute, across groups", () => {
    expect(nextAttribute("Finishing")).toBe("Shot Power");
    expect(nextAttribute("Sprint Speed")).toBe("Att. Position");
    expect(nextAttribute("Aggression")).toBeNull();
  });

  it("counts AP at the archetype's prices (combined audit, 4 Dec: it was a fixed 1,011)", () => {
    expect(apCounter(SAMPLE_DRAFT, finisherPrices)).toEqual({
      left: "515",
      label: "AP left",
      spent: "1,354 spent",
      total: "1,869 at level 70",
      percent: (1354 / 1869) * 100,
      over: false,
    });
    // One more Finishing point costs what its band says, and a star above the start costs its star's AP.
    const finishing = (v: number) => SAMPLE_DRAFT.attributes.map((a) => (a.name === "Finishing" ? { ...a, value: v } : a));
    const one = finisherPrices.attributes.Finishing!.cost.find((b) => 93 >= b.from && 93 <= b.to)!.ap;
    expect(apCounter({ ...SAMPLE_DRAFT, attributes: finishing(93) }, finisherPrices).spent).toBe(`${(1354 + one).toLocaleString("en-US")} spent`);
    expect(apCounter({ ...SAMPLE_DRAFT, skillMoves: 5 }, finisherPrices).spent).toBe("1,379 spent");
    // Over the level's AP it says by how much, and the meter turns red.
    expect(apCounter({ ...SAMPLE_DRAFT, level: 44 }, finisherPrices)).toMatchObject({ left: "292", label: "AP over", over: true });
    // With no prices it shows the level's AP alone.
    expect(apCounter(SAMPLE_DRAFT)).toMatchObject({ left: "1,869", label: "AP at this level", over: false });
  });

  it("carries every archetype's prices to the page and back unchanged", () => {
    expect(JSON.stringify(pagePrices).length).toBeLessThan(30_000);
    for (const [id, p] of Object.entries(prices!.archetypes)) {
      const back = pricesFor(pagePrices, id)!;
      for (const [name, a] of Object.entries(p.attributes))
        expect(back.attributes[name], `${id} ${name}`).toEqual({ start: a.start, max: a.max, cost: a.cost.map(({ from, to, ap }) => ({ from, to, ap })) });
      expect(back.skillMoves).toEqual(p.skillMoves);
      expect(back.weakFoot).toEqual(p.weakFoot);
    }
  });

  it("titles each step as Figma does", () => {
    expect(stepLine(SAMPLE_DRAFT, finisher, "Attributes")).toBe("Finisher · Level 70 · Attributes");
  });
});

describe("PlayStyle+ (D-87, D-88)", () => {
  it("offers the archetype's two signatures and its specializations' PlayStyle+ only", () => {
    expect(plusOptions(finisher).map((o) => [o.name, o.source])).toEqual([
      ["Low Driven Shot", "Signature"],
      ["First Touch", "Signature"],
      ["Chip Shot", "Finisher+"],
      ["Gamechanger", "Hunter"],
      ["Relentless", "Presser"],
    ]);
  });

  it("puts a specialization in a slot in place of a signature, one specialization at a time", () => {
    expect(SAMPLE_DRAFT.plus).toEqual(["Low Driven Shot", "Chip Shot"]);
    const swapped = pickPlus(SAMPLE_DRAFT.plus, finisher, 1, "Gamechanger");
    expect(swapped).toEqual(["Low Driven Shot", "Gamechanger"]);
    // A second specialization replaces the first: only one is active.
    expect(pickPlus(["Chip Shot", "First Touch"], finisher, 1, "Relentless")).toEqual(["Low Driven Shot", "Relentless"]);
    expect(pickPlus(SAMPLE_DRAFT.plus, finisher, 1, "First Touch")).toEqual(["Low Driven Shot", "First Touch"]);
  });
});
