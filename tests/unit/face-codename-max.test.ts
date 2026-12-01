import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadContent, type LoadedFace } from "@/lib/content/load";
import { faceRecipe } from "@/lib/face-page";

// The five creator faces' recipes, read frame by frame from the same CodeName Max videos as their turns (1 Dec 2026).
const content = loadContent(join(process.cwd(), "content"), { includeDrafts: true });
const face = (id: string) => content.faces.find((f) => f.id === id) as LoadedFace;

describe("CodeName Max recipes (1 Dec)", () => {
  it("gives each face a preset picture, its part values and its Sculpt screens, with no sample recipe left", () => {
    for (const [id, preset, hairStyle] of <[string, string, number][]>[
      ["lebron-james", "faces/lebron-james-preset-console.webp", 227],
      ["neymar-jr-mohawk", "faces/neymar-jr-mohawk-preset-console.webp", 272],
      ["zinedine-zidane", "faces/zinedine-zidane-preset-console.webp", 43],
      ["michael-olise", "faces/michael-olise-preset-console.webp", 226],
      ["lamine-yamal", "faces/lamine-yamal-preset-console.webp", 1061],
    ]) {
      const f = face(id);
      expect(f.sample?.recipe).toBeUndefined();
      expect(f.preset.picture?.file).toBe(preset);
      const hair = f.parts.find((p) => p.tab === "hair")?.steps.find((s) => s.control === "hair-style");
      expect(hair?.value).toEqual({ kind: "item", number: hairStyle });
      expect(f.sculpt?.steps.length).toBeGreaterThan(90);
      expect(faceRecipe(f).sections.map((s) => s.name)).toEqual(["Preset", "Skin", "Hair", "Sculpt"]);
    }
  });

  it("has LeBron's first and last Sculpt screens as the video sets them", () => {
    const sculpt = faceRecipe(face("lebron-james")).screens.filter((s) => s.section === "Sculpt");
    expect(sculpt[0]?.title).toBe("Head · Skull");
    expect(sculpt[0]?.values.map((v) => v.value)).toEqual(["15", "55", "55", "70", "50"]);
    expect(sculpt.at(-1)?.title).toBe("Jaw · Jaw");
  });

  it("tells Neymar's makers the mohawk is store headwear", () => {
    const hair = face("neymar-jr-mohawk").parts.find((p) => p.tab === "hair")?.steps.find((s) => s.control === "hair-style");
    expect(hair?.tip).toContain("Samba Mohawk");
  });
});
