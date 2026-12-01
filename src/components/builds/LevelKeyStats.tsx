"use client";

import { ATTRIBUTE_GROUPS } from "@/lib/content/attributes";
import { statFormula } from "@/lib/content/key-stats";
import type { LevelsView } from "@/lib/build-level";
import { KeyStats } from "./KeyStats";
import { useLevelValues } from "./useLevelValues";

// The build page's six key stats at the level on the switch (D-136 (2)): the game's formula on that level's values
// (useLevelValues, content/key-stats.ts). Without the guide, the build's own.
export function LevelKeyStats({ stats, levels }: { stats: { code: string; value: string | null }[]; levels: LevelsView | null }) {
  const { statOf, still } = useLevelValues(levels);
  const moved = stats.map((s) => {
    const attributes = ATTRIBUTE_GROUPS.find((g) => g.code === s.code)?.attributes ?? Object.keys(statFormula(s.code)?.weights ?? {});
    const n = s.value === null ? NaN : Number(s.value);
    return Number.isFinite(n) && attributes.length > 0 ? { ...s, value: String(statOf(s.code, n, attributes)) } : s;
  });
  return <KeyStats stats={moved} roll still={still} />;
}
