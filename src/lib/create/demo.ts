// The preview's demo (D-148, Chime 3 Dec: "use Protégé as the demo club", "10 demo builds… in case I'm presenting it"):
// Protégé FC's club page with its crest and a whole XI (eleven builds, a left back and a right back), and two builds for My builds in
// archetypes the club page doesn't use. Example data: each build's values come from one of our creators' builds
// (content/builds) so the cards read like real ones; the names are ProBuilds' own labels, not real players. Made on
// the server from the site's content; the preview passes it to the pages (never the live site).
import type { LoadedBuild } from "../content/load.ts";
import type { ArchetypeFile, Position } from "../content/types.ts";
import { POSITIONS_BY_ARCHETYPE, POSITIONS_BY_GROUP, type SubmitDraft } from "../submit/editor.ts";
import type { ClubPage } from "./clubs.ts";
import { PROTEGE_LOGO } from "./demo-logo.ts";
import type { SavedBuild } from "./saved.ts";
import { draftDocument } from "./views.ts";

/** The demo page's fixed members' link, /c/protegefc1, and the private id and key the preview's stand-in keeps it by. */
export const DEMO_SLUG = "protegefc1";
export const DEMO_ID = "0e1c5a1e-7f0e-4d1c-9a2b-000000000001";
export const DEMO_KEY = "protegedemoprotegedemo27";

export interface Demo {
  page: ClubPage;
  id: string;
  key: string;
  saved: SavedBuild[];
}

// [archetype, the card's name, its position when the build's own would be the wrong side] for the club page, front to
// back: a whole XI, so the back four has a left back and a right back (Chime, 3 Dec: "there's no right back"), and the
// midfield keeps a CM whichever Maestro build comes first as builds are added; then My builds'.
type Pick = [archetype: string, title: string, position?: Position];
const CLUB: Pick[] = [
  ["finisher", "Box Finisher"],
  ["spark", "Left Wing Spark"],
  ["magician", "Free Role Magician"],
  ["creator", "No. 10 Creator"],
  ["maestro", "Deep Maestro", "CM"],
  ["disruptor", "Midfield Destroyer"],
  ["marauder", "Overlap Left-Back", "LB"],
  ["boss", "Back-Line Boss"],
  ["progressor", "Ball-Playing CB"],
  ["marauder", "Overlap Right-Back", "RB"],
  ["shot-stopper", "Protégé No. 1"],
];
const MINE: Pick[] = [
  ["target", "Target Man"],
  ["recycler", "Holding Recycler"],
];

/** A creator's build as an editor draft: its values, positions in its line, PlayStyle+ signatures first. */
export function buildDraft(build: LoadedBuild, file: ArchetypeFile): SubmitDraft | null {
  const archetype = file.archetypes.find((a) => a.id === build.archetype.id);
  if (!archetype || typeof build.level !== "number" || !build.body || typeof build.skillMoves !== "number" || typeof build.weakFoot !== "number") return null;
  const plus = [...build.playStyles.signature, ...build.playStyles.plus];
  if (plus.length < 2) return null;
  // Only positions the archetype is played in (RESEARCH §10.8), its main one when the build lists none of them.
  const fits = POSITIONS_BY_ARCHETYPE[archetype.id] ?? POSITIONS_BY_GROUP[archetype.positionGroup];
  const positions = build.positions.filter((p): p is Position => fits.includes(p));
  return {
    archetype: archetype.id,
    positions: positions.length > 0 ? positions : [fits[0]!],
    level: build.level,
    heightCm: build.body.heightCm,
    weightKg: build.body.weightKg,
    attributes: build.attributes.map((a) => ({ name: a.name, value: a.value })),
    skillMoves: build.skillMoves,
    weakFoot: build.weakFoot,
    plus: [plus[0]!, plus[1]!],
    regular: [...build.playStyles.regular],
    title: "",
    credit: "",
  };
}

/** The first of the archetype's builds not used yet that makes a whole draft, named and credited (and moved to
 * `position`, when given). */
function pick(builds: LoadedBuild[], file: ArchetypeFile, [archetype, title, position]: Pick, credit: string, date: string, used: Set<LoadedBuild>): SubmitDraft | null {
  for (const b of builds.filter((x) => x.archetype.id === archetype && !used.has(x))) {
    const draft = buildDraft(b, file);
    if (!draft) continue;
    const named = { ...draft, ...(position ? { positions: [position] } : {}), title, credit };
    if (!draftDocument(named, file, date).ok) continue;
    used.add(b);
    return named;
  }
  return null;
}

export function makeDemo(builds: LoadedBuild[], file: ArchetypeFile, date: string): Demo {
  const used = new Set<LoadedBuild>();
  const club = CLUB.map((p) => pick(builds, file, p, "Protégé FC", date, used)).filter((d): d is SubmitDraft => d !== null);
  const mine = MINE.map((p) => pick(builds, file, p, "", date, used)).filter((d): d is SubmitDraft => d !== null);
  return {
    id: DEMO_ID,
    key: DEMO_KEY,
    page: {
      slug: DEMO_SLUG,
      name: "Protégé FC",
      note: "Strike first. Strike hard. No mercy. Our builds for league nights: pick your position, save it to My builds and make it yours.",
      logo: PROTEGE_LOGO,
      builds: club.map((d) => draftDocument(d, file, date).document),
      updatedAt: `${date}T09:00:00.000Z`,
    },
    saved: mine.map((draft, i) => ({ id: `demo000${i + 1}`, draft, savedAt: `${date}T0${8 - i}:00:00.000Z` })),
  };
}
