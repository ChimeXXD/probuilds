// Loads the preview's demo (D-148) into this browser: Protégé FC's page into the stand-in (as if this device had made
// it, so its owner's tools show), and the two demo builds into My builds, next to anything already saved. Loading it
// again puts the page back as it was. The preview only: the live site has no stand-in. A page loaded from an older demo
// (another line-up) is brought up to date when it's opened (refreshDemo); changes made to the current one are kept.
import { STAND_IN_KEY } from "./clubs.ts";
import type { Demo } from "./demo.ts";
import { readOwned, readSaved, writeOwned, writeSaved } from "./local.ts";
import { upsertOwned } from "./owned.ts";

/** What the demo's page holds, without its dates (each build of the preview makes the demo again, dated that day). */
export function demoMark(demo: Demo): string {
  const text = [demo.page.name, ...demo.page.builds.map((b) => [b.title, b.archetype, Array.isArray(b.positions) ? b.positions.join("/") : ""].join(":"))].join("|");
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

export function seedDemo(demo: Demo, storage: Pick<Storage, "getItem" | "setItem">): boolean {
  let db: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse(storage.getItem(STAND_IN_KEY) ?? "{}");
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) db = parsed as Record<string, unknown>;
  } catch {
    db = {};
  }
  const { page } = demo;
  db[demo.id] = { id: demo.id, key: demo.key, slug: page.slug, name: page.name, note: page.note, logo: page.logo, builds: page.builds, updatedAt: page.updatedAt, removed: false, demo: demoMark(demo) };
  try {
    storage.setItem(STAND_IN_KEY, JSON.stringify(db));
  } catch {
    return false;
  }
  const owned = writeOwned(upsertOwned(readOwned(), { id: demo.id, key: demo.key, slug: page.slug, name: page.name, logo: page.logo, count: page.builds.length, addedAt: new Date().toISOString(), sources: [] }));
  const have = new Set(readSaved().map((b) => b.id));
  const saved = writeSaved([...demo.saved.filter((b) => !have.has(b.id)), ...readSaved()]);
  return owned && saved;
}

/** The demo's page as loaded from an older demo (no mark, or another): put back to the current demo. My builds stay as
 * they are; a deleted demo page stays deleted. True when it changed something. */
export function refreshDemo(demo: Demo, storage: Pick<Storage, "getItem" | "setItem">): boolean {
  let db: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(storage.getItem(STAND_IN_KEY) ?? "{}");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return false;
    db = parsed as Record<string, unknown>;
  } catch {
    return false;
  }
  const entry = db[demo.id] as { demo?: unknown; removed?: unknown } | undefined;
  if (!entry || typeof entry !== "object" || entry.removed === true || entry.demo === demoMark(demo)) return false;
  const { page } = demo;
  db[demo.id] = { id: demo.id, key: demo.key, slug: page.slug, name: page.name, note: page.note, logo: page.logo, builds: page.builds, updatedAt: page.updatedAt, removed: false, demo: demoMark(demo) };
  try {
    storage.setItem(STAND_IN_KEY, JSON.stringify(db));
  } catch {
    return false;
  }
  const known = readOwned().find((c) => c.id === demo.id);
  if (known) writeOwned(upsertOwned(readOwned(), { ...known, count: page.builds.length }));
  return true;
}
