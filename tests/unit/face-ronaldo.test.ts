import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadContent, type LoadedFace } from "@/lib/content/load";
import { faceRecipe } from "@/lib/face-page";

// Today's Cristiano Ronaldo, read frame by frame from CodeName Max's FC 27 video (J3sRKg61m10) on 1 Dec 2026.
// He replaced the 2008 face (Chime, 1 Dec 2026); the old address redirects here (public/_redirects).
const content = loadContent(join(process.cwd(), "content"), { includeDrafts: true });
const ronaldo = content.faces.find((f) => f.id === "cristiano-ronaldo") as LoadedFace;
const recipe = faceRecipe(ronaldo);

describe("Cristiano Ronaldo (CodeName Max's video)", () => {
  it("replaces the 2008 face and pairs with the Finisher striker build", () => {
    expect(content.faces.some((f) => f.id === "cristiano-ronaldo-2008")).toBe(false);
    expect(ronaldo.title).toBe("Cristiano Ronaldo");
    expect(ronaldo.pairedBuild?.id).toBe("finisher-astuteexxy-ronaldo");
  });

  it("walks the preset, Skin, Hair and 103 Sculpt screens, with no sample recipe left", () => {
    expect(ronaldo.sample?.recipe).toBeUndefined();
    expect(recipe.sections.map((s) => s.name)).toEqual(["Preset", "Skin", "Hair", "Sculpt"]);
    expect(recipe.screens.filter((s) => s.section === "Sculpt")).toHaveLength(103);
  });

  it("has the video's part values and its first and last sculpt screens", () => {
    const skin = recipe.screens.find((s) => s.section === "Skin");
    expect(skin?.values.map((v) => v.value)).toEqual(expect.arrayContaining(["2", "None", "10"]));
    const hair = recipe.screens.find((s) => s.section === "Hair");
    expect(hair?.values.map((v) => v.value)).toEqual(["Black", "184", "Dark Brown", "212", "287"]);
    const sculpt = recipe.screens.filter((s) => s.section === "Sculpt");
    expect(sculpt[0]?.title).toBe("Head · Skull");
    expect(sculpt[0]?.values.map((v) => v.value)).toEqual(["10", "25", "100", "65", "50"]);
    expect(sculpt.at(-1)?.title).toBe("Jaw · Jaw");
  });
});

describe("Cristiano Ronaldo's preset and skin tone (D-140)", () => {
  it("starts from preset 8, shown as the preset face instead of a number", () => {
    const preset = recipe.screens[0];
    expect(preset?.picture).toEqual({ src: "/faces/cristiano-ronaldo-preset-console.webp", alt: expect.any(String) });
    expect(preset?.values[0]?.value).toBe("This face");
  });

  it("draws Skin Tone on the game's light-to-dark track", () => {
    const skin = recipe.screens.find((s) => s.section === "Skin");
    expect(skin?.values[0]).toMatchObject({ label: "Skin Tone", position: 37, track: "skin" });
  });
});

describe("Michael Jackson (CodeName Max's video)", () => {
  const mj = content.faces.find((f) => f.id === "michael-jackson") as LoadedFace;
  const r = faceRecipe(mj);
  it("walks the preset, Skin, Head, Face, Hair and 94 Sculpt screens, starting from the preset face", () => {
    expect(r.total).toBe(99);
    expect(r.sections.map((s) => s.name)).toEqual(["Preset", "Skin", "Head", "Face", "Hair", "Sculpt"]);
    expect(r.screens[0]?.picture?.src).toBe("/faces/michael-jackson-preset-console.webp");
  });
  it("has the video's values", () => {
    expect(r.screens.find((s) => s.section === "Head")?.values[0]?.value).toBe("93");
    expect(r.screens.find((s) => s.section === "Face")?.values.map((v) => v.value)).toEqual(["Dark Brown", "3"]);
    const sculpt = r.screens.filter((s) => s.section === "Sculpt");
    expect(sculpt[0]?.title).toBe("Head · Skull");
    expect(sculpt[0]?.values.map((v) => v.value)).toEqual(["95", "70", "20", "95", "45"]);
  });
});
