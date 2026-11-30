import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ATTRIBUTE_GROUPS } from "@/lib/content/attributes";
import { DEMO_PLAYSTYLES, demoBuild } from "@/lib/content/demo";
import { loadContent } from "@/lib/content/load";

// Drafts on the preview show demo values, never the word PLACEHOLDER (D-126). The files keep "PLACEHOLDER", so the
// validator still knows what is unrecorded, and the live site (no drafts) is untouched.
const root = join(process.cwd(), "content");
const preview = loadContent(root, { includeDrafts: true });
const raw = loadContent(root, { includeDrafts: true, demoValues: false });
// The files' notes for agents (_example, history) mention the word but are never shown; values are what count.
const values = (v: unknown) => JSON.stringify(v, (k, x) => (k === "_example" || k === "history" ? undefined : x));
const groupOf = new Map(ATTRIBUTE_GROUPS.flatMap((g) => g.attributes.map((a) => [a as string, g.code])));

describe("demo values for drafts (D-126)", () => {
  it("leaves no PLACEHOLDER in any build or face a preview shows", () => {
    expect(values(preview.builds)).not.toContain("PLACEHOLDER");
    // Except an unknown preset number, which stays unknown (the face page says "Not recorded yet").
    const unknownPreset = (f: (typeof preview.faces)[number]) => ({ ...f, preset: { number: 0 } });
    expect(values(preview.faces.map(unknownPreset))).not.toContain("PLACEHOLDER");
    expect(preview.faces.find((f) => f.id === "cristiano-ronaldo-2008")?.preset.number).toBe("PLACEHOLDER");
    // The raw load still carries them: the demo is a view of the draft, not a change to it.
    expect(values(raw.builds)).toContain("PLACEHOLDER");
  });

  it("puts each attribute within 4 of its group's key stat on the card, never above 99", () => {
    const quick = preview.builds.find((b) => b.id === "quick-finisher")!;
    for (const { name, value } of quick.attributes) {
      const stat = (quick.sample!.keyStats as Record<string, number>)[groupOf.get(name)!] ?? 0;
      expect(Math.abs((value as number) - stat)).toBeLessThanOrEqual(4);
      expect(value).toBeLessThanOrEqual(99);
    }
  });

  it("is the same on every build, and keeps every recorded value as it is", () => {
    expect(loadContent(root, { includeDrafts: true }).builds).toEqual(preview.builds);
    for (const b of raw.builds) {
      const shown = preview.builds.find((x) => x.id === b.id)!;
      b.attributes.forEach((a, i) => {
        if ((a.value as unknown) !== "PLACEHOLDER") expect(shown.attributes[i]?.value).toBe(a.value);
      });
      if ((b.title as unknown) !== "PLACEHOLDER") expect(shown.title).toBe(b.title);
    }
  });

  it("gives a sample build with no PlayStyles a set of real PlayStyle names for its role, not repeating its PlayStyle+", () => {
    const quick = preview.builds.find((b) => b.id === "quick-finisher")!;
    const names = new Set(preview.playStyles.map((p) => p.name));
    expect(quick.playStyles.regular.length).toBeGreaterThanOrEqual(4);
    for (const name of quick.playStyles.regular) {
      expect(names.has(name as string)).toBe(true);
      expect([...quick.playStyles.signature, ...quick.playStyles.plus]).not.toContain(name);
    }
    for (const list of Object.values(DEMO_PLAYSTYLES)) for (const name of list) expect(names.has(name)).toBe(true);
  });

  // Every real build has a title now (D-136 (3)), so the rule is checked on a copy of one with its title taken away.
  it("titles an untitled build from its credit and archetype", () => {
    const file = JSON.parse(readFileSync(join(root, "builds", "maestro-leski.json"), "utf8"));
    const archetype = raw.archetypeFile.archetypes.find((a) => a.id === "maestro")!;
    expect(demoBuild({ ...file, title: "PLACEHOLDER" }, archetype, new Set()).title).toBe("Leski's Maestro");
  });

  it("fills every outfield attribute a draft leaves out, so its card and page show all six groups", () => {
    const spark = preview.builds.find((b) => b.id === "spark-2008-winger")!;
    const names = new Set(spark.attributes.map((a) => a.name));
    for (const g of ATTRIBUTE_GROUPS.slice(0, 6)) for (const a of g.attributes) expect(names.has(a)).toBe(true);
    // Recorded attributes are kept, never doubled.
    expect(spark.attributes.length).toBe(names.size);
  });

  it("gives a draft with no sample figures demo key stats, each its group's average; a sample keeps its own", () => {
    for (const id of ["spark-2008-winger", "maestro-leski", "finisher-leski"]) {
      const b = preview.builds.find((x) => x.id === id)!;
      expect(b.sample).toBeUndefined();
      for (const g of ATTRIBUTE_GROUPS.slice(0, 6)) {
        const values = b.attributes.filter((a) => (g.attributes as readonly string[]).includes(a.name)).map((a) => a.value as number);
        expect(b.demoKeyStats?.[g.code as "PAC"]).toBe(Math.round(values.reduce((x, y) => x + y, 0) / values.length));
      }
    }
    expect(preview.builds.find((b) => b.id === "quick-finisher")?.demoKeyStats).toBeUndefined();
    expect(raw.builds.every((b) => b.demoKeyStats === undefined)).toBe(true);
  });

  it("never touches the live site's content (no drafts)", () => {
    const live = loadContent(root);
    expect(live.builds.every((b) => b.status === "published")).toBe(true);
  });
});
