// Whether this build shows drafts. Only the preview site does (Chime, 26 Nov: "all now, on a draft preview"):
// Cloudflare Pages builds every branch other than main as a preview and names it in CF_PAGES_BRANCH.
// PROBUILDS_DRAFTS=1 turns it on for a local build. main (probuilds.club) never shows drafts.
export function showDrafts(env: Record<string, string | undefined>): boolean {
  const branch = env.CF_PAGES_BRANCH;
  if (branch === "main") return false;
  return Boolean(branch) || env.PROBUILDS_DRAFTS === "1";
}

export const SHOW_DRAFTS = showDrafts(process.env);

/**
 * Whether this build has its database (D-96): probuilds.club's Cloudflare build sets NEXT_PUBLIC_SUPABASE_URL and
 * NEXT_PUBLIC_SUPABASE_ANON_KEY (the project's publishable key) for Production only (Chime, 2 Dec). The preview and CI
 * builds leave them unset and use the stand-ins, so no test writes to the real database.
 */
export const DATABASE_ON = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

/**
 * Whether Request a face (and its links) is on: on the preview (stand-ins) and on a build with its database. Without
 * one the page would show only a "not available" state, so the links stay out (D-144).
 */
export const REQUESTS_ON = SHOW_DRAFTS || DATABASE_ON;

/** Whether Create's Club pages (D-146) are on: same rule as Request a face, since a club page lives in the database. */
export const CLUBS_ON = SHOW_DRAFTS || DATABASE_ON;
