"use client";

import type { LevelsView } from "@/lib/build-level";
import { statFormula, statValue } from "@/lib/content/key-stats";
import { useChosenLevel } from "./ChosenLevel";

// The level guide's values at the level picked on the switch (D-136 (2)), for the attributes, gauges and key stats.
// Without the guide (the sample's drawn levels, or no prices) every lookup is undefined and the page shows the build.
export function useLevelValues(levels: LevelsView | null) {
  const { level, still } = useChosenLevel();
  const values = levels?.values ?? null;
  const at = level ?? levels?.initial ?? null;
  const row = values && at !== null ? values.byLevel[levels!.states.findIndex((s) => s.level === at)] : undefined;
  const own = values && levels ? values.byLevel[levels.states.findIndex((s) => s.level === levels.initial)] : undefined;
  const index = (name: string) => values?.names.indexOf(name) ?? -1;
  /** The attribute's value at the picked level. */
  const valueOf = (name: string): number | undefined => (row && index(name) >= 0 ? row[index(name)] : undefined);
  /**
   * A group rating at the picked level: the build's own rating, scaled by how far the group's attributes have come.
   * TODO(Chime): how the game works out a group's rating is open (A-18); this keeps the build's at its own level.
   */
  const ratingOf = (rating: number, attributes: readonly string[]): number => {
    if (!row || !own) return rating;
    const sum = (r: number[]) => attributes.reduce((s, a) => s + (index(a) >= 0 ? r[index(a)]! : 0), 0);
    const base = sum(own);
    return base > 0 ? Math.round((rating * sum(row)) / base) : rating;
  };
  /**
   * A card stat or group gauge at the picked level: the game's formula on the level's values (content/key-stats.ts),
   * else the build's own rating scaled as above.
   */
  const statOf = (code: string, rating: number, attributes: readonly string[]): number => {
    // At the build's own level, its own rating (a sample's is Figma's figure; a recorded build's is the formula's).
    if (!row || row === own) return rating;
    const formula = statFormula(code);
    return (formula && statValue(formula, valueOf)) ?? ratingOf(rating, attributes);
  };
  return { valueOf, ratingOf, statOf, still, guided: values !== null };
}
