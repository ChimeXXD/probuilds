import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadContent } from "@/lib/content/load";
import { QUERY_MAX, resultsLine, searchIndex, searchResults } from "@/lib/search";
import { sampleOnly } from "./sample-builds";

// Search results (Figma 376:2282 / 376:2393 / 376:2491; D-80 (3)): faces and builds that match what was typed. A build
// also matches through a matching face it is paired with, so "Ronaldo" finds the winger build 2008 Ronaldo leads to
// (376:2319; spark-leski-winger since D-143).
const all = loadContent(join(process.cwd(), "content"), { includeDrafts: true, demoValues: false });
const index = searchIndex(sampleOnly(all), () => true);
const fullIndex = searchIndex(all, () => true);

describe("search", () => {
  it("finds both Ronaldo faces and their matching builds for “Ronaldo”", () => {
    const r = searchResults(fullIndex, "Ronaldo");
    expect(r.faces.map((f) => f.title)).toEqual(["2008 Ronaldo", "Cristiano Ronaldo"]);
    // Their paired builds: Leski's winger for 2008, AstuteExxy's Finisher (also named for Ronaldo) for today's.
    expect(r.builds.map((b) => b.href)).toEqual(
      expect.arrayContaining(["/builds/spark/spark-leski-winger", "/builds/finisher/finisher-astuteexxy-ronaldo"]),
    );
    expect(resultsLine(r, "Ronaldo")).toBe(`${2 + r.builds.length} results for “Ronaldo”`);
  });

  it("finds builds by their name, archetype or positions", () => {
    // Leski's Finisher is titled from its video since D-136 (3).
    expect(searchResults(index, "finisher").builds.map((b) => b.title)).toEqual(["Goated Striker Finisher build", "Meta Finisher", "Quick Finisher", "Tall Finisher"]);
    expect(searchResults(index, "meta").builds.map((b) => b.title)).toEqual(["Meta Finisher"]);
    // "CF" is a whole position: Tall Finisher plays ST only.
    expect(searchResults(index, "CF").builds.map((b) => b.title)).toEqual(["Meta Finisher", "Quick Finisher"]);
    expect(searchResults(index, "spark").builds.map((b) => b.href)).toEqual(["/builds/spark/spark-2008-winger"]);
    // Over all the content: an archetype's name finds every build of it.
    const sparks = all.builds.filter((b) => b.archetype.id === "spark").map((b) => `/builds/spark/${b.slug}`);
    expect(searchResults(fullIndex, "spark").builds.map((b) => b.href)).toEqual(expect.arrayContaining(sparks));
  });

  it("ignores case and accents, and needs every word", () => {
    expect(searchResults(index, "lamine YAMAL").faces.map((f) => f.title)).toEqual(["Lamine Yamal"]);
    expect(searchResults(index, "lamine ronaldo").faces).toEqual([]);
  });

  it("finds nothing for an empty search, and says 1 result in the singular", () => {
    expect(searchResults(index, "  ")).toEqual({ faces: [], builds: [] });
    expect(resultsLine({ faces: [], builds: [] }, "Zidane")).toBe("0 results for “Zidane”");
    expect(resultsLine({ faces: [index.faces[0]!], builds: [] }, "x")).toBe("1 result for “x”");
  });

  // Audit #8 (29 Nov): a 300-letter query pushed the page 1,148 px sideways at 320 px.
  it("shortens a long query in the count line, and caps what can be typed", () => {
    const long = "a".repeat(300);
    const line = resultsLine({ faces: [], builds: [] }, long);
    expect(line).toBe(`0 results for “${"a".repeat(40)}…”`);
    expect(QUERY_MAX).toBe(80);
  });

  // Audit #9: "ronaldoo" found nothing. One letter wrong, extra or missing, or two swapped, in a word of five or more
  // still matches; two slips don't.
  it("forgives one slip in a longer word, but not in a short one", () => {
    expect(searchResults(index, "ronaldoo").faces.map((f) => f.title)).toEqual(["2008 Ronaldo", "Cristiano Ronaldo"]);
    expect(searchResults(index, "ronalod").faces.map((f) => f.title)).toEqual(["2008 Ronaldo", "Cristiano Ronaldo"]);
    expect(searchResults(index, "rnoaldoo").faces).toEqual([]);
    expect(searchResults(index, "ronaldp").faces.map((f) => f.title)).toEqual(["2008 Ronaldo", "Cristiano Ronaldo"]);
    expect(searchResults(index, "finsher").builds.map((b) => b.title)).toContain("Meta Finisher");
    expect(searchResults(index, "zz").faces).toEqual([]);
    expect(searchResults(index, "CM").builds.map((b) => b.title)).not.toContain("Meta Finisher");
  });
});
