// The landing's build chart (public/landing/index.html, "Copy the build"): for each archetype, its top build as the
// archetype page lists it (Meta pick, then Recommended, then the rest), and how many builds it has. Written at build
// time as /landing-builds.json and put into the landing by scripts/preview-home.mjs, so the chart always shows the
// builds the site has (combined audit, 4 Dec: the landing's own copy named a draft, "Meta Finisher", with 9 builds when
// probuilds.club had 6, and said Level 55 and Season 2 for every archetype).
import { archetypeBuilds, BADGE_LABEL } from "./archetype-page.ts";
import { keyStatsOf } from "./content/demo.ts";
import { groupStats } from "./content/key-stats.ts";
import type { Content } from "./content/load.ts";

/** The chart's six axes, in its order. */
const AXES = ["PAC", "SHO", "PAS", "DRI", "DEF", "PHY"] as const;

export interface LandingBuild {
  name: string;
  title: string;
  pos: string[];
  cm: string;
  kg: string;
  level: number | null;
  count: string;
  stats: number[];
  badge: string | null;
  season: number;
  /** The caption under the chart and the hint beside it (landingCaption, landingHint). */
  cap: string;
  hint: string;
}

const known = (v: unknown): v is number => typeof v === "number";

export function landingBuilds(content: Pick<Content, "archetypeFile" | "builds">): Record<string, LandingBuild> {
  const out: Record<string, LandingBuild> = {};
  for (const archetype of content.archetypeFile.archetypes) {
    const builds = archetypeBuilds(content.builds, archetype.id);
    const top = builds[0];
    if (!top || typeof top.title !== "string") continue;
    const stats = keyStatsOf(top) ?? groupStats(top.attributes);
    const entry = {
      name: archetype.name,
      title: top.title,
      pos: [...top.positions],
      cm: known(top.body.heightCm) ? String(top.body.heightCm) : "",
      kg: known(top.body.weightKg) ? String(top.body.weightKg) : "",
      level: known(top.level) ? top.level : null,
      count: String(builds.length),
      stats: AXES.map((code) => stats[code] ?? 0),
      badge: top.badge ? BADGE_LABEL[top.badge] : null,
      season: top.versionTag.season,
    };
    out[archetype.id] = { ...entry, cap: landingCaption(entry), hint: landingHint(entry) };
  }
  return out;
}

/** "Meta Finisher · ST CF · Level 55 · 185 cm · 80 kg", the chart's caption. */
export function landingCaption(b: Omit<LandingBuild, "cap" | "hint">): string {
  return [b.title, b.pos.join(" "), b.level === null ? "" : `Level ${b.level}`, b.cm && `${b.cm} cm`, b.kg && `${b.kg} kg`].filter(Boolean).join(" · ");
}

/** "Meta pick · FC 27 · Season 2": what the build is and the season it was made for. */
export const landingHint = (b: Pick<LandingBuild, "badge" | "season">) => `${b.badge ?? "Top build"} · FC 27 · Season ${b.season}`;
