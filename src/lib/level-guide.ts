// The level guide (D-136 (2)): for a build and any level from 1 to 55, what a Pro at that level can have, spending the
// AP that level gives (RESEARCH §10.1) towards the build at the archetype's prices (Pro Clubs HQ, D-136 (1)).
// Every attribute climbs towards the build together: each point the AP buys goes to whatever is furthest behind, as a
// share of its own way from the archetype's starting value to the build's value, so the whole build grows as the
// level does. Each level spends only what it adds, on top of the level below, so no value ever drops as the level
// rises (a Pro can't un-spend). Star ratings (skill moves, weak foot) are bought the same way. TODO(Chime): D-43 spends in "the order the build was made"; no
// creator's video gives that order, so this even climb stands in until one is chosen.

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
  /** One step per level, 1 to 55. */
  steps: GuideStep[];
  /** Names the prices don't cover (left at the build's value at every level). */
  unpriced: string[];
}

/**
 * The guide for a build: `targets` are its raw values (attributes, plus "Skill Moves" and "Weak Foot" stars), `apAt`
 * the AP a level gives. Values never fall below the starting value or rise above the build's.
 */
export function levelGuide(prices: ArchetypePrices, targets: Record<string, number>, apAt: (level: number) => number, levels = 55): Guide {
  const items: Item[] = [];
  const unpriced: string[] = [];
  for (const [name, target] of Object.entries(targets)) {
    const star = name === "Skill Moves" ? prices.skillMoves : name === "Weak Foot" ? prices.weakFoot : undefined;
    if (star) {
      const byStar = new Map(star.cost.map((c) => [c.star, c.ap]));
      items.push({ name, start: star.start, target: Math.max(star.start, target), price: (v) => byStar.get(v) ?? Infinity });
      continue;
    }
    const price = prices.attributes[name];
    if (!price) {
      unpriced.push(name);
      continue;
    }
    items.push({ name, start: price.start, target: Math.max(price.start, target), price: (v) => pointCost(price, v) });
  }
  const total = items.reduce((sum, it) => sum + costBetween(it.price, it.start, it.target), 0);
  const now = items.map((it) => it.start);
  let spent = 0;
  const steps: GuideStep[] = [];
  for (let level = 1; level <= levels; level++) {
    const ap = apAt(level);
    // Single points, furthest-behind first, while one still fits in this level's AP.
    for (;;) {
      let pick = -1;
      let behind = Infinity;
      items.forEach((it, i) => {
        const value = now[i]!;
        if (value >= it.target || spent + it.price(value + 1) > ap) return;
        const share = (value - it.start) / (it.target - it.start);
        if (share < behind) {
          behind = share;
          pick = i;
        }
      });
      if (pick === -1) break;
      spent += items[pick]!.price(now[pick]! + 1);
      now[pick]! += 1;
    }
    const values: Record<string, number> = Object.fromEntries(unpriced.map((n) => [n, targets[n]!]));
    items.forEach((it, i) => (values[it.name] = now[i]!));
    steps.push({ level, ap, spent, values });
  }
  return { total, steps, unpriced };
}
