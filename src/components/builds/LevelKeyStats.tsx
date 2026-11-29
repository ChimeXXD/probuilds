"use client";

import { ATTRIBUTE_GROUPS } from "@/lib/content/attributes";
import type { LevelsView } from "@/lib/build-level";
import { KeyStats } from "./KeyStats";
import { useLevelValues } from "./useLevelValues";

// The build page's six key stats at the level on the switch (D-136 (2)): each the build's own, scaled with its group's
// attributes (useLevelValues; A-18 still open). Without the guide, the build's own.
export function LevelKeyStats({ stats, levels }: { stats: { code: string; value: string | null }[]; levels: LevelsView | null }) {
  const { ratingOf, still } = useLevelValues(levels);
  const moved = stats.map((s) => {
    const group = ATTRIBUTE_GROUPS.find((g) => g.code === s.code);
    const n = s.value === null ? NaN : Number(s.value);
    return Number.isFinite(n) && group ? { ...s, value: String(ratingOf(n, group.attributes)) } : s;
  });
  return <KeyStats stats={moved} roll still={still} />;
}
