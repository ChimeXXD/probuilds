import figmaRecipe from "./fixtures/figma-sample-recipe.json";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadContent, type LoadedFace } from "@/lib/content/load";
import { facePageView } from "@/lib/face-view";
import { FACE_EDITOR_SEASON } from "@/lib/site";
import { buildPreviewView } from "@/lib/build-preview";

// What the face page shows around the steps (Figma 353:1410 / 427:8649 / 427:8767 and 372:1984): kind, plain title,
// version tag (rule 4), credit line (rule 5), the sample note, the limits callout, the tutorial facade and the matching
// build card (D-79).
// Figma's sample recipe (D-107): 2008 Ronaldo's file now holds Xaiiros's real values (30 Nov), so the tests of the
// sample-recipe path give the face back the recipe Figma drew, kept in fixtures/figma-sample-recipe.json.
const withFigmaRecipe = (f: LoadedFace): LoadedFace => ({ ...f, sample: { place: f.sample?.place ?? 1, recipe: figmaRecipe } }) as LoadedFace;
const content = loadContent(join(process.cwd(), "content"), { includeDrafts: true, demoValues: false });
const fixtures = loadContent(join(import.meta.dirname, "fixtures", "content", "good"), { includeDrafts: true });
const found = (id: string) => content.faces.find((f) => f.id === id) as LoadedFace;
const face = (id: string) => (id === "cristiano-ronaldo-2008" ? withFigmaRecipe(found(id)) : found(id));
const always = () => true;

describe("facePageView", () => {
  it("words Figma's 2008 Ronaldo as drawn", () => {
    const view = facePageView(face("cristiano-ronaldo-2008"), always);
    expect(view).toMatchObject({
      title: "2008 Ronaldo",
      kindLabel: "Footballer",
      madeBy: "Made by Chime in game",
      tutorial: { label: "Tutorial by Xaiiros", url: "https://www.youtube.com/watch?v=SHmX5Z8BxFs" },
      sampleNote: "Sample recipe: values are placeholders until Chime records this recipe.",
      versionTag: "FC 27 · Season 2",
      checked: false,
      // Season 3 began 3 Dec (D-152), but no update since launch has changed the face editor, so a Season 2 face
      // carries no warning (Sharon, 4 Dec; D-154)
      olderSeason: null,
      limits: ["The game can't do this exactly: the hairline sits a little higher than the real one."],
      embed: { videoId: "SHmX5Z8BxFs", title: "How to create CRISTIANO RONALDO in EA FC27", channel: "Xaiiros" },
      picture: { src: "/faces/cristiano-ronaldo-2008-1.webp" },
      rotate: true,
      storage: { id: "cristiano-ronaldo-2008", version: 2 },
    });
  });

  it("warns on a face only when it was made before the face editor last changed (D-154)", () => {
    const ronaldo = face("cristiano-ronaldo-2008");
    const older = { ...ronaldo, versionTag: { ...ronaldo.versionTag, season: FACE_EDITOR_SEASON - 1 } };
    expect(facePageView(older, always).olderSeason).toBe(`Made for Season ${FACE_EDITOR_SEASON - 1}. Values may have changed since.`);
    const current = { ...ronaldo, versionTag: { ...ronaldo.versionTag, season: FACE_EDITOR_SEASON } };
    expect(facePageView(current, always).olderSeason).toBeNull();
  });

  it("gives every sample face its own tutorial and the video's recipe", () => {
    for (const [id, title] of <[string, string][]>[
      ["neymar-jr-mohawk", "How to Make SANTOS NEYMAR JR in EA FC 27 (MOHAWK)"],
      ["lamine-yamal", "How to Make LAMINE YAMAL (New Look) in EA FC 27"],
      ["lebron-james", "How to Make LEBRON JAMES in EA FC 27"],
      ["michael-jackson", "How to Make MICHAEL JACKSON in EA FC 27"],
      ["zinedine-zidane", "How to Make ZINEDINE ZIDANE in EA FC 27"],
      ["michael-olise", "How to Make MICHAEL OLISE in EA FC 27"],
    ]) {
      const view = facePageView(face(id), always);
      expect(view.embed?.title).toBe(title);
      expect(view.tutorial?.label).toBe("Tutorial by CodeName Max");
      // Every face here carries CodeName Max's real values (Michael Jackson since 30 Nov, the other five since 1 Dec):
      // the preset, one screen per part tab, and one per Sculpt sub-region the video sets.
      const totals: Record<string, number> = {
        "michael-jackson": 99,
        "lebron-james": 105,
        "neymar-jr-mohawk": 103,
        "zinedine-zidane": 105,
        "michael-olise": 103,
        "lamine-yamal": 106,
      };
      expect(view.recipe.total).toBe(totals[id]);
      // Published with the creator credited (D-143): CodeName Max made each in game; Michael Jackson Chime made too.
      expect(view.madeBy).toBe(id === "michael-jackson" ? "Made by Chime in game" : "Made by CodeName Max in game");
    }
  });

  it("leaves out the picture when its file is missing, and the sample note on a recorded face", () => {
    const view = facePageView(fixtures.faces.find((f) => f.id === "test-footballer-2010") as LoadedFace, () => false);
    expect(view.picture).toBeNull();
    expect(view.sampleNote).toBeNull();
    expect(view.rotate).toBe(false);
    expect(view.versionTag).toBe("FC 27 · Season 3 · verified 4 Dec 2026");
    expect(view.madeBy).toBe("Made by Chime in game");
    expect(view.limits).toEqual(["The game can't do this exactly: Test limit."]);
  });
});

// Creators' turn frames (D-123): five sample faces turn with frames cut from a creator's tutorial, each credited and
// linked as "360° turn from <channel>'s video" beside the other credits (rule 5).
describe("facePageView turntables (D-123)", () => {
  const video = (id: string) => `https://www.youtube.com/watch?v=${id}`;

  it("turns the five faces with frames, crediting each turn's own video", () => {
    for (const [id, channel, videoId] of <[string, string, string][]>[
      ["neymar-jr-mohawk", "CodeName Max", "UOrV95yMy50"],
      ["lebron-james", "CodeName Max", "eV2G-DOTAQI"],
      ["lamine-yamal", "CodeName Max", "IYBrT2yBauQ"],
      ["zinedine-zidane", "CodeName Max", "LlCyI-Fqpr0"],
      ["michael-olise", "CodeName Max", "s1KBQuNvRJc"],
    ]) {
      const view = facePageView(face(id), always);
      // LeBron's turn was re-cut on 1 Dec from CodeName Max's video at 60 frames (straight on, centred).
      // Published with the face since D-143, under its own faces/<slug>/ folder.
      expect(view.turn).toEqual({ folder: `faces/${id}/turn`, frames: id === "lebron-james" ? 60 : 36 });
      expect(view.turnCredit).toEqual({ label: `360° turn from ${channel}'s video`, url: video(videoId) });
      expect(view.rotate).toBe(true);
    }
  });

  it("takes LeBron's picture, turn and tutorial from the same CodeName Max video, each credited", () => {
    const view = facePageView(face("lebron-james"), always);
    expect(view.picture?.src).toBe("/faces/lebron-james-1.webp");
    expect(view.tutorial).toEqual({ label: "Tutorial by CodeName Max", url: video("eV2G-DOTAQI") });
    expect(view.turnCredit).toEqual({ label: "360° turn from CodeName Max's video", url: video("eV2G-DOTAQI") });
  });

  it("words two of CodeName Max's faces: Footballers, plain titles, his maker line, frame 1 as the picture", () => {
    for (const [id, title] of <[string, string][]>[
      ["zinedine-zidane", "Zinedine Zidane"],
      ["michael-olise", "Michael Olise"],
    ]) {
      const view = facePageView(face(id), always);
      expect(view).toMatchObject({ title, kindLabel: "Footballer", madeBy: "Made by CodeName Max in game", picture: { src: `/faces/${id}-1.webp` } });
      // Their values are CodeName Max's real ones since 1 Dec, so the sample note is gone.
      expect(view.sampleNote).toBeNull();
    }
  });

  it("has no turn and no turn credit where there are no frames, or where the frames are missing", () => {
    // Every sample face turns now (Chime's own turns for 2008 Ronaldo and Michael Jackson, D-131): a face file with no
    // turn stands in for the case.
    expect(facePageView({ ...face("michael-jackson"), turn: null }, always)).toMatchObject({ turn: null, turnCredit: null });
    const missing = facePageView(face("neymar-jr-mohawk"), (file) => !file.includes("/turn/"));
    expect(missing).toMatchObject({ turn: null, turnCredit: null, picture: { src: "/faces/neymar-jr-mohawk-1.webp" } });
    const noPicture = facePageView(face("neymar-jr-mohawk"), (file) => file.includes("/turn/"));
    expect(noPicture).toMatchObject({ picture: null, turn: null, turnCredit: null });
  });

  it("credits no video for Chime's own turn: the maker line already says who made it", () => {
    const own = { ...face("cristiano-ronaldo-2008"), turn: { folder: "faces/cristiano-ronaldo-2008/turn", frames: 36, by: "Chime" } };
    expect(facePageView(own, always)).toMatchObject({ turn: { folder: "faces/cristiano-ronaldo-2008/turn", frames: 36 }, turnCredit: null });
  });
});

describe("buildPreviewView, the matching build (D-79)", () => {
  const spark = content.builds.find((b) => b.id === "spark-2008-winger");
  const finisher = content.builds.find((b) => b.id === "meta-finisher");

  it("shows an unrecorded build as Figma 374:2045 draws it: archetype, not recorded yet, dashes, signature PlayStyles+", () => {
    if (!spark) throw new Error("spark-2008-winger missing");
    expect(buildPreviewView(spark, { sample: true })).toMatchObject({
      href: "/builds/spark/spark-2008-winger",
      // Figma draws "2008 WINGER"; the card shows the build file's own title (lane A owns content/builds).
      title: spark.title,
      positions: ["RW", "LW"],
      line: "Spark · not recorded yet",
      keyStats: ["PAC", "SHO", "PAS", "DRI", "DEF", "PHY"].map((code) => ({ code, value: "—" })),
      playStylesPlus: [
        { name: "Trickster", icon: "/art/playstyles-plus/trickster.webp" },
        { name: "Rapid", icon: "/art/playstyles-plus/rapid.webp" },
      ],
      versionTag: null,
      credit: null,
    });
  });

  it("shows a recorded build's level, height and weight and Figma's sample key stats", () => {
    if (!finisher) throw new Error("meta-finisher missing");
    const view = buildPreviewView(finisher, { sample: true });
    expect(view.line).toBe("Level 55 · 185 cm · 80 kg");
    expect(view.keyStats.map((s) => s.value)).toEqual(["88", "80", "58", "84", "38", "66"]);
  });

  it("adds the version tag and credit on a real face's page (rules 4, 5)", () => {
    if (!finisher) throw new Error("meta-finisher missing");
    const view = buildPreviewView(finisher, { sample: false });
    expect(view.versionTag).toBe("FC 27 · Season 2");
    // The sample build's maker is Figma's "— (sample)", which is left out (D-115); a real build names its maker.
    expect(view.credit).toBeNull();
  });
});
