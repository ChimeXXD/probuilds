import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { guideLevelsView } from "@/lib/build-level";
import { specializationView } from "@/lib/build-page";
import { loadContent } from "@/lib/content/load";

// The level guide on every build in content/ (D-136 (2)) at Pro Clubs HQ's prices (D-136 (1)).
const content = loadContent(join(process.cwd(), "content"), { includeDrafts: true });

describe("level guide on the real builds", () => {
  it("has prices for all 13 archetypes", () => {
    expect(Object.keys(content.prices?.archetypes ?? {}).sort()).toEqual(content.archetypeFile.archetypes.map((a) => a.id).sort());
  });

  it("guides every build from level 1 to 70: within each level's AP, never going down, and AP per level as the game gives it", () => {
    for (const build of content.builds) {
      const view = guideLevelsView(build, content.prices);
      // A value past the archetype's cap (Figma's Quick Finisher sample has Acceleration 97, cap 95) can't be bought at
      // any level: that build keeps its drawn levels instead of a guide that says "∞ AP short".
      const caps = content.prices?.archetypes[build.archetype.id]?.attributes ?? {};
      const pastCap = build.attributes.some((a) => typeof a.value === "number" && caps[a.name] !== undefined && a.value > caps[a.name]!.max);
      expect(view, build.id).toEqual(pastCap ? null : expect.anything());
      if (view) for (const s of view.states) expect(s.callout ?? "", `${build.id} at ${s.level}`).not.toContain("∞");
      if (!view?.values) continue;
      expect(view.states.map((s) => s.level)).toEqual(Array.from({ length: 70 }, (_, i) => i + 1));
      expect(view.states[54]?.ap).toBe("1,419");
      expect(view.states[69]?.ap).toBe("1,869");
      for (let i = 1; i < view.values.byLevel.length; i++) {
        view.values.byLevel[i]!.forEach((v, j) => expect(v, `${build.id} ${view.values!.names[j]} at ${i + 1}`).toBeGreaterThanOrEqual(view.values!.byLevel[i - 1]![j]!));
      }
      for (const s of view.states) expect(Number(s.left.replace(",", "")), `${build.id} at ${s.level}`).toBeGreaterThanOrEqual(0);
    }
  });

  // D-137 (3): keepers' Long Shots and Volleys have no confirmed price; the page names them instead of counting a guess.
  it("names the attributes it can't price on keeper builds, and none on outfield builds", () => {
    const keepers = new Set(["shot-stopper", "sweeper-keeper"]);
    for (const build of content.builds) {
      const view = guideLevelsView(build, content.prices);
      if (!view) continue;
      const named = new Set(build.attributes.map((a) => a.name));
      const expected = keepers.has(build.archetype.id) ? ["Long Shots", "Volleys"].filter((n) => named.has(n)) : [];
      expect(view.unpriced, build.id).toEqual(expected);
    }
  });

  // D-137 (1): the specialization's targets are reached first, so it unlocks no later than with the even climb.
  it("unlocks each build's specialization no later than spending evenly would", () => {
    for (const build of content.builds) {
      const goal = specializationView(build)?.targets ?? [];
      const first = guideLevelsView(build, content.prices, goal);
      const even = guideLevelsView(build, content.prices);
      if (!first?.values || !even?.values || !goal.length) continue;
      // The even climb's unlock, read from its values (its view has no goal, so no specializationAt of its own).
      const { names, byLevel } = even.values;
      const evenAt = byLevel.findIndex((vs) => goal.every((t) => t.target !== null && (vs[names.indexOf(t.attribute)] ?? 0) >= t.target)) + 1 || 99;
      expect(first.specializationAt ?? 99, build.id).toBeLessThanOrEqual(evenAt);
    }
  });
});
