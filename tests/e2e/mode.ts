// Which build this run tests: the preview (PROBUILDS_DRAFTS=1, every page) or probuilds.club (the pages it has). The
// live build links only to its own pages (audit #2), so the frame's links differ between the two.
export const PREVIEW = process.env.PROBUILDS_DRAFTS === "1";
/** The bottom nav's sections in this build, in order. */
export const NAV = PREVIEW ? ["Home", "Faces", "Builds", "Changelog", "Submit"] : ["Home", "Changelog"];
/** The footer's links in this build, in order. */
export const FOOTER = PREVIEW ? ["About", "Changelog", "Submit", "Takedown"] : ["About", "Changelog", "Takedown"];
