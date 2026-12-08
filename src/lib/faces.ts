// The Faces library's rules (`/faces`, Figma 333:1139 / 345:1310 / 345:1391; D-68, D-69, D-70, D-97 (5)): one card per
// face with its kind and plain title, chips by kind with counts, and a search by name. The chips count what the
// search leaves, so a name we don't have puts every chip at 0 (Figma 372:1853).
import type { LoadedFace } from "./content/load.ts";
import { faceRecipe } from "./face-page.ts";
import type { SubjectKind } from "./content/types.ts";

/** Footballers, Athletes, Musicians (D-68); Managers and Film & TV (D-141). */
export type FaceKind = SubjectKind;
export type FaceFilter = "all" | FaceKind;

export const KIND_LABEL = { footballer: "Footballer", athlete: "Athlete", musician: "Musician", manager: "Manager", screen: "Film & TV" } as const satisfies Record<FaceKind, string>;

export const FACE_FILTERS: readonly { value: FaceFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "footballer", label: "Footballers" },
  { value: "athlete", label: "Athletes" },
  { value: "musician", label: "Musicians" },
  { value: "manager", label: "Managers" },
  { value: "screen", label: "Film & TV" },
];

// Request a face is Submit's second tab (D-121 (5)); the Faces library's "Request a face" button opens it (the
// "Missing a face?" tile went in D-130, the "Who should we make next?" panel in D-142). /faces/request redirects there (public/_redirects). The page waits on Supabase
// (D-84, D-96): preview only for now.
export const REQUEST_FACE_HREF = "/faces/request";

export interface FaceCardView {
  id: string;
  /** The face page, /faces/<slug>. */
  href: string;
  /** The plain title as the file writes it (D-69). */
  title: string;
  /** The subject's name, searched with the title but not shown. */
  name: string;
  kind: FaceKind;
  kindLabel: string;
  draft: boolean;
  /** One of Figma's sample faces (D-107): the demo note marks it, so its card carries no Draft tag. */
  sample: boolean;
  /** Chime's own in-game capture (D-10), a sample's stand-in (D-108), or null for the empty slot. */
  picture: { src: string; alt: string } | null;
  /** How many screens the recipe walks (the face page's "Step 1 of N"). */
  steps: number;
  /** The face turns 360° on its page (D-131). */
  turns: boolean;
  /** The archetype of the build it is paired with (D-79), for the card's line; null with no paired build (D-143). */
  archetype: { id: string; name: string } | null;
}

/**
 * One face, worded for its card. The picture is the face's first screenshot, and only when `pictureExists` finds its
 * file (under public/): a missing file shows the empty slot rather than a broken image.
 */
export function faceCardView(face: LoadedFace, pictureExists: (file: string) => boolean): FaceCardView {
  const shot = face.screenshots[0];
  return {
    id: face.id,
    href: `/faces/${face.slug}`,
    title: face.title,
    name: face.subject.name,
    kind: face.subject.kind,
    kindLabel: KIND_LABEL[face.subject.kind],
    draft: face.status === "draft",
    sample: face.sample !== undefined,
    picture: shot && pictureExists(shot.file) ? { src: `/${shot.file}`, alt: shot.alt } : null,
    steps: faceRecipe(face).total,
    // As the face page decides (face-view.ts): samples draw the badge.
    turns: face.sample !== undefined || faceTurn(face, pictureExists) !== null,
    archetype: face.pairedBuild ? { id: face.pairedBuild.archetype.id, name: face.pairedBuild.archetype.name } : null,
  };
}

/**
 * The face cards by their `place` (D-143), then the others in content order: Home's faces row and search's results.
 * The Faces library lists them A to Z instead (`aToZ`, D-159).
 */
export function faceCards(faces: LoadedFace[], pictureExists: (file: string) => boolean): FaceCardView[] {
  const place = (f: LoadedFace) => f.place ?? f.sample?.place ?? Infinity;
  // Array sort is stable, so faces of equal place (all the non-samples) keep the content's order.
  const byPlace = (a: LoadedFace, b: LoadedFace) => (place(a) === place(b) ? 0 : place(a) < place(b) ? -1 : 1);
  return [...faces].sort(byPlace).map((f) => faceCardView(f, pictureExists));
}

/** Lower case, accents dropped ("Mbappé" finds "mbappe"). */
export const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** A title that starts with a number or "#" ("2008 Ronaldo"). */
const leadsWithNumber = (title: string) => /^[\d#]/.test(title.trim());
// Numbers read as numbers ("2008" before "2012"); case and accents don't count ("Özil" files under O).
const byTitle = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

/**
 * The Faces library's order (Chime, 8 Dec, D-159): A to Z by the title the card shows, with titles that start with a
 * number or "#" first, so "2008 Ronaldo" leads. Equal titles keep the order they came in (the sort is stable).
 */
export function aToZ(cards: FaceCardView[]): FaceCardView[] {
  const group = (c: FaceCardView) => (leadsWithNumber(c.title) ? 0 : 1);
  return [...cards].sort((a, b) => group(a) - group(b) || byTitle.compare(fold(a.title.trim()), fold(b.title.trim())));
}

/** The words typed, folded; blank words dropped. */
export const searchWords = (query: string) => fold(query).split(/\s+/).filter(Boolean);

/** True when `a` and `b` differ by at most one slip: a letter wrong, extra or missing, or two side by side swapped. */
function oneSlip(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (a.length > b.length) return a.slice(i + 1) === b.slice(i);
  if (a.length < b.length) return a.slice(i) === b.slice(i + 1);
  return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

/**
 * The face's turntable when it can turn: it draws over the front picture, so it needs that picture and its own first
 * frame. Shared by the library's "360°" chip and the face page.
 */
export function faceTurn(face: LoadedFace, pictureExists: (file: string) => boolean): LoadedFace["turn"] | null {
  const shot = face.screenshots[0];
  return face.turn && shot && pictureExists(shot.file) && pictureExists(`${face.turn.folder}/01.webp`) ? face.turn : null;
}

/**
 * True when a folded word typed is in the folded `text`, anywhere in a word ("ronal" finds Ronaldo), or, from five
 * letters, one slip from one of its words ("ronaldoo", "ronalod"; audit #9). Short words must match exactly: one slip
 * in "st" or "cm" would find half the positions.
 */
export function wordIn(word: string, text: string): boolean {
  if (text.includes(word)) return true;
  return word.length >= 5 && text.split(/[^\p{L}\p{N}]+/u).some((w) => oneSlip(word, w));
}

/** True when every word typed is in the face's title or name. An empty search matches everything. */
export function matchesSearch(card: FaceCardView, query: string): boolean {
  const haystack = fold(`${card.title} ${card.name}`);
  return searchWords(query).every((word) => wordIn(word, haystack));
}

/** Each chip's count: the faces of that kind the search leaves. */
export function filterCounts(cards: FaceCardView[], query: string): Record<FaceFilter, number> {
  const counts: Record<FaceFilter, number> = { all: 0, footballer: 0, athlete: 0, musician: 0, manager: 0, screen: 0 };
  for (const card of cards) {
    if (!matchesSearch(card, query)) continue;
    counts.all += 1;
    counts[card.kind] += 1;
  }
  return counts;
}

/** The cards to show: the chosen kind (or all) that match the search, in the order they came in. */
export function visibleFaces(cards: FaceCardView[], filter: FaceFilter, query: string): FaceCardView[] {
  return cards.filter((c) => (filter === "all" || c.kind === filter) && matchesSearch(c, query));
}
