// A build's own photo (D-150, Chime 3 Dec: "for the add a build, user should be able to add a picture. But if they
// don't want to add a picture, then obviously they can use the mannequin default"). The player's picture of their Pro,
// made small in the browser (photoFile.ts) and kept as a data: URL with the build: in My builds (this browser) and in
// a club page's builds (the club page's row in the database, private to people with its link). It never goes into a
// share link's build (/b/<id>, public) or a build sent for listing: those keep the ProBuilds mannequin (D-100).
// No photo: the ProBuilds mannequin, as before.

/** The longest side, in pixels, and the most characters a photo may take (twenty fit a club page's 512 KB). */
export const PHOTO_SIDE = 256;
export const PHOTO_MAX = 20_000;

const SHAPE = /^data:image\/(jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

export const isPhoto = (v: unknown): v is string => typeof v === "string" && v.length <= PHOTO_MAX && SHAPE.test(v);

/** The photo a build document carries, or null. */
export const photoOf = (document: Record<string, unknown>): string | null => (isPhoto(document.photo) ? document.photo : null);

/** What an <img> shows for a build's photo; null keeps the mannequin. */
export const photoPicture = (photo: string | null | undefined, title: string) => (isPhoto(photo) ? { src: photo, alt: `${title || "This build"}'s photo` } : null);

/** The document without its photo, for a share link or anything else that leaves the private places. */
export function withoutPhoto(document: Record<string, unknown>): Record<string, unknown> {
  if (!("photo" in document)) return document;
  const rest = { ...document };
  delete rest.photo;
  return rest;
}
