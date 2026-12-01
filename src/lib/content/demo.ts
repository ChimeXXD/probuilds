// Demo values for drafts on the preview (D-126). A draft keeps "PLACEHOLDER" in its file, so the validator still
// knows what isn't recorded, but the preview shows a plausible number instead of the word: each value is worked
// out from the build itself (an attribute sits near its group's key stat on the card, a title comes from the credit
// and the archetype), and the same draft always gets the same values. The live site never loads drafts, so a demo
// value can't reach it. Drafts are labelled on the page ("Sample build", "Not yet checked in game").
import { ATTRIBUTE_GROUPS, ATTRIBUTE_MAX, isStar, LEVEL_MAX, STARS_MAX } from "./attributes.ts";
import type { AcceleRate, Archetype, Build, Face, KeyStatCode, PositionGroup, Spend } from "./types.ts";

const PLACEHOLDER = "PLACEHOLDER";

/** A role's PlayStyles a demo build is given when it has none (names as EA writes them, content/playstyles.json). */
export const DEMO_PLAYSTYLES: Record<PositionGroup, string[]> = {
  attacker: ["Finesse Shot", "Power Shot", "Quick Step", "Precision Header", "Acrobatic", "Chip Shot", "Trickster"],
  midfielder: ["Incisive Pass", "Pinged Pass", "Tiki Taka", "Technical", "Press Proven", "Long Ball Pass", "Inventive"],
  defender: ["Anticipate", "Intercept", "Block", "Aerial Fortress", "Jockey", "Bruiser", "Slide Tackle"],
  goalkeeper: ["Far Reach", "Footwork", "Cross Claimer", "Deflector", "Far Throw", "1v1 Close Down"],
};
const DEMO_PLAYSTYLE_COUNT = 6;

/** Where a role's groups sit when a draft has no key stats to start from (a demo spread, not the game's). */
const DEMO_BASE: Record<PositionGroup, Record<KeyStatCode, number>> = {
  attacker: { PAC: 85, SHO: 83, PAS: 72, DRI: 84, DEF: 38, PHY: 70 },
  midfielder: { PAC: 76, SHO: 72, PAS: 84, DRI: 82, DEF: 62, PHY: 72 },
  defender: { PAC: 74, SHO: 45, PAS: 64, DRI: 66, DEF: 84, PHY: 80 },
  goalkeeper: { PAC: 50, SHO: 30, PAS: 55, DRI: 45, DEF: 30, PHY: 65 },
};
const OUTFIELD = ATTRIBUTE_GROUPS.slice(0, 6);

/** A steady number from lo to hi for one field of one draft (FNV-1a), so a page looks the same on every build. */
function pick(key: string, lo: number, hi: number): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  return lo + ((h >>> 0) % (hi - lo + 1));
}

/** The key stats a card shows: the sample's own, else a preview draft's demo ones (D-126); none on a recorded build. */
export const keyStatsOf = (build: Pick<Build, "sample" | "demoKeyStats">): Record<KeyStatCode, number> | undefined =>
  build.sample?.keyStats ?? build.demoKeyStats;

const groupOf = new Map<string, string>(ATTRIBUTE_GROUPS.flatMap((g) => g.attributes.map((a) => [a, g.code] as [string, string])));
const num = <T>(v: T | typeof PLACEHOLDER, demo: () => number): T | number => (v === PLACEHOLDER ? demo() : v);

/** Roughly how the game sets AcceleRATE from height (shorter starts faster); a demo, not the game's formula. */
function demoAccelerate(heightCm: number): AcceleRate {
  return heightCm <= 175 ? "explosive" : heightCm <= 182 ? "controlled-explosive" : heightCm <= 188 ? "controlled" : "controlled-lengthy";
}

export function demoBuild(build: Build<typeof PLACEHOLDER>, archetype: Archetype, playStyleNames: ReadonlySet<string>): Build {
  const key = (field: string) => `${build.id}:${field}`;
  const stats: Record<string, number> = build.sample?.keyStats ?? DEMO_BASE[archetype.positionGroup];
  const heightCm = num(build.body.heightCm, () => 180) as number;
  const maker = build.credits.find((c) => c.role === "reference") ?? build.credits.find((c) => c.role === "made-by");
  const named = maker && !maker.name.endsWith("(sample)") ? `${maker.name}'s ` : "Demo ";

  const plus = build.playStyles.plus.filter((n) => n !== PLACEHOLDER);
  const taken = new Set([...build.playStyles.signature, ...plus]);
  const recorded = build.playStyles.regular.filter((n) => n !== PLACEHOLDER);
  // A sample with none, or a placeholder in the list, gets the role's PlayStyles it doesn't already have as PlayStyle+.
  const wantsDemo = build.playStyles.regular.includes(PLACEHOLDER) || (build.sample !== undefined && recorded.length === 0);
  const regular = wantsDemo
    ? [...recorded, ...DEMO_PLAYSTYLES[archetype.positionGroup].filter((n) => playStyleNames.has(n) && !taken.has(n) && !recorded.includes(n))].slice(
        0,
        Math.max(recorded.length, DEMO_PLAYSTYLE_COUNT),
      )
    : recorded;

  // Every outfield attribute the draft leaves out is added (in the game's order, after the recorded ones), so the card
  // and page show all six groups.
  const demoAttribute = (name: string) => Math.min(99, Math.max(25, (stats[groupOf.get(name) ?? ""] ?? 75) + pick(key(name), -4, 4)));
  const listed = new Set(build.attributes.map((a) => a.name));
  const attributes = [
    ...build.attributes.map(({ name, value }) => ({ name, value: num(value, () => demoAttribute(name)) as number })),
    ...OUTFIELD.flatMap((g) => g.attributes.filter((a) => !listed.has(a)).map((name) => ({ name, value: demoAttribute(name) }))),
  ];
  const demoKeyStats = build.sample
    ? undefined
    : (Object.fromEntries(
        OUTFIELD.map((g) => {
          const values = attributes.filter((a) => (g.attributes as readonly string[]).includes(a.name)).map((a) => a.value);
          return [g.code, Math.round(values.reduce((x, y) => x + y, 0) / values.length)];
        }),
      ) as Record<KeyStatCode, number>);

  return {
    ...build,
    ...(demoKeyStats && { demoKeyStats }),
    title: build.title === PLACEHOLDER ? `${named}${archetype.name}` : build.title,
    summary: build.summary === PLACEHOLDER ? `${archetype.name} build for ${build.positions.join(" and ")}` : build.summary,
    level: num(build.level, () => LEVEL_MAX) as number,
    body: {
      heightCm,
      weightKg: num(build.body.weightKg, () => heightCm - 105) as number,
      accelerate: build.body.accelerate === PLACEHOLDER ? demoAccelerate(heightCm) : build.body.accelerate,
    },
    attributes,
    playStyles: { signature: build.playStyles.signature, plus, regular },
    specialization: build.specialization === PLACEHOLDER ? (archetype.specializations?.[0]?.name ?? null) : build.specialization,
    skillMoves: num(build.skillMoves, () => 4) as number,
    weakFoot: num(build.weakFoot, () => 4) as number,
    spend: build.spend && demoSpend(build.spend, key),
  } as Build;
}

/**
 * A spend's demo values, walked in order as the validator reads it (checkSpend): each step raises its attribute or
 * star above where it stood, and a star never goes past 5.
 */
function demoSpend(spend: Spend<typeof PLACEHOLDER>, key: (field: string) => string): Spend {
  const start = spend.start.map((s) => ({ name: s.name, value: num(s.value, () => pick(key(`start:${s.name}`), 50, 70)) as number }));
  const startStars = { skillMoves: num(spend.startStars.skillMoves, () => 3) as number, weakFoot: num(spend.startStars.weakFoot, () => 3) as number };
  const reached = new Map<string, number>([...start.map((s) => [s.name, s.value] as [string, number]), ["Skill Moves", startStars.skillMoves], ["Weak Foot", startStars.weakFoot]]);
  const steps = spend.steps.map((s, i) => {
    const from = reached.get(s.raise) ?? 0;
    const max = isStar(s.raise) ? STARS_MAX : ATTRIBUTE_MAX;
    const to = num(s.to, () => Math.min(max, from + (isStar(s.raise) ? 1 : pick(key(`step:${i}`), 1, 5)))) as number;
    reached.set(s.raise, to);
    return { raise: s.raise, to };
  });
  return { start, startStars, steps };
}

/** A face recipe's demo values: numbers in the range each control uses, picked per field. */
export function demoFace(face: Face<typeof PLACEHOLDER>): Face {
  const fill = (v: unknown, path: string): unknown => {
    if (Array.isArray(v)) return v.map((x, i) => fill(x, `${path}.${i}`));
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fill(x, `${path}.${k}`)]));
    if (v !== PLACEHOLDER) return v;
    // An unknown preset stays unknown: a made-up number would send a player to the wrong head. The face page says
    // "Not recorded yet" instead (face-page.ts).
    if (path === ".preset.number") return v;
    const key = `${face.id}:${path}`;
    const field = path.slice(path.lastIndexOf(".") + 1);
    if (field === "percent") return pick(key, 35, 65);
    if (field === "number") return pick(key, 1, 40);
    if (field === "value") return pick(key, 30, 70); // a Sculpt slider, 0 to 100
    if (field === "timeMinutes") return 20;
    if (field === "toward") return "older";
    if (field === "name") return "Black"; // a named swatch (Hair colour)
    if (path.endsWith("era.label")) return "Today";
    if (path.endsWith("era.note")) return "";
    return "Demo";
  };
  return fill(face, "") as Face;
}
