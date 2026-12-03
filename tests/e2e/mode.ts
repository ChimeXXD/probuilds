// Which build this run tests: the preview (PROBUILDS_DRAFTS=1, every page) or probuilds.club (the pages it has). The
// live build links only to its own pages (audit #2), so the frame's links differ between the two.
export const PREVIEW = process.env.PROBUILDS_DRAFTS === "1";
/** The bottom nav's sections in this build, in order. */
// Both builds have every section since launch (D-144).
export const NAV = ["Home", "Faces", "Builds", "Changelog", "Create"];
/** The footer's links in this build, in order. */
export const FOOTER = ["About", "Changelog", "Create", "Takedown"];

/**
 * An app page that shows the site frame (top bar, bottom nav, footer). Home ("/") is the landing page on both builds
 * since launch (D-144), with its own header, so tests of the frame open the Changelog, one of the nav's sections.
 */
export const APP = "/changelog";
