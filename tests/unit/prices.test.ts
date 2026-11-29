import { describe, expect, it } from "vitest";
import { validatePricesFile } from "@/lib/content/prices";

// The price file's checks (D-136 (1), rule 6): numbers only, no gap between a start and its cap, known names.
const ids = new Set(["maestro"]);
const good = {
  schemaVersion: 1,
  game: "FC 27",
  season: 2,
  pricesFrom: "2026-10-22",
  source: { name: "Pro Clubs HQ", url: "https://proclubshq.com/", retrieved: "2026-11-29" },
  archetypes: {
    maestro: {
      attributes: { Dribbling: { start: 65, max: 96, cost: [{ from: 66, to: 90, ap: 8 }, { from: 91, to: 96, ap: 20 }] } },
      weakFoot: { start: 3, max: 5, cost: [{ star: 4, ap: 30 }, { star: 5, ap: 60 }] },
    },
  },
};
const withDribbling = (cost: unknown) => ({ ...good, archetypes: { maestro: { attributes: { Dribbling: { start: 65, max: 96, cost } } } } });

describe("prices file", () => {
  it("accepts a table that prices every point from start to cap", () => {
    expect(validatePricesFile("p", good, ids)).toEqual([]);
  });

  it("rejects a gap, a short table, a free point, an unknown archetype or attribute, and no source", () => {
    const gap = validatePricesFile("p", withDribbling([{ from: 66, to: 80, ap: 8 }, { from: 82, to: 96, ap: 20 }]), ids);
    expect(gap.map((p) => p.message)).toEqual(["starts at 82; the point after 80 needs a price"]);
    const short = validatePricesFile("p", withDribbling([{ from: 66, to: 90, ap: 8 }]), ids);
    expect(short.map((p) => p.message)).toEqual(["stops at 90, short of the cap 96"]);
    expect(validatePricesFile("p", withDribbling([{ from: 66, to: 96, ap: 0 }]), ids)).toHaveLength(1);
    expect(validatePricesFile("p", { ...good, archetypes: { boss: good.archetypes.maestro } }, ids)[0]?.message).toMatch(/not an archetype/);
    expect(validatePricesFile("p", { ...good, archetypes: { maestro: { attributes: { Speed: { start: 1, max: 2, cost: [{ from: 2, to: 2, ap: 1 }] } } } } }, ids)[0]?.message).toMatch(/not a known attribute/);
    expect(validatePricesFile("p", { ...good, source: { name: "x", url: "http://x" } }, ids)[0]?.path).toBe("source");
  });

  it("rejects star prices that start above the cap or leave a star unpriced", () => {
    const stars = (weakFoot: unknown) => validatePricesFile("p", { ...good, archetypes: { maestro: { ...good.archetypes.maestro, weakFoot } } }, ids);
    expect(stars({ start: 4, max: 3, cost: [] })[0]?.path).toBe("archetypes.maestro.weakFoot");
    expect(stars({ start: 3, max: 5, cost: [{ star: 4, ap: 30 }] })[0]?.path).toBe("archetypes.maestro.weakFoot");
  });
});
