import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { guideLevelsView } from "@/lib/build-level";
import { loadContent } from "@/lib/content/load";

// The level guide on every build in content/ (D-136 (2)) at Pro Clubs HQ's prices (D-136 (1)).
const content = loadContent(join(process.cwd(), "content"), { includeDrafts: true });

describe("level guide on the real builds", () => {
  it("has prices for all 13 archetypes", () => {
    expect(Object.keys(content.prices?.archetypes ?? {}).sort()).toEqual(content.archetypeFile.archetypes.map((a) => a.id).sort());
  });

  it("guides every build from level 1 to 55: within each level's AP, never going down, and AP per level as the game gives it", () => {
    for (const build of content.builds) {
      const view = guideLevelsView(build, content.prices);
      // A value past the archetype's cap (Figma's Quick Finisher sample has Acceleration 97, cap 95) can't be bought at
      // any level: that build keeps its drawn levels instead of a guide that says "∞ AP short".
      const caps = content.prices?.archetypes[build.archetype.id]?.attributes ?? {};
      const pastCap = build.attributes.some((a) => typeof a.value === "number" && caps[a.name] !== undefined && a.value > caps[a.name]!.max);
      expect(view, build.id).toEqual(pastCap ? null : expect.anything());
      if (view) for (const s of view.states) expect(s.callout ?? "", `${build.id} at ${s.level}`).not.toContain("∞");
      if (!view?.values) continue;
      expect(view.states.map((s) => s.level)).toEqual(Array.from({ length: 55 }, (_, i) => i + 1));
      expect(view.states[54]?.ap).toBe("1,419");
      for (let i = 1; i < view.values.byLevel.length; i++) {
        view.values.byLevel[i]!.forEach((v, j) => expect(v, `${build.id} ${view.values!.names[j]} at ${i + 1}`).toBeGreaterThanOrEqual(view.values!.byLevel[i - 1]![j]!));
      }
      for (const s of view.states) expect(Number(s.left.replace(",", "")), `${build.id} at ${s.level}`).toBeGreaterThanOrEqual(0);
    }
  });
});
