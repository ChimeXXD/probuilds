import { SHOW_DRAFTS } from "@/lib/drafts";
import { SITE_DOMAIN } from "@/lib/site";

// On the preview site only: says so, so nobody takes a draft for the live site (probuilds.club never shows this). In a
// landmark of its own, so no text sits outside one (audit #32).
export function PreviewBar() {
  if (!SHOW_DRAFTS) return null;
  return (
    <aside aria-label="Preview notice">
      <p data-testid="preview-bar" className="type-caption bg-status-warning-bg px-5 py-2 text-center text-status-warning">
        Preview: drafts are shown and marked Draft. The live site is{" "}
        {/* A link to it (combined audit, 4 Dec). */}
        <a href={`https://${SITE_DOMAIN}`} className="tap-target underline underline-offset-2 hover:decoration-2">
          {SITE_DOMAIN}
        </a>
        .
      </p>
    </aside>
  );
}
