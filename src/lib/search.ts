// Search (`/search`, Figma 376:2282 / 376:2393 / 376:2491; D-80 (3)): the faces and builds that match what was typed,
// in two groups. Faces match on their title and the person's name (as the library's search does); builds on their
// name, archetype and positions, and through a matching face they are paired with (Figma finds the 2008 Winger for
// "Ronaldo"). Every word typed must match; case and accents don't count.
import { type BuildPreviewView, buildPreviewView } from "./build-preview.ts";
import type { Content } from "./content/load.ts";
import { type FaceCardView, faceCards, fold, matchesSearch, searchWords, wordIn } from "./faces.ts";

/** The most a search field takes (audit #8): longer than any name, archetype and position typed together. */
export const QUERY_MAX = 80;
/** How much of the query the count line repeats before "…", so a long one can't widen the page (audit #8). */
const ECHO_MAX = 40;

export interface SearchBuild extends BuildPreviewView {
  /** Name and archetype, folded, for matching. */
  text: string;
  /** Positions, folded ("st"): matched as whole words. */
  positionWords: string[];
  /** The faces paired with this build (D-79). */
  faceIds: string[];
}

export interface SearchIndex {
  faces: FaceCardView[];
  builds: SearchBuild[];
  /**
   * What an empty search offers to try (audit #9): the first three footballers as the Faces library orders them and the
   * first three forward archetypes (combined audit, 4 Dec: the alphabet's first three faces put Ana de Armas second).
   */
  suggestions: string[];
}

export function searchIndex(content: Content, pictureExists: (file: string) => boolean): SearchIndex {
  return {
    faces: faceCards(content.faces, pictureExists),
    builds: content.builds.map((build) => ({
      ...buildPreviewView(build, { sample: Boolean(build.sample) }),
      text: fold(`${build.title} ${build.archetype.name}`),
      positionWords: build.positions.map(fold),
      faceIds: content.faces.filter((f) => f.pairedBuild?.id === build.id).map((f) => f.id),
    })),
    suggestions: [
      ...faceCards(content.faces, pictureExists)
        .filter((f) => f.kind === "footballer")
        .slice(0, 3)
        .map((f) => f.title),
      ...content.archetypeFile.archetypes
        .filter((a) => a.positionGroup === "attacker")
        .slice(0, 3)
        .map((a) => a.name),
    ],
  };
}

/** A build found through a face it is paired with names that face (`via`), so the match explains itself. */
export type SearchBuildResult = SearchBuild & { via: string | null };

export function searchResults(index: SearchIndex, query: string): { faces: FaceCardView[]; builds: SearchBuildResult[] } {
  const typed = searchWords(query);
  if (typed.length === 0) return { faces: [], builds: [] };
  const faces = index.faces.filter((f) => matchesSearch(f, query));
  const found = new Set(faces.map((f) => f.id));
  // Positions are whole words ("ST" must not find "Finisher"); names and archetypes match anywhere in a word.
  const matches = (b: SearchBuild) => typed.every((w) => wordIn(w, b.text) || b.positionWords.includes(w));
  const builds = index.builds
    .filter((b) => matches(b) || b.faceIds.some((id) => found.has(id)))
    .map((b) => ({ ...b, via: matches(b) ? null : (faces.find((f) => b.faceIds.includes(f.id))?.title ?? null) }));
  return { faces, builds };
}

/** "2 results for “Ronaldo”" (Figma 376:2303); a query over 40 letters is cut there with "…". */
export function resultsLine(results: { faces: unknown[]; builds: unknown[] }, query: string): string {
  const n = results.faces.length + results.builds.length;
  const typed = query.trim();
  // By code point, so an emoji at the cut isn't split into half a character.
  const chars = Array.from(typed);
  const echo = chars.length > ECHO_MAX ? `${chars.slice(0, ECHO_MAX).join("").trimEnd()}…` : typed;
  return `${n} ${n === 1 ? "result" : "results"} for “${echo}”`;
}
