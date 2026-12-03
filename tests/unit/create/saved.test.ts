import { describe, expect, it } from "vitest";
import { duplicateSaved, isDraft, newSavedId, parseSaved, removeSaved, SAVED_MAX, saveDraft, type SavedBuild } from "@/lib/create/saved";
import { SAMPLE_DRAFT } from "@/lib/submit/editor";

// My builds (D-146): saved in the browser, read back with distrust, never dropped behind the player's back.
const now = "2026-12-03T10:00:00.000Z";
let n = 0;
const newId = () => `id${String(n++).padStart(6, "0")}`;

describe("isDraft", () => {
  it("accepts the editor's sample and refuses broken ones", () => {
    expect(isDraft(SAMPLE_DRAFT)).toBe(true);
    expect(isDraft({ ...SAMPLE_DRAFT, level: 0 })).toBe(false);
    expect(isDraft({ ...SAMPLE_DRAFT, plus: ["Rapid"] })).toBe(false);
    expect(isDraft({ ...SAMPLE_DRAFT, attributes: [{ name: "Finishing", value: 150 }] })).toBe(false);
    expect(isDraft({ ...SAMPLE_DRAFT, title: 5 })).toBe(false);
    expect(isDraft(null)).toBe(false);
  });
});

describe("parseSaved", () => {
  const good: SavedBuild = { id: "abcd2345", draft: SAMPLE_DRAFT, savedAt: now };
  it("reads a stored list, newest first, dropping anything else and repeats", () => {
    const older = { ...good, id: "zzzz2345", savedAt: "2026-12-01T10:00:00.000Z" };
    const raw = JSON.stringify([older, good, { ...good }, { id: "bad", draft: SAMPLE_DRAFT, savedAt: now }, { ...good, id: "qqqq2345", draft: {} }]);
    expect(parseSaved(raw).map((b) => b.id)).toEqual(["abcd2345", "zzzz2345"]);
  });
  it("is empty for nothing, bad JSON or not a list", () => {
    expect(parseSaved(null)).toEqual([]);
    expect(parseSaved("{")).toEqual([]);
    expect(parseSaved('{"a":1}')).toEqual([]);
  });
});

describe("saveDraft", () => {
  it("adds a new build at the top, as a copy", () => {
    const draft = { ...SAMPLE_DRAFT, title: "Pace Finisher" };
    const result = saveDraft([], draft, { now, newId });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.list).toHaveLength(1);
    expect(result.list[0]!.draft).toEqual(draft);
    expect(result.list[0]!.draft).not.toBe(draft);
  });
  it("saves over the build being edited and moves it to the top", () => {
    const a = saveDraft([], SAMPLE_DRAFT, { now: "2026-12-01T00:00:00Z", newId });
    if (!a.ok) throw new Error();
    const b = saveDraft(a.list, SAMPLE_DRAFT, { now: "2026-12-02T00:00:00Z", newId });
    if (!b.ok) throw new Error();
    const edited = saveDraft(b.list, { ...SAMPLE_DRAFT, level: 50 }, { id: a.id, now, newId });
    if (!edited.ok) throw new Error();
    expect(edited.list.map((x) => x.id)).toEqual([a.id, b.id]);
    expect(edited.list[0]!.draft.level).toBe(50);
  });
  it("refuses a new build once the list is full, and drops nothing", () => {
    const full: SavedBuild[] = Array.from({ length: SAVED_MAX }, (_, i) => ({ id: `full${String(i).padStart(4, "0")}`, draft: SAMPLE_DRAFT, savedAt: now }));
    expect(saveDraft(full, SAMPLE_DRAFT, { now, newId })).toEqual({ ok: false, reason: "full" });
    // Editing one that is already saved still works.
    expect(saveDraft(full, SAMPLE_DRAFT, { id: "full0003", now, newId }).ok).toBe(true);
  });
});

describe("duplicate and remove", () => {
  it("copies a build with '(copy)' on its name, and removes one", () => {
    const a = saveDraft([], { ...SAMPLE_DRAFT, title: "Tall Target" }, { now, newId });
    if (!a.ok) throw new Error();
    const d = duplicateSaved(a.list, a.id, { now, newId });
    if (!d.ok) throw new Error();
    expect(d.list.map((b) => b.draft.title)).toEqual(["Tall Target (copy)", "Tall Target"]);
    expect(removeSaved(d.list, a.id).map((b) => b.id)).toEqual([d.id]);
  });
});

describe("newSavedId", () => {
  it("is eight characters from the 32-symbol alphabet", () => {
    expect(newSavedId()).toMatch(/^[a-km-np-z2-9]{8}$/);
    expect(newSavedId(() => new Uint8Array(8).fill(0))).toBe("aaaaaaaa");
  });
});
