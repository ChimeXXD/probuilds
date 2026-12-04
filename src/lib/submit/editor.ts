// Submit a build, the editor's rules (D-85 to D-90) and Figma's sample (start 400:3219, attributes 399:3121,
// PlayStyles 406:3024, name and share 401:3616; D-107). Game numbers come from RESEARCH §10 with their status:
// AP by level (§10.1), height and weight ranges (§10.3, read in game by Chime) and each archetype's attribute prices,
// starting values and caps (prices-fc27.json, Pro Clubs HQ, D-136 (1)) are real. What isn't known yet is what height
// and weight change, shown only for the sample's own values, and the AcceleRATE rule (sources disagree, §10.3; D-90
// says check in game first).
import { ATTRIBUTE_GROUPS } from "../content/attributes.ts";
import type { PricesFile } from "../content/prices.ts";
import type { Archetype, ArchetypeFile, Position, PositionGroup } from "../content/types.ts";
import { type ArchetypePrices, costBetween, pointCost, type StarPrice } from "../level-guide.ts";

export interface SubmitDraft {
  archetype: string;
  positions: Position[];
  level: number;
  heightCm: number;
  weightKg: number;
  /** Raw values, as Edit Attributes shows them with Attribute totals off. */
  attributes: { name: string; value: number }[];
  skillMoves: number;
  weakFoot: number;
  /** The two PlayStyle+ slots: signatures, or one signature and one specialization's PlayStyle+ (D-87). */
  plus: [string, string];
  regular: string[];
  title: string;
  credit: string;
  /** The build's own photo (D-150), a small data: URL; none shows the ProBuilds mannequin. */
  photo?: string;
}

/** The six outfield groups the editor draws (Figma 399:3121); Goalkeeping isn't drawn. */
export const EDITOR_GROUPS = ATTRIBUTE_GROUPS.slice(0, 6);
const ORDER: string[] = EDITOR_GROUPS.flatMap((g) => [...g.attributes]);

// Figma's sample build, copied from the frames (D-107). The editor opens on it. It starts at the top level, 70 since
// Season 3 (combined audit, 4 Dec: Figma's 44 was a Season 2 midpoint, and most Pros now build at the cap).
// Values under the Finisher's starting values are raised to them (FK Accuracy 65, Interceptions 60, Heading Accuracy 75,
// Def. Awareness 55, Standing Tackle 50, Sliding Tackle 40; prices-fc27.json): the game never goes below the start.
const SAMPLE_VALUES = [88, 86, 90, 92, 84, 78, 80, 75, 72, 65, 65, 78, 62, 70, 82, 80, 88, 86, 84, 87, 60, 75, 55, 50, 40, 74, 80, 78, 65];
export const SAMPLE_DRAFT: SubmitDraft = {
  archetype: "finisher",
  positions: ["ST"],
  level: 70,
  heightCm: 185,
  weightKg: 80,
  attributes: ORDER.map((name, i) => ({ name, value: SAMPLE_VALUES[i] ?? 0 })),
  skillMoves: 4,
  weakFoot: 4,
  plus: ["Low Driven Shot", "Chip Shot"],
  regular: ["Finesse Shot", "Power Shot", "Technical", "Rapid", "Quick Step"],
  title: "",
  credit: "",
};

// RESEARCH §10.1: AP each level adds, level 1 to 70 (the grants add up to every total in the table). Season 3 raised the
// cap from 55 to 70 on 3 Dec 2026 (D-152): 25 a level, 50 at 60, 65 and 70, 1,869 AP in all.
const GRANTS = [100, 9, 9, 9, 19, 10, 10, 10, 10, 38, 13, 13, 13, 13, 25, 13, 13, 13, 13, 44, 19, 19, 19, 19, 38, 25, 25, 25, 25, 63,
  25, 25, 25, 25, 38, 25, 25, 25, 25, 50, 25, 25, 25, 25, 44, 25, 25, 25, 25, 63, 25, 25, 25, 25, 50,
  25, 25, 25, 25, 50, 25, 25, 25, 25, 50, 25, 25, 25, 25, 50];
export const LEVEL_MAX = GRANTS.length;
const count = (n: number) => n.toLocaleString("en-US");

/** The AP a Pro has at a level, 1 to 70. */
export const apAtLevel = (level: number) => GRANTS.slice(0, Math.min(Math.max(level, 1), LEVEL_MAX)).reduce((a, b) => a + b, 0);

/** "1,062 AP to spend" and "Level 45 adds 44 AP" (400:3372, "more" said AP of what; combined audit, 4 Dec); no next line at the top level. */
export function levelLine(level: number): { spend: string; next: string | null } {
  const next = GRANTS[level];
  return { spend: `${count(apAtLevel(level))} AP to spend`, next: next === undefined ? null : `Level ${level + 1} adds ${next} AP` };
}

/**
 * Each archetype's prices as a page carries them (content/archetypes/prices-fc27.json cut to numbers, about a third of
 * its size): per attribute [start, cap, then each band's last value and AP per point], per star rating [start, cap,
 * then each star and its AP]. `pricesFor` turns one archetype's back into the level guide's shape.
 */
export type EditorPrices = Record<string, { a: Record<string, number[]>; sm?: number[]; wf?: number[] }>;

export function editorPrices(file: PricesFile | null): EditorPrices {
  if (!file) return {};
  const stars = (p: StarPrice | undefined) => (p ? [p.start, p.max, ...p.cost.flatMap((c) => [c.star, c.ap])] : undefined);
  return Object.fromEntries(
    Object.entries(file.archetypes).map(([id, p]) => [
      id,
      {
        a: Object.fromEntries(Object.entries(p.attributes).map(([name, a]) => [name, [a.start, a.max, ...a.cost.flatMap((b) => [b.to, b.ap])]])),
        ...(p.skillMoves ? { sm: stars(p.skillMoves) } : {}),
        ...(p.weakFoot ? { wf: stars(p.weakFoot) } : {}),
      },
    ]),
  );
}

/** One archetype's prices from the page's numbers, or undefined when the archetype has none. */
export function pricesFor(prices: EditorPrices | undefined, archetype: string): ArchetypePrices | undefined {
  const p = prices?.[archetype];
  if (!p) return undefined;
  const pairs = (n: number[]) => Array.from({ length: (n.length - 2) / 2 }, (_, i) => [n[2 + i * 2]!, n[3 + i * 2]!] as const);
  const stars = (n: number[] | undefined): StarPrice | undefined => (n ? { start: n[0]!, max: n[1]!, cost: pairs(n).map(([star, ap]) => ({ star, ap })) } : undefined);
  const attributes: ArchetypePrices["attributes"] = {};
  for (const [name, n] of Object.entries(p.a)) {
    let from = n[0]! + 1;
    attributes[name] = {
      start: n[0]!,
      max: n[1]!,
      cost: pairs(n).map(([to, ap]) => {
        const band = { from, to, ap };
        from = to + 1;
        return band;
      }),
    };
  }
  const sm = stars(p.sm);
  const wf = stars(p.wf);
  return { attributes, ...(sm ? { skillMoves: sm } : {}), ...(wf ? { weakFoot: wf } : {}) };
}

/** Where an attribute can go for an archetype: from its starting value to its cap; 0 to 99 where no price is known. */
export function attributeRange(prices: ArchetypePrices | undefined, name: string): { min: number; max: number } {
  const p = prices?.attributes[name];
  return p ? { min: p.start, max: p.max } : { min: 0, max: 99 };
}

/** Where a star rating can go for an archetype (it starts at the archetype's rating); 1 to 5 where none is known. */
export function starRange(prices: ArchetypePrices | undefined, key: "skillMoves" | "weakFoot"): { min: number; max: number } {
  const p = prices?.[key];
  return p ? { min: p.start, max: p.max } : { min: 1, max: 5 };
}

/** What the draft's values cost from the archetype's starting values, at its prices; null when none are known. */
export function apSpent(draft: Pick<SubmitDraft, "attributes" | "skillMoves" | "weakFoot">, prices: ArchetypePrices | undefined): number | null {
  if (!prices) return null;
  let spent = 0;
  for (const { name, value } of draft.attributes) {
    const p = prices.attributes[name];
    if (p) spent += costBetween((v) => pointCost(p, v), p.start, Math.min(Math.max(value, p.start), p.max));
  }
  for (const key of ["skillMoves", "weakFoot"] as const) {
    const p = prices[key];
    if (p) spent += p.cost.filter((c) => c.star > p.start && c.star <= draft[key]).reduce((sum, c) => sum + c.ap, 0);
  }
  return spent;
}

/**
 * The "AP left" counter (D-85 (3)): the level's AP less what the values cost at the archetype's prices (combined
 * audit, 4 Dec: it showed a fixed 1,011 from Figma whatever was typed). Over the level's AP it says "AP over" and the
 * meter turns red. With no prices for the archetype it shows only the level's AP.
 */
export function apCounter(draft: SubmitDraft, prices?: ArchetypePrices) {
  const total = apAtLevel(draft.level);
  const spent = apSpent(draft, prices);
  const at = `${count(total)} at level ${draft.level}`;
  if (spent === null) return { left: count(total), label: "AP at this level", spent: "Prices not known", total: at, percent: 0, over: false };
  const over = spent > total;
  return { left: count(Math.abs(total - spent)), label: over ? "AP over" : "AP left", spent: `${count(spent)} spent`, total: at, percent: (spent / total) * 100, over };
}

// RESEARCH §10.3, read in game by Chime (25 Nov), converted to cm and kg.
// TODO(Chime): Figma draws the Finisher's range as 164 cm (FCClub); the game's 5'5" is 165 cm, used here.
const RANGES: Record<string, [number, number, number, number]> = {
  "shot-stopper": [178, 198, 80, 100], "sweeper-keeper": [183, 201, 80, 100], progressor: [178, 196, 75, 95],
  boss: [180, 196, 80, 100], marauder: [168, 188, 65, 85], disruptor: [168, 188, 65, 85], recycler: [173, 193, 65, 85],
  maestro: [163, 188, 65, 85], creator: [163, 188, 65, 85], spark: [163, 188, 60, 80], magician: [163, 188, 60, 80],
  finisher: [165, 190, 70, 90], target: [178, 196, 80, 100],
};

export function bodyRange(archetype: string) {
  const [hMin, hMax, wMin, wMax] = RANGES[archetype] ?? RANGES.finisher!;
  return { height: { min: hMin, max: hMax }, weight: { min: wMin, max: wMax } };
}

/** 185 → `6'1"`, 80 → "176 lb": height's main value (D-121 (6)) and weight's small one (Figma 436:8531). */
export function heightImperial(cm: number) {
  const inches = Math.round(cm / 2.54);
  return `${Math.floor(inches / 12)}'${inches % 12}"`;
}
export const weightImperial = (kg: number) => `${Math.round(kg / 0.45359237)} lb`;

/**
 * "What your body changes" and the AcceleRATE (D-90 (1)): Figma's sample figures, for the sample's Finisher at
 * 185 cm and 80 kg only. Every other body returns null until the effects are read in game (RESEARCH §10.3).
 */
export function bodyChanges(draft: Pick<SubmitDraft, "archetype" | "heightCm" | "weightKg">) {
  if (draft.archetype !== "finisher" || draft.heightCm !== 185 || draft.weightKg !== 80) return null;
  return {
    changes: [
      { attribute: "Acceleration", delta: -2 },
      { attribute: "Agility", delta: -2 },
      { attribute: "Strength", delta: 2 },
    ],
    accelerate: "Controlled",
    rule: "Explosive needs 182 cm or less. Updates as you set attributes.",
  };
}

/** "−2", "+2": the minus sign Figma uses. */
export const signed = (delta: number) => `${delta < 0 ? "−" : "+"}${Math.abs(delta)}`;

/** A group's number beside its heading: the average of its values, rounded, as Figma's sample shows. */
export function groupAverage(attributes: SubmitDraft["attributes"], code: string): number {
  const names: readonly string[] = EDITOR_GROUPS.find((g) => g.code === code)?.attributes ?? [];
  const values = attributes.filter((a) => names.includes(a.name)).map((a) => a.value);
  return values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0;
}

/** The value's error (Figma 428:5513), or null. */
export const attributeError = (value: number, max = 99, archetype = "") =>
  value > 99 ? "Attributes go up to 99" : value > max ? `Up to ${max} for ${archetype ? `a ${archetype}` : "this archetype"}` : null;

/** The attribute after this one, for "Typing · next: Shot Power"; null after the last. */
export function nextAttribute(name: string): string | null {
  const i = ORDER.indexOf(name);
  return i >= 0 ? (ORDER[i + 1] ?? null) : null;
}

/** "Finisher · Level 44 · Attributes" over steps 2 and 3. */
export const stepLine = (draft: SubmitDraft, archetype: Archetype, step: string) => `${archetype.name} · Level ${draft.level} · ${step}`;

/** The archetype picker's groups (Figma "Groups" chips), in the game's order. */
export const archetypesIn = (file: ArchetypeFile, group: PositionGroup) => file.archetypes.filter((a) => a.positionGroup === group);

// "Tap all you play" (D-147). Each line lists every position its archetypes are played in, combined: our creators'
// builds (content/builds) plus RealSport101's and Dexerto's FC 27 position guides (RESEARCH §10.8). Forward keeps
// Figma's order. No source puts an archetype at LWB or RWB, so they're left out until one does.
export const POSITIONS_BY_GROUP: Record<PositionGroup, Position[]> = {
  goalkeeper: ["GK"],
  defender: ["CB", "LB", "RB", "CDM"],
  midfielder: ["CDM", "CM", "CAM"],
  attacker: ["ST", "CF", "LW", "RW", "CAM", "LM", "RM"],
};

/** Where each archetype is mostly played (same sources): a new pick starts on the first. */
export const POSITIONS_BY_ARCHETYPE: Record<string, Position[]> = {
  "shot-stopper": ["GK"],
  "sweeper-keeper": ["GK"],
  progressor: ["CB", "CDM"],
  boss: ["CB", "LB", "RB"],
  marauder: ["LB", "RB"],
  disruptor: ["CDM"],
  recycler: ["CDM"],
  maestro: ["CM", "CDM", "CAM"],
  creator: ["CAM"],
  spark: ["LW", "RW", "ST"],
  magician: ["ST", "CAM", "LW", "RW", "LM", "RM"],
  finisher: ["ST", "CF"],
  target: ["ST", "LW", "RW", "LM", "RM"],
};

/** The position a new pick of this archetype starts on. */
export const firstPosition = (archetype: Archetype): Position =>
  POSITIONS_BY_ARCHETYPE[archetype.id]?.[0] ?? (POSITIONS_BY_GROUP[archetype.positionGroup][0] as Position);

/** The regular PlayStyles by category, in Figma's order (406:3024). */
export const PLAYSTYLE_CATEGORIES: readonly { name: string; playStyles: readonly string[] }[] = [
  { name: "Shooting", playStyles: ["Finesse Shot", "Chip Shot", "Power Shot", "Dead Ball", "Precision Header", "Acrobatic", "Low Driven Shot", "Gamechanger"] },
  { name: "Ball control", playStyles: ["Technical", "Rapid", "First Touch", "Trickster", "Press Proven"] },
  { name: "Passing", playStyles: ["Incisive Pass", "Pinged Pass", "Long Ball Pass", "Tiki Taka", "Whipped Pass", "Inventive"] },
  { name: "Physical", playStyles: ["Quick Step", "Relentless", "Long Throw", "Bruiser", "Enforcer"] },
  { name: "Defending", playStyles: ["Jockey", "Block", "Intercept", "Anticipate", "Slide Tackle", "Aerial Fortress"] },
];

export interface PlusOption {
  name: string;
  /** "Signature", or the specialization that gives it ("Finisher+"). */
  source: string;
  specialization: string | null;
}

/** What a PlayStyle+ slot can hold (D-87): the archetype's two signatures and its specializations' PlayStyle+. */
export function plusOptions(archetype: Archetype): PlusOption[] {
  const signatures = archetype.signaturePlayStyles.map((s) => ({ name: s.name, source: "Signature", specialization: null }));
  // By PlayStyle name, as Figma lists the Finisher's (Chip Shot, Gamechanger, Relentless; 406:3322).
  const specs = (archetype.specializations ?? [])
    .map((s) => ({ name: s.playStyle, source: s.name, specialization: s.name }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return [...signatures, ...specs];
}

/** The archetype's two signatures, its default PlayStyle+. */
export const defaultPlus = (archetype: Archetype): [string, string] => [
  archetype.signaturePlayStyles[0]?.name ?? "",
  archetype.signaturePlayStyles[1]?.name ?? "",
];

/**
 * Puts `name` in slot `slot`. A specialization's PlayStyle+ replaces a signature, and only one specialization is
 * active at a time, so the other slot then holds a signature.
 */
export function pickPlus(plus: SubmitDraft["plus"], archetype: Archetype, slot: 0 | 1, name: string): SubmitDraft["plus"] {
  const options = plusOptions(archetype);
  const isSpec = (n: string) => options.some((o) => o.name === n && o.specialization);
  const signatures = options.filter((o) => !o.specialization).map((o) => o.name);
  const next: [string, string] = [...plus];
  const other = slot === 0 ? 1 : 0;
  next[slot] = name;
  if (next[other] === name || (isSpec(name) && isSpec(next[other]))) {
    next[other] = signatures.find((s) => s !== name) ?? next[other];
  }
  return next;
}

// Level rewards, FC 27 Season 2 (Pro Clubs HQ's level rewards, read from the game, 22 Oct; RESEARCH §1): a PlayStyle
// slot at levels 5, 15, 40 and 55, and the archetype's two Signature PlayStyles become PlayStyle+ at 20 and 55.
// Season 3's levels 56 to 70 add none (D-152).
// Amps can add PlayStyles for a while, but they aren't part of a build.
export const PLAYSTYLE_SLOT_LEVELS = [5, 15, 40, 55] as const;
export const PLUS_LEVELS = [20, 55] as const;
const reached = (levels: readonly number[], level: number) => levels.filter((l) => level >= l).length;
/** How many regular PlayStyles a Pro at this level can equip (0 to 4). */
export const playStyleSlots = (level: number) => reached(PLAYSTYLE_SLOT_LEVELS, level);
/** How many of the two Signature PlayStyles are PlayStyle+ at this level (0 to 2). */
export const plusSlots = (level: number) => reached(PLUS_LEVELS, level);
/** The level that opens the next one, or null at the last. */
export const nextUnlock = (levels: readonly number[], level: number): number | null => levels.find((l) => l > level) ?? null;

/**
 * The regular PlayStyles, without the two PlayStyle+ (a PlayStyle picked as one stops being a regular one), and no
 * more than the level's slots: lowering the level drops the last ones picked.
 */
export const regularOf = (draft: Pick<SubmitDraft, "plus" | "regular" | "level">) =>
  draft.regular.filter((r) => !draft.plus.includes(r)).slice(0, playStyleSlots(draft.level));

/** The slots' PlayStyle+ the level has upgraded (slot 1 first), and the rest, still Signature PlayStyles. */
export function plusAtLevel(draft: Pick<SubmitDraft, "plus" | "level">): { plus: string[]; signatures: string[] } {
  const n = plusSlots(draft.level);
  return { plus: draft.plus.slice(0, n), signatures: draft.plus.slice(n) };
}

/** The specialization the slots pick, or null when both are signatures. */
export function chosenSpecialization(plus: SubmitDraft["plus"], archetype: Archetype): string | null {
  return plusOptions(archetype).find((o) => o.specialization && plus.includes(o.name))?.specialization ?? null;
}

/** A new archetype resets what belongs to it: its positions, PlayStyle+ and body range (middle of the range). */
export function withArchetype(draft: SubmitDraft, archetype: Archetype, prices?: ArchetypePrices): SubmitDraft {
  const range = bodyRange(archetype.id);
  const middle = (r: { min: number; max: number }) => Math.round((r.min + r.max) / 2);
  // Each value is kept inside the new archetype's start and cap (a value the game can't have isn't carried over).
  const within = (value: number, r: { min: number; max: number }) => Math.min(Math.max(value, r.min), r.max);
  return {
    ...draft,
    archetype: archetype.id,
    positions: [firstPosition(archetype)],
    plus: defaultPlus(archetype),
    heightCm: middle(range.height),
    weightKg: middle(range.weight),
    attributes: draft.attributes.map((a) => ({ ...a, value: within(a.value, attributeRange(prices, a.name)) })),
    skillMoves: within(draft.skillMoves, starRange(prices, "skillMoves")),
    weakFoot: within(draft.weakFoot, starRange(prices, "weakFoot")),
  };
}

/** "Your Finisher": the card's name while the build has none (Figma 401:3616). */
export const titleOf = (draft: SubmitDraft, archetype: Archetype) => draft.title.trim() || `Your ${archetype.name}`;

/** "your-finisher". */
export const slugOf = (title: string) =>
  title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "build";
