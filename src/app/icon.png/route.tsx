import { appIcon } from "@/lib/og/app-icon";

// The browser tab's icon, /icon.png (audit #5): 64 px, shown at 32 on a 2× screen. A route with a file name rather
// than app/icon.tsx, whose output has no extension, so the host sends it as a PNG. Linked in app/layout.tsx.
export const dynamic = "force-static";

export function GET() {
  return appIcon(64, 0.72);
}
