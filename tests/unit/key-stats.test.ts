import { describe, expect, it } from "vitest";
import { cardStats, groupStats, statFormula, statValue } from "../../src/lib/content/key-stats.ts";
import players from "./fixtures/ea-fc27-card-stats.json";

// Four players from EA's FC 27 ratings database (1 Dec 2026): their attributes and the six stats on their card.
// The formula matched all 3,620 outfield players and 380 keepers on that day; these keep it honest.
describe("card stats", () => {
  for (const p of players) {
    it(`${p.name}: the card's six from the attributes`, () => {
      expect(cardStats(p.attributes, p.keeper).map((s) => s.value)).toEqual(p.card);
    });
  }

  it("weights add up to 100", () => {
    for (const code of ["PAC", "SHO", "PAS", "DRI", "DEF", "PHY", "DIV", "HAN", "KIC", "REF", "SPD", "POS"]) {
      expect(Object.values(statFormula(code)!.weights).reduce((a, b) => a + b, 0)).toBe(100);
    }
  });

  it("rounds half up", () => {
    // 0.45 × 81 + 0.55 × 80 = 80.45 → 80; 0.45 × 80 + 0.55 × 81 = 80.55 → 81; 0.5 steps go up.
    expect(statValue(statFormula("PAC")!, (n) => ({ Acceleration: 81, "Sprint Speed": 80 })[n])).toBe(80);
    expect(statValue(statFormula("PAC")!, (n) => ({ Acceleration: 80, "Sprint Speed": 81 })[n])).toBe(81);
    expect(statValue(statFormula("PHY")!, (n) => ({ Jumping: 71, Stamina: 70, Strength: 70, Aggression: 70 })[n])).toBe(70);
  });

  it("is unknown when an attribute isn't recorded", () => {
    const stats = cardStats([{ name: "Acceleration", value: 80 }, { name: "Sprint Speed", value: "PLACEHOLDER" }], false);
    expect(stats[0]).toEqual({ code: "PAC", value: null });
    expect(groupStats([{ name: "Acceleration", value: 80 }, { name: "Sprint Speed", value: 90 }])).toEqual({ PAC: 86 });
  });
});
