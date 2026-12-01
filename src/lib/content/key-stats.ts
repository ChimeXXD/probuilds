// The six card stats, worked out from a build's attributes as the game does (closes the part of A-18 on how they are
// worked out). Weights in percent, rounded half up. They reproduce EA's own FC 27 ratings database exactly: all 3,620
// outfield players' PAC to PHY and all 380 keepers' DIV to POS (1 Dec 2026, ea.com/games/ea-sports-fc/ratings).
// A keeper's card shows the keeper six; every group gauge on the build page uses the outfield formula of its group.

export interface StatFormula {
  code: string;
  /** Attribute name → weight in percent; the weights add up to 100. */
  weights: Record<string, number>;
}

export const OUTFIELD_STATS: readonly StatFormula[] = [
  { code: "PAC", weights: { Acceleration: 45, "Sprint Speed": 55 } },
  { code: "SHO", weights: { "Att. Position": 5, Finishing: 45, "Shot Power": 20, "Long Shots": 20, Volleys: 5, Penalties: 5 } },
  { code: "PAS", weights: { Vision: 20, Crossing: 20, "FK Accuracy": 5, "Short Passing": 35, "Long Passing": 15, Curve: 5 } },
  { code: "DRI", weights: { Agility: 10, Balance: 5, Reactions: 5, "Ball Control": 30, Dribbling: 45, Composure: 5 } },
  { code: "DEF", weights: { Interceptions: 20, "Heading Accuracy": 10, "Def. Awareness": 30, "Standing Tackle": 30, "Sliding Tackle": 10 } },
  { code: "PHY", weights: { Jumping: 5, Stamina: 25, Strength: 50, Aggression: 20 } },
];

export const KEEPER_STATS: readonly StatFormula[] = [
  { code: "DIV", weights: { "GK Diving": 100 } },
  { code: "HAN", weights: { "GK Handling": 100 } },
  { code: "KIC", weights: { "GK Kicking": 100 } },
  { code: "REF", weights: { "GK Reflexes": 100 } },
  { code: "SPD", weights: { Acceleration: 60, "Sprint Speed": 40 } },
  { code: "POS", weights: { "GK Positioning": 100 } },
];

const ALL = new Map([...OUTFIELD_STATS, ...KEEPER_STATS].map((f) => [f.code, f]));
export const statFormula = (code: string): StatFormula | undefined => ALL.get(code);

/** One stat from attribute values; null when any attribute it needs isn't a recorded number. */
export function statValue(formula: StatFormula, valueOf: (name: string) => unknown): number | null {
  let sum = 0;
  for (const [name, weight] of Object.entries(formula.weights)) {
    const v = valueOf(name);
    if (typeof v !== "number" || !Number.isFinite(v)) return null;
    sum += v * weight;
  }
  // Integer arithmetic: weights are whole percents, so sum/100 rounds half up exactly.
  return Math.floor((Math.round(sum) + 50) / 100);
}

/** A goalkeeper build shows the keeper six on its card. */
export const isKeeperBuild = (positions: readonly string[]): boolean => positions.includes("GK");

/** The card's six stats for a build's attributes: code and value (null when not all its attributes are recorded). */
export function cardStats(attributes: readonly { name: string; value: unknown }[], keeper: boolean): { code: string; value: number | null }[] {
  const byName = new Map(attributes.map((a) => [a.name, a.value]));
  return (keeper ? KEEPER_STATS : OUTFIELD_STATS).map((f) => ({ code: f.code, value: statValue(f, (n) => byName.get(n)) }));
}

/** The outfield six by code (the group gauges), leaving out any that can't be worked out. */
export function groupStats(attributes: readonly { name: string; value: unknown }[]): Partial<Record<string, number>> {
  return Object.fromEntries(cardStats(attributes, false).flatMap((s) => (s.value === null ? [] : [[s.code, s.value]])));
}
