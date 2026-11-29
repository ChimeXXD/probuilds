// Attribute prices, starting values and caps per archetype (D-136 (1)): content/archetypes/prices-fc27.json, read from
// Pro Clubs HQ and credited to it. The level guide (lib/level-guide.ts) spends a level's AP at these prices. Checked
// here like every content file (rule 6): numbers only, each attribute's bands cover every point from its start to its
// cap with no gap, and only known archetypes and attributes.
import type { ArchetypePrices } from "../level-guide.ts";
import { ATTRIBUTES } from "./attributes.ts";
import { isObj, type Problem } from "./check.ts";

export const PRICES_FILE = "archetypes/prices-fc27.json";

export interface PricesFile {
  schemaVersion: 1;
  game: string;
  season: number;
  pricesFrom: string;
  source: { name: string; url: string; retrieved: string; note?: string };
  archetypes: Record<string, ArchetypePrices & { sourceUrl?: string }>;
  missing?: unknown[];
}

const whole = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0;

export function validatePricesFile(file: string, data: unknown, archetypeIds: ReadonlySet<string>): Problem[] {
  const problems: Problem[] = [];
  const add = (path: string, message: string) => problems.push({ file, path, message });
  if (!isObj(data)) return [{ file, path: "", message: "must be an object" }];
  if (data.schemaVersion !== 1) add("schemaVersion", "must be 1");
  if (typeof data.season !== "number") add("season", "must be a number");
  const source = data.source;
  if (!isObj(source) || typeof source.name !== "string" || typeof source.url !== "string" || !source.url.startsWith("https://"))
    add("source", "must name the source and its https:// address");
  if (!isObj(data.archetypes)) return [...problems, { file, path: "archetypes", message: "must be an object" }];
  for (const [id, prices] of Object.entries(data.archetypes)) {
    const at = `archetypes.${id}`;
    if (!archetypeIds.has(id)) add(at, "is not an archetype in archetypes/fc27.json");
    if (!isObj(prices) || !isObj(prices.attributes)) {
      add(`${at}.attributes`, "must be an object");
      continue;
    }
    for (const [name, price] of Object.entries(prices.attributes)) {
      const p = `${at}.attributes.${name}`;
      if (!ATTRIBUTES.has(name)) add(p, "is not a known attribute (lib/content/attributes.ts)");
      if (!isObj(price) || !whole(price.start) || !whole(price.max) || price.start > price.max || price.max > 99 || !Array.isArray(price.cost)) {
        add(p, "needs a whole start ≤ max ≤ 99 and a cost list");
        continue;
      }
      // The bands, in order, must cover start+1 … max exactly once.
      let next = price.start + 1;
      for (const [i, band] of (price.cost as unknown[]).entries()) {
        if (!isObj(band) || !whole(band.from) || !whole(band.to) || !whole(band.ap) || band.ap === 0 || band.from > band.to) {
          add(`${p}.cost[${i}]`, "needs whole from ≤ to and an AP above 0");
          break;
        }
        if (band.from !== next) {
          add(`${p}.cost[${i}]`, `starts at ${band.from}; the point after ${next - 1} needs a price`);
          break;
        }
        next = band.to + 1;
      }
      if (next !== price.max + 1 && !problems.some((x) => x.path.startsWith(p))) add(`${p}.cost`, `stops at ${next - 1}, short of the cap ${price.max}`);
    }
    for (const stars of ["skillMoves", "weakFoot"] as const) {
      const s = prices[stars];
      if (s === undefined) continue;
      const ok =
        isObj(s) &&
        whole(s.start) &&
        whole(s.max) &&
        s.start <= s.max &&
        s.max <= 5 &&
        Array.isArray(s.cost) &&
        (s.cost as unknown[]).every((c) => isObj(c) && whole(c.star) && whole(c.ap) && c.ap > 0);
      // Every star from start+1 to max needs its price, or the level guide can never buy it.
      const priced = ok ? new Set((s.cost as { star: number }[]).map((c) => c.star)) : null;
      const covered = ok && priced !== null && Array.from({ length: (s.max as number) - (s.start as number) }, (_, i) => (s.start as number) + 1 + i).every((n) => priced.has(n));
      if (!ok || !covered) add(`${at}.${stars}`, "needs whole start ≤ max ≤ 5 and a cost above 0 for every star after the start");
    }
  }
  return problems;
}
