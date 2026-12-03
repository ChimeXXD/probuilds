// Loads the preview's demo (D-148) into this browser: Protégé FC's page into the stand-in (as if this device had made
// it, so its owner's tools show), and the two demo builds into My builds, next to anything already saved. Loading it
// again puts the page back as it was. The preview only: the live site has no stand-in.
import { STAND_IN_KEY } from "./clubs.ts";
import type { Demo } from "./demo.ts";
import { readOwned, readSaved, writeOwned, writeSaved } from "./local.ts";
import { upsertOwned } from "./owned.ts";

export function seedDemo(demo: Demo, storage: Pick<Storage, "getItem" | "setItem">): boolean {
  let db: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse(storage.getItem(STAND_IN_KEY) ?? "{}");
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) db = parsed as Record<string, unknown>;
  } catch {
    db = {};
  }
  const { page } = demo;
  db[demo.id] = { id: demo.id, key: demo.key, slug: page.slug, name: page.name, note: page.note, logo: page.logo, builds: page.builds, updatedAt: page.updatedAt, removed: false };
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
