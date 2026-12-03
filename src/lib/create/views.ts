// What Create's lists draw for a saved draft or a club page's build (D-146): the same preview card as Home's and a
// face page's matching build (BuildPreviewCard), filled from the build document Submit makes. A document that no
// longer passes the validator (a rule changed since it was saved) gets a plain card with its name only.
import { buildPreviewView, type BuildPreviewView } from "../build-preview.ts";
import type { ArchetypeFile } from "../content/types.ts";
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
