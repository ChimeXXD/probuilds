import { isPhoto, PHOTO_SIDE } from "@/lib/create/photo";

// A build's photo from a picture the player picks (D-150): drawn in the browser with its longest side at 256 px (the
// whole picture, no crop: each place crops it to its own frame), kept as JPEG, smaller and softer until it fits.
// Only what the canvas draws is kept, never the file itself.
export type PhotoResult = { ok: true; photo: string } | { ok: false; message: string };

type Picture = { source: CanvasImageSource; width: number; height: number; done: () => void };

/** The picture, decoded: as a bitmap, or through an <img> where the browser can't make one (an SVG, older Safari). */
async function open(file: File): Promise<Picture | null> {
  try {
    const bitmap = await createImageBitmap(file);
    return { source: bitmap, width: bitmap.width, height: bitmap.height, done: () => bitmap.close() };
  } catch {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.src = url;
    try {
      await img.decode();
    } catch {
      URL.revokeObjectURL(url);
      return null;
    }
    if (!img.naturalWidth || !img.naturalHeight) {
      URL.revokeObjectURL(url);
      return null;
    }
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, done: () => URL.revokeObjectURL(url) };
  }
}

export async function photoFromFile(file: File): Promise<PhotoResult> {
  if (!file.type.startsWith("image/")) return { ok: false, message: "Pick a picture: PNG, JPG or WebP." };
  if (file.size > 15_000_000) return { ok: false, message: "That picture is too big. Pick one under 15 MB." };
  const picture = await open(file);
  if (!picture) return { ok: false, message: "That picture didn't open. Try a PNG or JPG." };
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    picture.done();
    return { ok: false, message: "This browser can't resize pictures." };
  }
  // JPEG has no transparency: a transparent picture goes on the page's own ground, not black. The token is a
  // light-dark() pair, so a probe gives the colour the page uses now.
  const probe = document.createElement("span");
  probe.style.backgroundColor = "var(--color-bg-page)";
  document.body.append(probe);
  const ground = getComputedStyle(probe).backgroundColor;
  probe.remove();
  let photo = "";
  for (const [side, quality] of [
    [PHOTO_SIDE, 0.8],
    [PHOTO_SIDE, 0.65],
    [200, 0.6],
    [160, 0.55],
  ] as const) {
    const scale = Math.min(1, side / Math.max(picture.width, picture.height));
    canvas.width = Math.max(1, Math.round(picture.width * scale));
    canvas.height = Math.max(1, Math.round(picture.height * scale));
    ctx.fillStyle = ground || "transparent";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(picture.source, 0, 0, canvas.width, canvas.height);
    photo = canvas.toDataURL("image/jpeg", quality);
    if (isPhoto(photo)) break;
  }
  picture.done();
  return isPhoto(photo) ? { ok: true, photo } : { ok: false, message: "That picture didn't fit. Try a smaller one." };
}
