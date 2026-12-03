// What Create's lists draw for a saved draft or a club page's build (D-146): the same preview card as Home's and a
// face page's matching build (BuildPreviewCard), filled from the build document Submit makes. A document that no
// longer passes the validator (a rule changed since it was saved) gets a plain card with its name only.
import { buildPreviewView, type BuildPreviewView } from "../build-preview.ts";
import type { ArchetypeFile, PositionGroup } from "../content/types.ts";
import { asSharedBuild } from "../shared-build.ts";
import { toSubmission } from "../submit/document.ts";
import { type SubmitDraft, titleOf } from "../submit/editor.ts";

export const today = () => new Date().toISOString().slice(0, 10);

/** The build document for a draft (as Copy link and Send for listing send it), and whether it passes the validator. */
export function draftDocument(draft: SubmitDraft, file: ArchetypeFile, date: string) {
  const { document, problems } = toSubmission(draft, file, date);
  return { document, ok: problems.length === 0 };
}

/** A card for a build document; `href` is where the card goes (edit it, or open it on the club page). */
export function documentCard(document: Record<string, unknown>, file: ArchetypeFile, href: string): BuildPreviewView | null {
  const build = asSharedBuild(document, file);
  if (!build) return null;
  return { ...buildPreviewView(build, { sample: false }), href, versionTag: null };
}

/** A saved draft's card, or a plain one (its name, archetype and level) when its document doesn't pass. */
export function draftCard(draft: SubmitDraft, file: ArchetypeFile, href: string, date: string): BuildPreviewView {
  const { document } = draftDocument(draft, file, date);
  const card = documentCard(document, file, href);
  if (card) return card;
  const archetype = file.archetypes.find((a) => a.id === draft.archetype) ?? file.archetypes[0]!;
  return {
    href,
    title: titleOf(draft, archetype),
    tag: null,
    picture: null,
    positions: draft.positions,
    line: `${archetype.name} · Level ${draft.level}`,
    keyStats: [],
    playStylesPlus: [],
    versionTag: null,
    credit: null,
    sample: false,
  };
}

/**
 * A club page's build back as an editor draft, so a member can save it to My builds and make it theirs; null when the
 * document doesn't hold everything the editor needs. The two PlayStyle+ slots come back signatures first.
 */
export function documentDraft(document: Record<string, unknown>, file: ArchetypeFile): SubmitDraft | null {
  const build = asSharedBuild(document, file);
  if (!build || typeof build.level !== "number" || !build.body) return null;
  const plus = [...build.playStyles.signature, ...build.playStyles.plus];
  if (plus.length !== 2 || typeof build.skillMoves !== "number" || typeof build.weakFoot !== "number") return null;
  const credit = build.credits.find((c) => c.role === "made-by")?.name ?? "";
  return {
    archetype: build.archetype.id,
    positions: [...build.positions],
    level: build.level,
    heightCm: build.body.heightCm,
    weightKg: build.body.weightKg,
    attributes: build.attributes.map((a) => ({ name: a.name, value: a.value })),
    skillMoves: build.skillMoves,
    weakFoot: build.weakFoot,
    plus: [plus[0]!, plus[1]!],
    regular: [...build.playStyles.regular],
    title: build.title.slice(0, 40),
    credit: credit === "a player" ? "" : credit.slice(0, 40),
  };
}

/** The lines in a team sheet's order, front to back (D-147): club pages and My builds group builds this way. */
export const LINES: readonly { group: PositionGroup; label: string }[] = [
  { group: "attacker", label: "Forwards" },
  { group: "midfielder", label: "Midfielders" },
  { group: "defender", label: "Defenders" },
  { group: "goalkeeper", label: "Goalkeepers" },
];

/** The line of an archetype id, or null when the file doesn't know it. */
export const lineOf = (archetypeId: unknown, file: ArchetypeFile): PositionGroup | null =>
  file.archetypes.find((a) => a.id === archetypeId)?.positionGroup ?? null;

/** Items by line, in LINES' order, each keeping its place in the list; lines with none are left out. */
export function byLine<T>(items: readonly T[], archetypeOf: (item: T) => unknown, file: ArchetypeFile) {
  return LINES.map((line) => ({
    ...line,
    items: items.map((item, index) => ({ item, index })).filter(({ item }) => (lineOf(archetypeOf(item), file) ?? "attacker") === line.group),
  })).filter((line) => line.items.length > 0);
}
