import { describe, expect, it } from "vitest";
import { type ArchetypePrices, costBetween, levelGuide, pointCost } from "@/lib/level-guide";
import { apAtLevel } from "@/lib/submit/editor";

// The level guide (D-136 (2)), on a small made-up price table (test data, not the game's): two attributes and the
// weak-foot stars. The real tables are Pro Clubs HQ's (content/archetypes/prices-fc27.json).
const prices: ArchetypePrices = {
  attributes: {
    Acceleration: { start: 60, max: 95, cost: [{ from: 61, to: 80, ap: 2 }, { from: 81, to: 95, ap: 5 }] },
    Finishing: { start: 50, max: 90, cost: [{ from: 51, to: 90, ap: 3 }] },
  },
  weakFoot: { start: 3, max: 5, cost: [{ star: 4, ap: 20 }, { star: 5, ap: 40 }] },
};
const targets = { Acceleration: 90, Finishing: 80, "Weak Foot": 5, Volleys: 70 };

describe("level guide", () => {
  it("prices a point by the band its new value falls in, and a climb point by point", () => {
    expect(pointCost(prices.attributes.Acceleration!, 80)).toBe(2);
    expect(pointCost(prices.attributes.Acceleration!, 81)).toBe(5);
    expect(pointCost(prices.attributes.Acceleration!, 96)).toBe(Infinity);
    expect(costBetween((v) => pointCost(prices.attributes.Acceleration!, v), 60, 90)).toBe(20 * 2 + 10 * 5);
  });

  const guide = levelGuide(prices, targets, apAtLevel);

  it("costs the whole build from the starting values, and leaves unpriced attributes at the build's value", () => {
    expect(guide.total).toBe(90 + 30 * 3 + 60);
    expect(guide.unpriced).toEqual(["Volleys"]);
    expect(guide.steps.every((s) => s.values.Volleys === 70)).toBe(true);
  });

  it("never spends more than a level gives, and never lowers a value as the level rises", () => {
    expect(guide.steps).toHaveLength(70); // Season 3's cap (D-152)
    for (const [i, step] of guide.steps.entries()) {
      expect(step.ap).toBe(apAtLevel(i + 1));
      expect(step.spent).toBeLessThanOrEqual(step.ap);
      const before = guide.steps[i - 1];
      if (before) for (const name of Object.keys(targets)) expect(step.values[name]).toBeGreaterThanOrEqual(before.values[name]!);
    }
  });

  it("climbs every attribute together and reaches the whole build once the AP covers it", () => {
    const first = guide.steps[0]!;
    // Level 1's 100 AP: both attributes move, neither finishes alone.
    expect(first.values.Acceleration).toBeGreaterThan(60);
    expect(first.values.Finishing).toBeGreaterThan(50);
    const full = guide.steps.find((s) => s.spent === guide.total)!;
    expect(full.values).toEqual({ Acceleration: 90, Finishing: 80, "Weak Foot": 5, Volleys: 70 });
    expect(full.ap).toBeGreaterThanOrEqual(guide.total);
  });

  // D-137 (1): the specialization's targets first, so it unlocks as early as the AP allows.
  it("reaches the `first` targets before anything else, saving AP for them, and still never lowers a value", () => {
    const first = levelGuide(prices, targets, apAtLevel, 55, { Finishing: 70 });
    const even = levelGuide(prices, targets, apAtLevel, 55);
    const at = (g: typeof first) => g.steps.find((s) => s.values.Finishing! >= 70)!.level;
    expect(at(first)).toBeLessThanOrEqual(at(even));
    // Level 1's 100 AP: all of it toward Finishing 70 (20 points at 3 AP, 60 AP), then the rest climbs together.
    expect(first.steps[0]!.values.Finishing).toBe(70);
    for (let i = 1; i < first.steps.length; i++) for (const n of Object.keys(targets)) expect(first.steps[i]!.values[n]).toBeGreaterThanOrEqual(first.steps[i - 1]!.values[n]!);
    expect(first.total).toBe(even.total);
  });

  // D-153: past the build's own level, the extra AP grows what the build raised, in step, up to each max.
  it("grows the build past its own level: only what it raised, in step, never past the max, stars as built", () => {
    const grown = levelGuide(prices, targets, apAtLevel, 70, {}, 55);
    const at = (level: number) => grown.steps[level - 1]!;
    // Up to the build's level, exactly as without growing; the build is whole by 55.
    for (let level = 1; level <= 55; level++) expect(at(level)).toEqual(guide.steps[level - 1]);
    expect(at(55).values).toEqual({ Acceleration: 90, Finishing: 80, "Weak Foot": 5, Volleys: 70 });
    // At 70 every point the AP allows is spent: both attributes grow, the stars and the unpriced one don't.
    const top = at(70).values;
    expect(top.Acceleration).toBeGreaterThan(90);
    expect(top.Finishing).toBeGreaterThan(80);
    expect(top["Weak Foot"]).toBe(5);
    expect(top.Volleys).toBe(70);
    expect(top.Acceleration).toBeLessThanOrEqual(95);
    expect(top.Finishing).toBeLessThanOrEqual(90);
    for (let level = 2; level <= 70; level++) {
      expect(at(level).spent).toBeLessThanOrEqual(at(level).ap);
      for (const n of Object.keys(targets)) expect(at(level).values[n]).toBeGreaterThanOrEqual(at(level - 1).values[n]!);
    }
    // Without the build's level, nothing grows past it.
    expect(guide.steps.at(-1)!.values).toEqual(at(55).values);
  });

  it("keeps an attribute the build left at its starting value where it is", () => {
    const left = levelGuide(prices, { Acceleration: 90, Finishing: 50 }, apAtLevel, 70, {}, 40);
    expect(left.steps.at(-1)!.values.Finishing).toBe(50);
    // Acceleration alone takes the extra AP, up to its max (95), and stops there.
    expect(left.steps.at(-1)!.values.Acceleration).toBe(95);
  });
});
