/* eslint-disable @next/next/no-img-element -- next/og draws plain <img> elements into the picture */
// The link preview picture (Figma 319:885, D-64 (3)), drawn with Next's built-in next/og at build time: the build
// pages' (src/app/og/[image]/route.preview.tsx) and the site's own default (src/app/og/site.png/route.tsx, audit #4).
// Figma draws it at 600 × 315; every size here is doubled.
// Fonts: Barlow and Barlow Condensed as TTF (next/og can't read woff2), SIL OFL, in src/lib/og/fonts.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { type LinkPreview, PREVIEW_SIZE } from "@/lib/link-preview";
import { tokenColour } from "@/lib/og/tokens";

const read = (...path: string[]) => readFile(join(process.cwd(), ...path));
const svg = async (...path: string[]) => `data:image/svg+xml;base64,${(await read(...path)).toString("base64")}`;

// The fonts and pictures are the same for every image: read them once per build, not once per image.
let assets: ReturnType<typeof readAssets> | undefined;
const readAssets = () =>
  Promise.all([
    read("src", "lib", "og", "fonts", "Barlow-Medium.ttf"),
    read("src", "lib", "og", "fonts", "Barlow-SemiBold.ttf"),
    read("src", "lib", "og", "fonts", "BarlowCondensed-ExtraBold.ttf"),
    // The ProBuilds face, for a preview with no picture of its own (the site's and shared builds').
    svg("public", "art", "probuilds-face.svg"),
    svg("public", "brand", "logo-mark-on-dark.svg"),
    svg("public", "brand", "logo-wordmark-on-dark.svg"),
  ]);

/**
 * A build's picture as a data address, from its JPEG copy in src/lib/og/pictures (next/og can't draw the WebP in
 * public/; scripts/og-pictures.sh makes the copies, and tests/unit/og-pictures.test.ts checks every build has one).
 */
async function picture(file: string): Promise<string> {
  const jpeg = `${file.replace(/\.[^.]+$/, "")}.jpg`;
  return `data:image/jpeg;base64,${(await read("src", "lib", "og", "pictures", ...jpeg.split("/"))).toString("base64")}`;
}

/** The 1200 × 630 PNG for one preview. */
export async function previewResponse(preview: LinkPreview): Promise<ImageResponse> {
  assets ??= readAssets();
  const [medium, semiBold, condensed, mannequin, mark, wordmark] = await assets;
  // A build's own face (public/<file>), as its page and share cards show it; the ProBuilds face only without one.
  const face = preview.picture ? await picture(preview.picture) : mannequin;
  return new ImageResponse(<Preview preview={preview} face={face} mark={mark} wordmark={wordmark} />, {
    ...PREVIEW_SIZE,
    fonts: [
      { name: "Barlow", data: medium, weight: 500, style: "normal" },
      { name: "Barlow", data: semiBold, weight: 600, style: "normal" },
      { name: "Barlow Condensed", data: condensed, weight: 800, style: "normal" },
    ],
  });
}

/** Figma 319:885 at 2×: the face filling the left square, then the logo, tag, name, two lines, domain and tag. */
function Preview({ preview, face, mark, wordmark }: { preview: LinkPreview; face: string; mark: string; wordmark: string }) {
  const text = (size: number, line: number, weight: 500 | 600, colour: string) =>
    ({ fontFamily: "Barlow", fontSize: size, lineHeight: `${line}px`, fontWeight: weight, color: tokenColour(colour) }) as const;
  const meta = preview.badge === "Meta pick";
  return (
    <div style={{ display: "flex", width: "100%", height: "100%", backgroundColor: tokenColour("bg-page") }}>
      <img src={face} alt="" width={630} height={630} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", width: 570, height: 630, padding: "44px 48px 40px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <img src={mark} alt="" width={33.33} height={32} />
          <img src={wordmark} alt="" width={146.48} height={20.6} />
        </div>
        <div style={{ display: "flex", flexGrow: 1 }} />
        {preview.badge && (
          <div
            style={{
              ...text(28, meta ? 48 : 44, 600, meta ? "accent-on-fill" : "text-primary"),
              display: "flex",
              padding: "0 18px",
              borderRadius: 999,
              backgroundColor: tokenColour(meta ? "accent-fill" : "bg-raised"),
              border: meta ? "none" : `2px solid ${tokenColour("border-strong")}`,
              marginBottom: 16,
            }}
          >
            {preview.badge}
          </div>
        )}
        <div
          style={{
            display: "flex",
            fontFamily: "Barlow Condensed",
            fontWeight: 800,
            fontSize: 88,
            lineHeight: "84px",
            color: tokenColour("text-primary"),
            textTransform: "uppercase",
          }}
        >
          {preview.title}
        </div>
        <div style={{ ...text(32, 44, 500, "text-secondary"), display: "flex", flexDirection: "column", marginTop: 16 }}>
          {preview.lines.map((line) => (
            <div key={line} style={{ display: "flex" }}>
              {line}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", flexGrow: 1 }} />
        <div style={{ ...text(28, 40, 600, "accent-text"), display: "flex" }}>{preview.domain}</div>
        {preview.versionTag && <div style={{ ...text(24, 32, 500, "text-muted"), display: "flex" }}>{preview.versionTag}</div>}
      </div>
    </div>
  );
}
