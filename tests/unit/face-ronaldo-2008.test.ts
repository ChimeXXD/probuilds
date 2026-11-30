import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadContent, type LoadedFace } from "@/lib/content/load";
import { faceRecipe } from "@/lib/face-page";

// 2008 Ronaldo's recipe, read frame by frame from Xaiiros's FC 27 video (SHmX5Z8BxFs) on 30 Nov 2026.
const content = loadContent(join(process.cwd(), "content"), { includeDrafts: true });
const ronaldo = content.faces.find((f) => f.id === "cristiano-ronaldo-2008") as LoadedFace;
const recipe = faceRecipe(ronaldo);

describe("2008 Ronaldo (Xaiiros's video)", () => {
  it("walks the preset, Skin, Face, Hair and 56 Sculpt screens, with no sample recipe left", () => {
    expect(ronaldo.sample?.recipe).toBeUndefined();
    expect(recipe.total).toBe(60);
    expect(recipe.sections.map((s) => s.name)).toEqual(["Preset", "Skin", "Face", "Hair", "Sculpt"]);
  });

  it("has the video's part values and its first and last sculpt screens", () => {
    const skin = recipe.screens.find((s) => s.section === "Skin");
    expect(skin?.values.map((v) => v.value)).toEqual(expect.arrayContaining(["5", "21", "2", "1", "4"]));
    const hair = recipe.screens.find((s) => s.section === "Hair");
    expect(hair?.values.map((v) => v.value)).toEqual(["Warm Black", "129", "Warm Black", "145"]);
    const sculpt = recipe.screens.filter((s) => s.section === "Sculpt");
    expect(sculpt[0]?.title).toBe("Head · Skull");
    expect(sculpt[0]?.values.map((v) => v.value)).toEqual(["33", "70", "0", "100", "30"]);
    expect(sculpt.at(-1)?.title).toBe("Jaw · Jaw");
  });
});

describe("2008 Ronaldo's preset and skin tone (D-140)", () => {
  it("shows the preset face instead of a number", () => {
    const preset = recipe.screens[0];
    expect(preset?.picture).toEqual({ src: "/faces/cristiano-ronaldo-2008-preset-console.webp", alt: expect.any(String) });
    expect(preset?.values[0]?.value).toBe("This face");
  });

  it("draws Skin Tone on the game's light-to-dark track", () => {
    const skin = recipe.screens.find((s) => s.section === "Skin");
    expect(skin?.values[0]).toMatchObject({ label: "Skin Tone", position: 44, track: "skin" });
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
