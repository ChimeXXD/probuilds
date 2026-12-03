import { LEVEL_MAX } from "./content/attributes.ts";
// The level guide (D-136 (2)): for a build and any level from 1 to 70, what a Pro at that level can have, spending the
// AP that level gives (RESEARCH §10.1) towards the build at the archetype's prices (Pro Clubs HQ, D-136 (1)).
// Every attribute climbs towards the build together: each point the AP buys goes to whatever is furthest behind, as a
// share of its own way from the archetype's starting value to the build's value, so the whole build grows as the
// level does. Each level spends only what it adds, on top of the level below, so no value ever drops as the level
// rises (a Pro can't un-spend). Star ratings (skill moves, weak foot) are bought the same way. The specialization's
// unlock targets come first (`first`, D-137 (1)); D-43's "order the build was made" has no source in any video.
// Past the build's own level (`growFrom`, D-153), once the whole build is bought, the AP each level adds keeps going to
// the attributes the build raised, by the same rule carried on past the build: each point to whichever has grown
// least for how much the build raised it, up to the archetype's max. What the build left at its starting value, and
// the star ratings, stay as built: the guide never adds what the creator chose not to.

export interface PriceBand {
  /** Each point raised to a value from `from` to `to` (the value after the point) costs `ap`. */
  from: number;
  to: number;
  ap: number;
}

export interface AttributePrice {
  start: number;
  max: number;
  cost: PriceBand[];
}

export interface StarPrice {
  start: number;
  max: number;
  /** The AP for reaching each star. */
  cost: { star: number; ap: number }[];
}

export interface ArchetypePrices {
  attributes: Record<string, AttributePrice>;
  skillMoves?: StarPrice;
  weakFoot?: StarPrice;
}

/** One thing the build raises: an attribute, or a star rating priced by star. */
interface Item {
  name: string;
  start: number;
  target: number;
  /** The AP for the point that takes it to `value`. */
  price: (value: number) => number;
  /** Where it may grow to past the build's level (the archetype's max), or null when it stays as built (D-153). */
  max: number | null;
}

/** The AP for the point that takes an attribute to `value`; Infinity where no band covers it. */
export function pointCost(price: AttributePrice, value: number): number {
  return price.cost.find((b) => value >= b.from && value <= b.to)?.ap ?? Infinity;
}

/** The AP to raise from `from` to `to`, one point at a time. */
export function costBetween(price: (value: number) => number, from: number, to: number): number {
  let ap = 0;
  for (let v = from + 1; v <= to; v++) ap += price(v);
  return ap;
}

export interface GuideStep {
  level: number;
  /** The AP the level gives. */
  ap: number;
  /** What the level's values cost from the starting values. */
  spent: number;
  /** Every item's value at this level, by name. */
  values: Record<string, number>;
}

export interface Guide {
  /** What the whole build costs from the starting values. */
  total: number;
  /** One step per level, 1 to the top level. */
  steps: GuideStep[];
  /** Names the prices don't cover (left at the build's value at every level). */
  unpriced: string[];
}

/**
 * The guide for a build: `targets` are its raw values (attributes, plus "Skill Moves" and "Weak Foot" stars), `apAt`
 * the AP a level gives. Values never fall below the starting value, or rise above the build's up to its own level.
 * `first`: values to reach before anything else, the specialization's unlock targets (D-137 (1)): its PlayStyle+ is
 * the biggest single gain on the way, so the guide unlocks it as early as the AP allows. Until they're met, a level
 * whose AP can't buy the next of those points keeps it (left over) rather than spending it elsewhere.
 * `growFrom`: the build's own level. Above it, once the whole build is bought, the AP left grows the build (D-153);
 * null keeps every value at the build's.
 */
export function levelGuide(
  prices: ArchetypePrices,
  targets: Record<string, number>,
  apAt: (level: number) => number,
  levels = LEVEL_MAX,
  first: Record<string, number> = {},
  growFrom: number | null = null,
): Guide {
  const items: Item[] = [];
  const unpriced: string[] = [];
  for (const [name, target] of Object.entries(targets)) {
    const star = name === "Skill Moves" ? prices.skillMoves : name === "Weak Foot" ? prices.weakFoot : undefined;
    if (star) {
      const byStar = new Map(star.cost.map((c) => [c.star, c.ap]));
      items.push({ name, start: star.start, target: Math.max(star.start, target), price: (v) => byStar.get(v) ?? Infinity, max: null });
      continue;
    }
    const price = prices.attributes[name];
    if (!price) {
      unpriced.push(name);
      continue;
    }
    const raised = target > price.start;
    items.push({ name, start: price.start, target: Math.max(price.start, target), price: (v) => pointCost(price, v), max: raised ? price.max : null });
  }
  const total = items.reduce((sum, it) => sum + costBetween(it.price, it.start, it.target), 0);
  const now = items.map((it) => it.start);
  const tops = items.map((it) => it.target);
  const goals = items.map((it) => Math.min(first[it.name] ?? -Infinity, it.target));
  let spent = 0;
  let ap = 0;
  /** The item furthest behind on its way from its start to `to`, whose next point fits in the AP left; -1 if none. */
  const furthestBehind = (to: number[]) => {
    let pick = -1;
    let behind = Infinity;
    items.forEach((it, i) => {
      const value = now[i]!;
      if (value >= to[i]! || spent + it.price(value + 1) > ap) return;
      const share = (value - it.start) / Math.max(to[i]! - it.start, 1);
      if (share < behind) {
        behind = share;
        pick = i;
      }
    });
    return pick;
  };
  /**
   * Past the build (D-153): the item that has grown least for how much the build raised it, `(value - start) /
   * (target - start)` (the share above carried on past 1), still under its max; with `fits`, only one whose next point
   * fits in the AP left. -1 if none.
   */
  const leastGrown = (fits: boolean) => {
    let pick = -1;
    let grown = Infinity;
    items.forEach((it, i) => {
      const value = now[i]!;
      const price = it.price(value + 1);
      if (it.max === null || value >= it.max || !Number.isFinite(price) || (fits && spent + price > ap)) return;
      const share = (value - it.start) / (it.target - it.start);
      if (share < grown) {
        grown = share;
        pick = i;
      }
    });
    return pick;
  };
  const steps: GuideStep[] = [];
  for (let level = 1; level <= levels; level++) {
    ap = apAt(level);
    // Single points, furthest-behind first, while one still fits in this level's AP; the `first` targets before the rest.
    for (;;) {
      // The first targets still unmet, furthest from theirs first; if the next of those doesn't fit, the AP waits for it.
      const waiting = items.some((_, i) => now[i]! < goals[i]!);
      const pick = furthestBehind(waiting ? goals : tops);
      if (pick === -1) break;
      spent += items[pick]!.price(now[pick]! + 1);
      now[pick]! += 1;
    }
    // Above the build's level, once all of it is bought, what's left grows it (D-153). When the next point due doesn't
    // fit, the AP waits for it, as a player saves for a dear point rather than spend on cheap ones; only the top level
    // spends what's left on whatever still fits.
    if (growFrom !== null && level > growFrom && items.every((it, i) => now[i]! >= it.target)) {
      for (;;) {
        let pick = leastGrown(false);
        if (pick !== -1 && spent + items[pick]!.price(now[pick]! + 1) > ap) pick = level === levels ? leastGrown(true) : -1;
        if (pick === -1) break;
        spent += items[pick]!.price(now[pick]! + 1);
        now[pick]! += 1;
      }
    }
    const values: Record<string, number> = Object.fromEntries(unpriced.map((n) => [n, targets[n]!]));
    items.forEach((it, i) => (values[it.name] = now[i]!));
    steps.push({ level, ap, spent, values });
  }
  return { total, steps, unpriced };
}
