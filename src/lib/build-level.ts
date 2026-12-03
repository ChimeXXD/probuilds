// The build page's level switch and the sample's figures around it (Figma "Section - Your level" 298:3669, the
// level-32 state 371:1697, "All of it at level 55" 298:3734; D-43, D-107). Only the sample build has them: a recorded
// build needs each archetype's attribute prices (O-14) and the level engine (Sharon's PR #7) to work them out, so
// for now the switch moves between the levels the sample draws and nowhere else.
import { LEVEL_MAX } from "./content/attributes.ts";
import type { LoadedBuild } from "./content/load.ts";
import type { PricesFile } from "./content/prices.ts";
import { levelGuide } from "./level-guide.ts";
import { apAtLevel } from "./submit/editor.ts";

// Copy from the Figma frames, word for word.
export const SAMPLE_LABEL = "Sample build · values and prices not checked in game";
export const SAMPLE_FOOTNOTE =
  "Draft only: PlayStyle icons are EA's art, archetype emblems are Pro Clubs HQ's tracings and the stances are Chime's screenshots. None of them ships as is.";

export interface LevelState {
  level: number;
  /** "1,419": the AP the level gives, spent and left, as the AP line shows them. */
  ap: string;
  spent: string;
  left: string;
  /** Spent and left as shares of the level's AP, for the bar under the AP line (Storage meter, #14). */
  share: ApShare;
  /** "At level 32 you're 695 AP short of this build. …", or null when the whole build fits. */
  callout: string | null;
  /** Above the build's own level, where the guide spends the extra AP on it (D-153): says so; else null. */
  grown?: string | null;
}

export interface LevelsView {
  /** The drawn levels, lowest first. */
  states: LevelState[];
  /** The build's own level, where the switch starts. */
  initial: number;
  /** The end of the track. */
  max: number;
  /** The level the specialization unlocks at, marked with a taller tick on the track; null when not recorded. */
  specializationAt: number | null;
  /**
   * The level guide's values (D-136 (2)): every attribute and star rating the build raises, and their value at each
   * state's level (one row per state, in `names` order). Null for the sample's drawn levels, which have none.
   */
  values: { names: string[]; byLevel: number[][] } | null;
  /** Where the prices come from, credited under the switch; null for the sample's figures. */
  pricesFrom: { name: string; url: string } | null;
  /** Attributes with no confirmed price (keepers' Long Shots and Volleys): shown at the build's value, not counted. */
  unpriced: string[];
}

const count = (n: number) => n.toLocaleString("en-US");

export interface ApShare {
  /** 0–1: the spent part of the bar (at most the whole bar). */
  spent: number;
  /** 0–1: the part left over. */
  left: number;
  /** The build needs more AP than the level gives (the level is short of it, or spends more than it has). */
  over: boolean;
}

/**
 * Spent and left as shares of the AP a level gives (the Storage meter under the AP line, motion-bookmarks.pdf #14).
 * `short` is the level's AP short of the build (null when it all fits): a short level spends all it has, so spent alone
 * never shows it.
 */
export function apShare(ap: number, spent: number, short: number | null = null): ApShare {
  const over = (short !== null && short > 0) || spent > ap;
  if (ap <= 0) return { spent: over ? 1 : 0, left: 0, over };
  return { spent: Math.min(spent / ap, 1), left: Math.max(ap - spent, 0) / ap, over };
}

/** The sample's drawn levels, or null for a build without them (every recorded build, for now). */
export function levelsView(build: LoadedBuild): LevelsView | null {
  const sample = build.sample;
  // A sample drawn only as an archetype card has no levels (Tall and Quick Finisher): no switch, as no frame draws it.
  if (!sample || sample.levels.length === 0 || typeof build.level !== "number") return null;
  const reachedFrom = sample.specialization?.reachedFrom;
  const states = [...sample.levels]
    .sort((a, b) => a.level - b.level)
    .map((l) => ({
      level: l.level,
      ap: count(l.ap),
      spent: count(l.spent),
      left: count(l.ap - l.spent),
      share: apShare(l.ap, l.spent, l.apShort),
      callout:
        l.apShort === null
          ? null
          : `At level ${l.level} you're ${count(l.apShort)} AP short of this build.${reachedFrom ? ` Its specialization needs level ${reachedFrom}.` : ""}`,
    }));
  return { states, initial: build.level, max: LEVEL_MAX, specializationAt: reachedFrom ?? null, values: null, pricesFrom: null, unpriced: [] };
}

/**
 * The level guide for a build whose archetype is priced (D-136 (2)): every level from 1 to 70, its AP (RESEARCH §10.1),
 * what the build spends there and has left, every attribute's value, and the level the specialization's targets are all
 * met. Above the build's own level the extra AP grows it (D-153). Null when the archetype has no prices, the build's level isn't recorded, an attribute isn't a number, or a
 * value can't be bought at the archetype's prices (past its cap).
 */
export function guideLevelsView(
  build: LoadedBuild,
  prices: PricesFile | null,
  /** The specialization's targets as the page shows them (a sample counts all at one value, D-107). */
  goal: { attribute: string; target: number | null }[] = [],
): LevelsView | null {
  const table = prices?.archetypes[build.archetype.id];
  if (!prices || !table || typeof build.level !== "number") return null;
  const targets: Record<string, number> = {};
  for (const a of build.attributes) {
    if (typeof a.value !== "number") return null;
    targets[a.name] = a.value;
  }
  if (typeof build.skillMoves === "number") targets["Skill Moves"] = build.skillMoves;
  if (typeof build.weakFoot === "number") targets["Weak Foot"] = build.weakFoot;
  // The specialization's targets first (D-137 (1)), where the page knows them.
  const first = Object.fromEntries(goal.flatMap((t) => (t.target === null ? [] : [[t.attribute, t.target]])));
  // Above the build's own level the extra AP grows the build (D-153), so a level-55 build reads as one at 70.
  const guide = levelGuide(table, targets, apAtLevel, LEVEL_MAX, first, build.level);
  // A value past the archetype's cap (or a star with no price) can't be bought at any level: no guide, not "∞ AP short".
  if (!Number.isFinite(guide.total)) return null;
  const names = Object.keys(guide.steps[0]?.values ?? {});
  const met = (values: Record<string, number>) => goal.length > 0 && goal.every((t) => t.target !== null && (values[t.attribute] ?? 0) >= t.target);
  const unlockAt = guide.steps.find((s) => met(s.values))?.level ?? null;
  const states = guide.steps.map((s) => {
    const short = guide.total > s.ap ? guide.total - s.ap : null;
    return {
      level: s.level,
      ap: count(s.ap),
      spent: count(s.spent),
      left: count(s.ap - s.spent),
      share: apShare(s.ap, s.spent, short),
      callout:
        short === null
          ? null
          : `At level ${s.level} you're ${count(short)} AP short of this build.${unlockAt && unlockAt > s.level ? ` Its specialization needs level ${unlockAt}.` : ""}`,
      grown: s.level > build.level && short === null ? grownNote(build.level) : null,
    };
  });
  return {
    states,
    initial: build.level,
    max: LEVEL_MAX,
    specializationAt: unlockAt,
    values: { names, byLevel: guide.steps.map((s) => names.map((n) => s.values[n]!)) },
    pricesFrom: { name: prices.source.name, url: prices.source.url },
    unpriced: guide.unpriced,
  };
}

/** The line under the switch above the build's own level (D-153): the values there are ProBuilds', not the creator's. */
export const grownNote = (level: number) =>
  `Above level ${level}, ProBuilds spends the extra AP for you: the attributes this build raised keep growing in step, up to the game's max. Everything else stays as built.`;

/** "All of it at level 55 · Every step of the build fits, with 9 AP to spare." from the guide, at the build's own level. */
export function guideAllOfIt(levels: LevelsView | null): { heading: string; text: string } | null {
  const own = levels?.states.find((s) => s.level === levels.initial);
  if (!own || own.callout !== null) return null;
  return { heading: `All of it at level ${own.level}`, text: `Every step of the build fits, with ${own.left} AP to spare.` };
}

/** "All of it at level 55 · Every step of the build fits, with 9 AP to spare." at the build's own level. */
export function allOfItView(build: LoadedBuild): { heading: string; text: string } | null {
  const own = build.sample?.levels.find((l) => l.level === build.level);
  if (!own || own.apShort !== null) return null;
  const left = own.ap - own.spent;
  return { heading: `All of it at level ${own.level}`, text: `Every step of the build fits, with ${count(left)} AP to spare.` };
}

/** The drawn level nearest to where the slider was let go; the higher one on a tie. */
export function nearestLevel(levels: readonly number[], value: number): number {
  return levels.reduce((best, l) => (Math.abs(l - value) <= Math.abs(best - value) ? l : best), levels[0] ?? value);
}

/** The next drawn level down (−1) or up (+1), staying put at either end. */
export function stepLevel(levels: readonly number[], current: number, direction: -1 | 1): number {
  const sorted = [...levels].sort((a, b) => a - b);
  const next = direction < 0 ? sorted.filter((l) => l < current).at(-1) : sorted.find((l) => l > current);
  return next ?? current;
}
