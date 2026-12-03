import { isLogo } from "@/lib/create/clubs";

// A club's logo from a picture the owner picks (D-147): drawn in the browser into a 192 px square (the whole picture,
// centred, transparent around it), then kept as WebP, or PNG where the browser can't make WebP (Safari), or JPEG on
// white when a PNG comes out too big. SVG and other files never reach the database: only what the canvas draws.
const SIZE = 192;

export type LogoResult = { ok: true; logo: string } | { ok: false; message: string };

export async function logoFromFile(file: File): Promise<LogoResult> {
  if (!file.type.startsWith("image/")) return { ok: false, message: "Pick a picture: PNG, JPG or WebP." };
  if (file.size > 15_000_000) return { ok: false, message: "That picture is too big. Pick one under 15 MB." };
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return { ok: false, message: "That picture didn't open. Try a PNG or JPG." };
  }
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return { ok: false, message: "This browser can't resize pictures." };
  const draw = (onWhite: boolean) => {
    ctx.clearRect(0, 0, SIZE, SIZE);
    // JPEG has no transparency: paint every pixel opaque white first (all channels 255).
    if (onWhite) ctx.putImageData(new ImageData(new Uint8ClampedArray(SIZE * SIZE * 4).fill(255), SIZE, SIZE), 0, 0);
    const scale = Math.min(SIZE / bitmap.width, SIZE / bitmap.height);
    const w = bitmap.width * scale;
    const h = bitmap.height * scale;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, (SIZE - w) / 2, (SIZE - h) / 2, w, h);
  };
  draw(false);
  let logo = canvas.toDataURL("image/webp", 0.86);
  if (!logo.startsWith("data:image/webp")) logo = canvas.toDataURL("image/png");
  if (!isLogo(logo)) {
    draw(true);
    logo = canvas.toDataURL("image/jpeg", 0.85);
  }
  bitmap.close();
  return isLogo(logo) ? { ok: true, logo } : { ok: false, message: "That picture didn't fit. Try a simpler one." };
}
