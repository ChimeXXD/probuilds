// Site-wide strings. The name is ProBuilds (D-49, D-50, D-52).
export const SITE_NAME = "ProBuilds";

// Shown on every page (CLAUDE.md rule 3, D-04).
export const NOTICE = "Not endorsed by or affiliated with EA or its licensors. Not endorsed by the people named.";

// The public GitHub repo (D-12, D-23; the git remote). Submissions open issues here (A-04).
export const REPO = "ChimeXXD/probuilds";

// The season the site is on (D-45). Change by hand when a season starts: Season 3 began on Thu 3 Dec 2026 (D-25,
// D-152); Season 4 starts Thu 14 Jan 2027. Content made for an earlier season shows the older-season warning (D-05).
export const CURRENT_SEASON = 3;

// The season the face editor last changed (D-154). A face made in this season or later shows no older-season warning:
// a face is the same recipe whatever the season, as long as the editor is the same (D-18, "faces are
// season-independent"). EA's notes for every update since launch change nothing in it (each changelog entry's
// affects.faces is empty), so it is Season 1. When a season changes the editor, set this to that season, and faces made
// before it show the warning again until they are checked.
export const FACE_EDITOR_SEASON = 1;

// The season attribute prices last changed (D-155): EA re-priced them on 22 Oct 2026, in Season 2. A build made in
// this season or later is still exactly right, since what a player sets and what it costs are the same; it shows no
// older-season warning, and the level guide spends any levels added since (D-153). Season 3 changed no price: Pro
// Clubs HQ's data on 4 Dec matches content/archetypes/prices-fc27.json for every attribute and star, and EA's Season 3
// notes name none. When a season re-prices attributes, set this to that season, and older builds warn again.
export const BUILD_PRICES_SEASON = 2;

// The live site (D-53). Preview builds name it so nobody takes a draft for it.
export const SITE_DOMAIN = "probuilds.club";

// Where takedown requests go (D-10, D-53). Acted on within 72 hours.
export const TAKEDOWN_EMAIL = "takedown@probuilds.club";
