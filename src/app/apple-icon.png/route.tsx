import { appIcon } from "@/lib/og/app-icon";

// The iPhone home screen icon, /apple-icon.png (audit #5): 180 px, with room round the mark for iOS's rounded corners.
// Linked in app/layout.tsx.
export const dynamic = "force-static";

export function GET() {
  return appIcon(180, 0.6);
}
