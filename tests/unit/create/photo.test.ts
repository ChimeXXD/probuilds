import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadContent } from "@/lib/content/load";
import { isPhoto, PHOTO_MAX, photoOf, withoutPhoto } from "@/lib/create/photo";
import { isDraft, parseSaved } from "@/lib/create/saved";
import { documentCard, documentDraft, draftCard, draftDocument } from "@/lib/create/views";
import { asSharedBuild } from "@/lib/shared-build";
import { SAMPLE_DRAFT } from "@/lib/submit/editor";
import { toSubmission } from "@/lib/submit/document";

// A build's own photo (D-150): kept with the draft and a club page's build, shown on its cards, never in a share
// link's build or a listing. None is the ProBuilds mannequin.
const { archetypeFile } = loadContent(join(process.cwd(), "content"), { includeDrafts: true });
const PHOTO = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2Q==";
const draft = { ...SAMPLE_DRAFT, title: "Pace Finisher", photo: PHOTO };

describe("a build's photo", () => {
  it("is a small JPEG or WebP data: URL, nothing else", () => {
    expect(isPhoto(PHOTO)).toBe(true);
    expect(isPhoto("data:image/svg+xml;base64,PHN2Zz4=")).toBe(false);
    expect(isPhoto("https://example.com/a.jpg")).toBe(false);
    expect(isPhoto(`data:image/jpeg;base64,${"A".repeat(PHOTO_MAX)}`)).toBe(false);
  });
  it("is kept with a saved draft; a draft with a bad one isn't a draft", () => {
    expect(isDraft(draft)).toBe(true);
    expect(isDraft({ ...SAMPLE_DRAFT })).toBe(true);
    expect(isDraft({ ...draft, photo: "javascript:alert(1)" })).toBe(false);
    expect(parseSaved(JSON.stringify([{ id: "abcd2345", savedAt: "2026-12-03T09:00:00.000Z", draft }]))[0]?.draft.photo).toBe(PHOTO);
  });
  it("goes into the club page's build and shows on its card; the build still loads", () => {
    const { document, ok } = draftDocument(draft, archetypeFile, "2026-12-03");
    expect(ok).toBe(true);
    expect(photoOf(document)).toBe(PHOTO);
    expect(asSharedBuild(document, archetypeFile)).not.toBeNull();
    expect(documentCard(document, archetypeFile, "/c/k7x2m9ab3d/1")?.picture?.src).toBe(PHOTO);
    expect(draftCard(draft, archetypeFile, "/x", "2026-12-03").picture?.src).toBe(PHOTO);
    // A member who saves it keeps the photo.
    expect(documentDraft(document, archetypeFile)?.photo).toBe(PHOTO);
  });
  it("without one the card keeps the mannequin", () => {
    const { document } = draftDocument(SAMPLE_DRAFT, archetypeFile, "2026-12-03");
    expect(photoOf(document)).toBeNull();
    expect(documentCard(document, archetypeFile, "/x")?.picture).toBeNull();
  });
  it("stays out of a share link's build and a listing", () => {
    const { document } = draftDocument(draft, archetypeFile, "2026-12-03");
    expect("photo" in withoutPhoto(document)).toBe(false);
    expect("photo" in toSubmission(draft, archetypeFile, "2026-12-03").document).toBe(false);
  });
});
