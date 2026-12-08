import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadContent, type LoadedFace } from "@/lib/content/load";
import {
  aToZ,
  FACE_FILTERS,
  faceCards,
  faceCardView,
  type FaceCardView,
  filterCounts,
  matchesSearch,
  REQUEST_FACE_HREF,
  visibleFaces,
} from "@/lib/faces";

// The Faces library's rules (`/faces`, Figma 333:1139 / 345:1310 / 345:1391; D-68, D-69, D-70, D-97 (5)), read from
// the real content with drafts on, as the preview builds it. Every face is published since D-143, read from a
// creator's tutorial and credited, with its picture under public/faces/.
const content = loadContent(join(process.cwd(), "content"), { includeDrafts: true });
const draft = content.faces.find((f) => f.id === "cristiano-ronaldo-2008") as LoadedFace;
const none = () => false;
const inPublic = (file: string) => existsSync(join(process.cwd(), "public", file));
/** A copy of a face that isn't one of Figma's samples. */
const withoutSample = (face: LoadedFace): LoadedFace => {
  const copy = { ...face };
  delete copy.sample;
  return copy;
};

/** Test cards, one per kind plus a second footballer (layout data, not content). */
const card = (over: Partial<FaceCardView>): FaceCardView => ({
  id: "x",
  href: "/faces/x",
  title: "X",
  name: "X",
  kind: "footballer",
  kindLabel: "Footballer",
  draft: false,
  sample: false,
  picture: null,
  steps: 18,
  turns: false,
  archetype: { id: "spark", name: "Spark" },
  ...over,
});
const cards = [
  card({ id: "ronaldo", title: "2008 Ronaldo", name: "Cristiano Ronaldo" }),
  card({ id: "yamal", title: "Lamine Yamal", name: "Lamine Yamal" }),
  card({ id: "lebron", title: "LeBron James", name: "LeBron James", kind: "athlete", kindLabel: "Athlete" }),
  card({ id: "mj", title: "Michael Jackson", name: "Michael Jackson", kind: "musician", kindLabel: "Musician" }),
  card({ id: "mbappe", title: "Kylian Mbappé", name: "Kylian Mbappé" }),
];
const ids = (list: FaceCardView[]) => list.map((c) => c.id);

describe("faces library data", () => {
  it("has the filters in the design's order: All, Footballers, Athletes, Musicians, then Managers and Film & TV (D-68, D-141)", () => {
    expect(FACE_FILTERS.map((f) => f.label)).toEqual(["All", "Footballers", "Athletes", "Musicians", "Managers", "Film & TV"]);
    expect(FACE_FILTERS.map((f) => f.value)).toEqual(["all", "footballer", "athlete", "musician", "manager", "screen"]);
  });

  it("words a face for its card: plain title as written, the kind, its page, draft and sample marked (D-69, D-107, D-143)", () => {
    expect(faceCardView(draft, inPublic)).toEqual({
      id: "cristiano-ronaldo-2008",
      href: "/faces/cristiano-ronaldo-2008",
      title: "2008 Ronaldo",
      name: "Cristiano Ronaldo",
      kind: "footballer",
      kindLabel: "Footballer",
      draft: false,
      sample: false,
      picture: { src: "/faces/cristiano-ronaldo-2008-1.webp", alt: "Chime's Pro in FC 27, front view" },
      // The richer cards' facts (D-135): the recipe's screens, the 360° turn, and the paired build's archetype.
      steps: 60,
      turns: true,
      archetype: { id: "spark", name: "Spark" },
    });
    expect(faceCardView({ ...draft, sample: { place: 1 } }, inPublic).sample).toBe(true);
    expect(faceCardView({ ...draft, status: "draft" }, inPublic).draft).toBe(true);
  });

  it("orders the first seven faces by their place, as Home and search list them: titles, kinds, each with its picture (D-107, D-143)", () => {
    // The first seven are Figma's and the first creator turns; the D-141 faces follow them (places 8 on). The library
    // lists the same cards A to Z instead (D-159, below).
    const list = faceCards(content.faces, inPublic).slice(0, 7);
    expect(list.map((c) => [c.title, c.kindLabel])).toEqual([
      ["2008 Ronaldo", "Footballer"],
      ["Cristiano Ronaldo", "Footballer"],
      ["Neymar Jr (Mohawk)", "Footballer"],
      ["Lamine Yamal", "Footballer"],
      ["LeBron James", "Athlete"],
      ["Michael Jackson", "Musician"],
      ["Zinedine Zidane", "Footballer"],
    ]);
    // Every one is published with its picture under /faces/ (D-143): Chime's own captures for 2008 Ronaldo and
    // Michael Jackson (D-131), CodeName Max's front frame for the rest.
    expect(list.every((c) => !c.sample && !c.draft && c.picture !== null)).toBe(true);
    for (const c of list) expect(c.picture?.src).toBe(`/faces/${c.id}-1.webp`);
    expect(filterCounts(list, "")).toEqual({ all: 7, footballer: 5, athlete: 1, musician: 1, manager: 0, screen: 0 });
  });

  it("puts faces with a place first by it, then other faces in the content's order", () => {
    const at = (id: string, place?: number): LoadedFace => ({ ...withoutSample(draft), place: undefined, id, slug: id, ...(place ? { sample: { place } } : {}) });
    const list = faceCards([at("a"), at("b", 2), at("c"), at("d", 1)], none);
    expect(ids(list)).toEqual(["d", "b", "a", "c"]);
  });

  it("lists the library A to Z by the shown title, titles that start with a number first: 2008 Ronaldo leads (D-159)", () => {
    const titles = aToZ(faceCards(content.faces, inPublic)).map((c) => c.title);
    expect(titles).toHaveLength(content.faces.length);
    expect(titles.slice(0, 12)).toEqual([
      "2008 Ronaldo",
      "2012 Lionel Messi",
      "2012 Neymar Jr",
      "2014 Neymar Jr",
      "2015 Lionel Messi",
      "2015 Neymar Jr",
      "2017 Neymar Jr",
      "2018 Neymar Jr",
      "2020 Neymar Jr",
      "2026 Ronaldinho",
      "Adriano",
      "Ana de Armas",
    ]);
    expect(titles.at(-1)).toBe("Zinedine Zidane");
    // Accents don't move a face: Mesut Özil files under M, between Max Dowman and Michael Jackson.
    expect(titles.indexOf("Mesut Özil")).toBe(titles.indexOf("Max Dowman") + 1);
    expect(titles.indexOf("Michael Jackson")).toBe(titles.indexOf("Mesut Özil") + 1);
  });

  it("puts titles that start with a number or # first, numbers as numbers, then A to Z without case or accents (D-159)", () => {
    const list = aToZ([
      card({ id: "zidane", title: "Zinedine Zidane" }),
      card({ id: "ozil", title: "Mesut Özil" }),
      card({ id: "y2012", title: "2012 Neymar Jr" }),
      card({ id: "adriano", title: "adriano" }),
      card({ id: "hash", title: "#10 Legend" }),
      card({ id: "y998", title: "998 Test" }),
      card({ id: "ozil-plain", title: "Mesut Ozil" }),
      card({ id: "y2008", title: "2008 Ronaldo" }),
    ]);
    // "#" before digits, 998 before 2008 (a number, not text); "Mesut Özil" and "Mesut Ozil" tie and keep their order.
    expect(ids(list)).toEqual(["hash", "y998", "y2008", "y2012", "adriano", "ozil", "ozil-plain", "zidane"]);
  });

  it("shows the first screenshot only when its file is in the repo; otherwise the empty slot (D-10)", () => {
    const withShot: LoadedFace = {
      ...draft,
      screenshots: [
        { file: "faces/cristiano-ronaldo-2008-1.webp", alt: "Chime's Pro in FC 27, front view", by: "Chime" },
        { file: "faces/cristiano-ronaldo-2008-2.webp", alt: "Side view", by: "Chime" },
      ],
    };
    const seen: string[] = [];
    const exists = (file: string) => (seen.push(file), true);
    expect(faceCardView(withShot, exists).picture).toEqual({
      src: "/faces/cristiano-ronaldo-2008-1.webp",
      alt: "Chime's Pro in FC 27, front view",
    });
    // The card also asks whether the turn's frames are there (the 360° fact, D-135).
    expect(seen).toContain("faces/cristiano-ronaldo-2008-1.webp");
    expect(seen).not.toContain("faces/cristiano-ronaldo-2008-2.webp");
    expect(faceCardView(withShot, none).picture).toBeNull();
    expect(faceCardView({ ...draft, screenshots: [] }, () => true).picture).toBeNull();
  });

  it("searches by title or name, ignoring case, accents and extra spaces", () => {
    const ronaldo = cards[0] as FaceCardView;
    const mbappe = cards[4] as FaceCardView;
    expect(matchesSearch(ronaldo, "")).toBe(true);
    expect(matchesSearch(ronaldo, "   ")).toBe(true);
    expect(matchesSearch(ronaldo, "ronaldo")).toBe(true);
    expect(matchesSearch(ronaldo, "CRISTIANO")).toBe(true);
    expect(matchesSearch(ronaldo, "2008")).toBe(true);
    expect(matchesSearch(ronaldo, "  2008   ronaldo ")).toBe(true);
    expect(matchesSearch(ronaldo, "ronaldo 2006")).toBe(false);
    expect(matchesSearch(ronaldo, "Zidane")).toBe(false);
    expect(matchesSearch(mbappe, "mbappe")).toBe(true);
    expect(matchesSearch(mbappe, "MBAPPÉ")).toBe(true);
  });

  it("counts each chip over the faces the search leaves (every chip at 0 for a name we lack)", () => {
    expect(filterCounts(cards, "")).toEqual({ all: 5, footballer: 3, athlete: 1, musician: 1, manager: 0, screen: 0 });
    expect(filterCounts(cards, "james")).toEqual({ all: 1, footballer: 0, athlete: 1, musician: 0, manager: 0, screen: 0 });
    expect(filterCounts(cards, "Zidane")).toEqual({ all: 0, footballer: 0, athlete: 0, musician: 0, manager: 0, screen: 0 });
    expect(filterCounts([], "")).toEqual({ all: 0, footballer: 0, athlete: 0, musician: 0, manager: 0, screen: 0 });
  });

  it("shows the faces of the chosen kind that match the search, in the content's order", () => {
    expect(ids(visibleFaces(cards, "all", ""))).toEqual(["ronaldo", "yamal", "lebron", "mj", "mbappe"]);
    expect(ids(visibleFaces(cards, "footballer", ""))).toEqual(["ronaldo", "yamal", "mbappe"]);
    expect(ids(visibleFaces(cards, "athlete", ""))).toEqual(["lebron"]);
    expect(ids(visibleFaces(cards, "musician", "jackson"))).toEqual(["mj"]);
    expect(ids(visibleFaces(cards, "musician", "ronaldo"))).toEqual([]);
    expect(ids(visibleFaces(cards, "all", "Zidane"))).toEqual([]);
  });

  it("sends Request a face to Submit's Request tab (D-121 (5))", () => {
    expect(REQUEST_FACE_HREF).toBe("/faces/request");
  });
});
