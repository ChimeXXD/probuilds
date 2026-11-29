/* eslint-disable @next/next/no-img-element -- next/og draws plain <img> elements into the picture */
// The site's icons (audit #5, 29 Nov): the browser tab (src/app/icon.tsx) and the iPhone home screen
// (src/app/apple-icon.tsx). The logo mark on the dark page colour, as the top bar shows it, drawn at build time.
// The home screen rounds the corners itself, so the square stays square.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { tokenColour } from "./tokens.ts";

/** A square PNG `size` px wide: the mark, `scale` of the width, centred (optically: the flag's weight is top left). */
export async function appIcon(size: number, scale: number): Promise<ImageResponse> {
  const mark = await readFile(join(process.cwd(), "public", "brand", "logo-mark-on-dark.svg"));
  const w = Math.round(size * scale);
  const h = Math.round((w * 26) / 27.0833);
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: tokenColour("bg-page"),
        }}
      >
        <img src={`data:image/svg+xml;base64,${mark.toString("base64")}`} alt="" width={w} height={h} />
      </div>
    ),
    { width: size, height: size },
  );
}
