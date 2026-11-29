import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// The build files the preview is built from (content/builds), for e2e checks that depend on how many builds an
// archetype has or which build a line shows: creators' builds keep arriving (D-135), so these read the files rather
// than pin a count. Withdrawn builds are never built (rule 8).
interface BuildFile {
  id: string;
  slug: string;
  archetype: string;
  title: string;
  badge: "meta" | "recommended" | null;
  status: string;
}
const DIR = join(process.cwd(), "content", "builds");
export const BUILDS: BuildFile[] = readdirSync(DIR)
  .filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(readFileSync(join(DIR, f), "utf8")) as BuildFile)
  .filter((b) => b.status !== "withdrawn")
  // In the loader's order (lib/content/load.ts: by id).
  .sort((a, b) => a.id.localeCompare(b.id));

export const buildsOf = (archetype: string) => BUILDS.filter((b) => b.archetype === archetype);

/** "Forward · 8 builds", as the archetype page's header words it. */
export const countLine = (group: string, archetype: string) => {
  const n = buildsOf(archetype).length;
  return `${group} · ${n} ${n === 1 ? "build" : "builds"}`;
};

/** Home's lines (D-75, D-124, D-134 (6)): each team line's Meta pick, else its Recommended build. */
export const homeLines = () =>
  ["finisher", "maestro", "boss"].flatMap((id) => {
    const own = buildsOf(id);
    const pick = own.find((b) => b.badge === "meta") ?? own.find((b) => b.badge === "recommended");
    return pick ? [pick] : [];
  });
