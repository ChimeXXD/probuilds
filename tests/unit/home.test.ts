import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadContent } from "@/lib/content/load";
import { homeView, SAMPLE_BUILDS_NOTE } from "@/lib/home";
import { sampleOnly } from "./sample-builds";

// Home's rules (Figma 364:2118 / 367:1629 / 367:1836; D-75 to D-78), read from the real content with drafts on, as
// the preview builds it: Figma's sample faces, its sample build and the changelog's draft entries (D-107).
const full = loadContent(join(process.cwd(), "content"), { includeDrafts: true });
const preview = sampleOnly(full);
const live = loadContent(join(process.cwd(), "content"));
const always = () => true;

describe("homeView", () => {
  const view = homeView(preview, always);

  // Since the changelog went live (Chime, 2 Dec), the live content fills every section too; the landing still replaces
  // Home at "/" after the build (scripts/preview-home.mjs).
  it("fills every section on the live site too, now the changelog is published", () => {
    expect(homeView(live, always)?.changes.every((c) => !c.draft)).toBe(true);
  });

  it("shows four faces in the library's order, leaving out the face of the week (D-77)", () => {
    expect(view?.faces.map((f) => f.title)).toEqual(["2008 Ronaldo", "Cristiano Ronaldo", "Lamine Yamal", "LeBron James"]);
  });

  it("features Figma's face of the week with its kind and step count", () => {
    expect(view?.week).toMatchObject({
      href: "/faces/neymar-jr-mohawk",
      title: "Neymar Jr (Mohawk)",
      line: "Footballer · 103 steps",
      picture: { src: "/faces/neymar-jr-mohawk-1.webp" },
    });
  });

  // Audit #13 (29 Nov, D-134): the unrecorded Maestro and Boss cards made the row read unfinished. A line shows its Meta
  // pick or Recommended build, else nothing; Maestro's only build is Leski's untitled draft (D-124), Boss has none.
  it("shows each line's Meta pick or Recommended build, and leaves out a line with neither (D-75 (4), D-124)", () => {
    expect(view?.builds.map((b) => [b.title, b.tag, b.line, b.href])).toEqual([
      ["Meta Finisher", "Meta pick", "Level 55 · 185 cm · 80 kg", "/builds/finisher/meta-finisher"],
      // Leski's builds are Recommended since D-135, so Maestro's line has one.
      ["Box-to-Box CM Maestro build", "Recommended", "Level 55 · 183 cm · 65 kg", "/builds/maestro/maestro-leski"],
    ]);
    expect(view?.builds[0]?.keyStats.map((s) => s.value)).toEqual(["88", "80", "58", "84", "38", "66"]);
    expect(view?.sampleNote).toBe(SAMPLE_BUILDS_NOTE);
    expect(SAMPLE_BUILDS_NOTE).toBe("Sample build · values and prices not checked in game");
    // Over all the content: each line shows its Meta pick, else its Recommended build, in the team's order.
    const lines = ["finisher", "maestro", "boss"].flatMap((id) => {
      const own = full.builds.filter((b) => b.archetype.id === id);
      const pick = own.find((b) => b.badge === "meta") ?? own.find((b) => b.badge === "recommended");
      return pick ? [String(pick.title)] : [];
    });
    expect(homeView(full, always)?.builds.map((b) => b.title)).toEqual(lines);
  });

  it("lists the three latest changes, newest first, as date · kind and title, none a draft since 2 Dec (D-113)", () => {
    expect(view?.changes).toEqual([
      { id: "2026-11-10-title-update-1-2-0", line: "10 Nov 2026 · Title update", title: "Title Update 1.2.0", draft: false },
      { id: "2026-10-22-archetype-update", line: "22 Oct 2026 · Archetype update", title: "Archetype costs re-priced, attribute points reset", draft: false },
      { id: "2026-09-25-launch", line: "25 Sep 2026 · Season", title: "FC 27 launches, and Clubs moves into The Grounds", draft: false },
    ]);
  });
});
