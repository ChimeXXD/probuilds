import { describe, expect, it } from "vitest";
import { nextUnlock, PLAYSTYLE_SLOT_LEVELS, playStyleSlots, plusAtLevel, plusSlots, regularOf } from "../../../src/lib/submit/editor.ts";

// FC 27 level rewards: a PlayStyle slot at 5, 15, 40 and 55; Signature PlayStyles become PlayStyle+ at 20 and 55.
describe("PlayStyles by level", () => {
  it("gives a slot at 5, 15, 40 and 55", () => {
    expect([1, 4, 5, 14, 15, 39, 40, 44, 54, 55].map(playStyleSlots)).toEqual([0, 0, 1, 1, 2, 2, 3, 3, 3, 4]);
  });
  it("upgrades a Signature PlayStyle at 20 and 55", () => {
    expect([1, 19, 20, 44, 54, 55].map(plusSlots)).toEqual([0, 0, 1, 1, 1, 2]);
  });
  it("names the level that opens the next slot", () => {
    expect(nextUnlock(PLAYSTYLE_SLOT_LEVELS, 44)).toBe(55);
    expect(nextUnlock(PLAYSTYLE_SLOT_LEVELS, 55)).toBeNull();
  });
  it("keeps no more PlayStyles than the level has slots", () => {
    const regular = ["Finesse Shot", "Power Shot", "Technical", "Rapid", "Quick Step"];
    expect(regularOf({ level: 44, plus: ["Low Driven Shot", "Chip Shot"], regular })).toEqual(["Finesse Shot", "Power Shot", "Technical"]);
    expect(regularOf({ level: 55, plus: ["Low Driven Shot", "Chip Shot"], regular })).toHaveLength(4);
    expect(regularOf({ level: 3, plus: ["Low Driven Shot", "Chip Shot"], regular })).toEqual([]);
  });
  it("splits the slots into PlayStyle+ and Signature PlayStyles by level", () => {
    expect(plusAtLevel({ level: 44, plus: ["Low Driven Shot", "Chip Shot"] })).toEqual({ plus: ["Low Driven Shot"], signatures: ["Chip Shot"] });
    expect(plusAtLevel({ level: 10, plus: ["Low Driven Shot", "Chip Shot"] })).toEqual({ plus: [], signatures: ["Low Driven Shot", "Chip Shot"] });
  });
});
