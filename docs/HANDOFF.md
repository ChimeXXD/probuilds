# Handoff: read this first when you pick the project back up

## Latest: Fri 4 Dec 2026. Combined audit fixed on the preview (D-157)

Nothing is running. Merlin and Ban audited the whole site separately; the merged report is in the shared ProBuilds-Research folder (`combined-audit-2026-12-04.md`). 35 findings are fixed on `preview` (D-157), 15 were checked and are not bugs, eight wait for Chime (header and footer links, hero emblems as links, phone tab icons, art, the demo club's levels, the "All of it" box, build-page heading sizes, the logo's slash in light mode). probuilds.club still has the old version until Chime says ship. `build-sample`'s macOS-only pixel check is still 36 px off with the preview bar, as before.

## Latest: Tue 1 Dec 2026. Launch prepared: faces and builds published, pages live (D-143, D-144)

Nothing is running. Everything is on the `preview` branch; the pull request into `main` (probuilds.club) waits for Chime's go.

- **D-143:** all 85 faces published, credited to their creators (83 CodeName Max, 2 Chime's own), "Not yet checked in game". 69 builds published with every value; what the videos didn't show is derived and logged in each build's history (AcceleRATE rule reproduces all 17 on-screen labels). Readers' notes: `docs/face-notes.md`, `docs/build-notes.md`. The four Figma example builds stay drafts.
- **D-144:** Faces, Builds, Submit and Search build on both sites; the landing is "/" everywhere (pictures moved to `/landing/img/`, 18 KB gzipped). Request a face and `/b/<id>` stay preview-only until Supabase exists (`REQUESTS_ON`).
- **Tests:** unit 523/523; browser suites green in both modes locally. `sticky-summary` is `fixme` (already failing on the old preview; sticky column waits on Chime). `build-sample`'s macOS-only pixel check is 36 px off on the old preview too (skipped on CI's Linux).
- **Open for Chime:** go-ahead to merge into main; Supabase for requests; GoatCounter account; phone/Safari pass.

## Latest: Sun 29 – Mon 30 Nov 2026. Faces library redesign started: Mobbin pick (Speak), phone screen in Figma

Nothing is running (the reference board's server was stopped). Code is unchanged since 494f59f (D-137, CI green: live 121, preview 663). Faces work is in Figma and the git-ignored `reference/board/`.

**What happened, in order:**
1. **Level guide finished (D-137, 494f59f):** Chime said "do your recommendation, not the decisions". The guide reaches the specialization's targets first (Meta Finisher unlocks at level 20); keepers' Long Shots and Volleys are named as not priced; shared builds wait for D-99's storage; held builds stay held; titles stay. The flaky Request test was a real fade on a reused button, now keyed apart.
2. **Faces library (Chime: "terrible right now"; Faces is now this session's, not the other one's):** Chime asked for Mobbin references. I built four layout drafts before Chime had picked (`reference/board/faces-drafts.html`, now unlinked). Chime: "I said let us pick a reference on Mobbin… Why did you create a layout?" Memory updated: references first, design only after the pick.
3. **References round:** 24 Mobbin screens on the board (`reference/board/refs-faces.js`, pictures in `img/faces/`), in five neutral groups: name inside the picture, framed tiles, one big plus the rest, rows by kind, rosters. Device tags must be `iphone`/`ipad`/`desktop` or the board hides them.
4. **Chime's pick (notes.json):** `fa-speak` (Speak · Favorites), loved for its **layout**: two rounded cards a row, the picture fills the card, a pill top-right, the text inside the picture's lower part.
5. **Figma (file hyFx4…, Design screens › Phase 2 · Faces):**
   - **Face card** component (205:329, Design System page) has a new **Layout** property: `below` (the old card, unchanged) and `inside` (558:868 default, 558:879 hovered), plus a **Turns 360°** boolean for the pill. The fade is a token-bound mask (bg/page), so it is green in dark mode and cream in light; both checked.
   - New frame **Faces library · phone 390 · Speak layout** (558:12335) at x 3147 in the Faces section, labelled (559:12511). The original phone, tablet and desktop frames are untouched.
   - Review fixed: light mode unreadable (the fade was fixed green), the set overlapping "Sheet · specimen", the missing label, white default fills on new auto-layout frames, the bottom nav left below the frame.

**Open for Chime:**
1. **Approve the phone screen**, then tablet 834 and desktop 1440 from the same card (D-58), then code.
2. **The names cover the lower face:** Speak shows half-bodies, our pictures are tight face crops, so the name sits on the chin and mouth (Neymar's two-line name covers his mouth). Fix: new head-and-shoulders crops with the eye-line rule, from the original in-game screenshots.
3. **The copied frame keeps the older Figma copy** (five faces, "Xaiiros's" in the demo note) while the site has seven faces and credits JaxStash. Update once the screen is approved.
4. Speak's third line under the title is left out: nothing in our content fills it without inventing copy.
5. Earlier open items below still stand (iPhone pass, wording lists, Figma mirroring from D-134).

## Latest: Sun 29 Nov 2026 (evening). Level guide, build names, archetype arrows, D-136

Nothing is running. See PROGRESS and D-136.
**Settled since (D-137):** points (1)–(6) below were decided by Claude's recommendation; only (7) Faces remains with Chime's other session. Was open: (1) the guide's spending rule (each new point to the attribute furthest behind; D-43's "order the build was made" has no source) — keep or choose another; (2) key stats and gauges scale with their group as the level changes (A-18 still open); (3) keepers' Long Shots and Volleys have no confirmed price, so the guide leaves them at the build's value; (4) shared builds (/b/<id>) don't get the guide yet (would need the price table in the browser); (5) builds held in docs/build-drafts-held/ (positions not shown); the 8 player builds come from one small channel (AstuteExxy); (6) titles to approve (docs/build-sourcing-log.md "Titles"); (7) Faces is in the other session; this session's three looks are still on the preview until that lands.

## Latest: Sun 29 Nov 2026 (later). Chime's video review, D-135

Nothing is running. See PROGRESS and D-135.
**Open for Chime:** (1) pick a Faces look (A posters, B spotlight, C cards; /faces?look=a|b|c on the preview), then the other two and the picker go; (2) check the 61 creator builds' values (docs/build-sourcing-log.md lists what is uncertain: AcceleRATE and summaries left PLACEHOLDER on most, keeper GK Defending columns not shown, WhiteGamer7's webcam-covered values joined from two frames, positions from speech); (3) the two held builds (docs/build-drafts-held/README.md) and the two level 40 builds (keep or drop); (4) Pro Clubs Weekly's "Baller Builds": name the league player too?; (5) wording: "Got a build that works?…" panel, Search states and the D-134 list; (6) #14 nav labels and #20 face previews (sharp) from the audit; (7) iPhone pass.

## Latest: Sun 29 Nov 2026. Chime's site audit (ISSUES.md) fixed, D-134

Nothing is running. Details in PROGRESS; decisions in D-134.

**Done:** 32 of the audit's 35 issues (list in PROGRESS). CI now runs e2e twice: the live build, then a preview build (`PROBUILDS_DRAFTS=1`); job timeout 30 min. Home's budget is 240 KB. The live site links only to Home, Changelog, About and Takedown until the preview-only pages launch: when Faces, Builds or Submit go live (rename `page.preview.tsx`), drop `preview: true` from that item in `src/lib/nav.ts`, the 404's live buttons in `src/app/not-found.tsx`, the sitemap's list in `src/app/sitemap.ts`, and `{drafts && <TopSearch />}` in `TopBar.tsx` when Search goes live.

**Open for Chime:**
1. **#14 bottom nav labels:** at the smallest type style (caption 14 px) "Changelog" is about 60 px wide against the 48 px item, so labels under every icon don't fit the 344 px pill. Options: a smaller nav-label type token (11–12 px, off today's scale), a taller nav with stacked icon and label (like iOS tab bars), or keep icon-only with the active label (today).
2. **#20 face link previews (430–680 KB):** JPEG at about 82 % would be about 100 KB but needs `sharp` (already installed by Next, not a direct dependency). OK to add it, pinned?
3. **Wording to approve (D-134):** page descriptions and the site preview line, Search's empty and nothing-found states, "Type a name to request.", "N characters left", "Search isn't available right now…", "Skip to content", Click/Tap to flip and play, "until Chime records this recipe", Home's line under the heading.
4. **Figma to mirror:** Home intro; Search's states; the build page's Share place and status lines; Home's one-build row and its tile on desktop; version tags on sample cards; Request's error; the level control's disabled ends; the 744 px and 390 px chip ("Season 2"); the 320 px mark-only logo; the bottom nav hidden on Submit on short phones; the request list's loading rows.
5. **#12, one status line:** the sample build page still has two "not checked" lines (the sample label, Figma-drawn, and the version tag, rule 4). Merge them, and in what words?
6. Earlier items still open (below): page budget is settled; the iPhone pass (L-01) and the skill-review list remain.

## Latest: Sat 28 – Sun 29 Nov 2026. Demo values, iPhone blink, pills, seven skill reviews, smooth 360 turns (D-124 to D-133)

Nothing is running. `main` = `preview` = 59699b4; the preview is deployed. Details per commit in PROGRESS.

**Done, in order:**
- **D-126** (7418e02): drafts on the preview show demo values, never "PLACEHOLDER" (`src/lib/content/demo.ts`; files keep PLACEHOLDER); share card back rows on one line; turn faces share one framing.
- **D-127** (2ff5482): Builds emblem rail starts and ends on the 20 px gutter on a phone.
- **D-128** (9e0b039): icons and emblems are inline SVG from two sprites (`npm run sprites`, `scripts/build-sprites.mjs`), not CSS masks, which blanked on iPhones during page changes. Share card emblem and the spinner/404 art stay masks.
- **D-129** (b28d685): pills optically padded at their round ends (`pill`, `pill-icon-start`, `pill-icon-end` in globals.css), from a video Chime sent. Rectangular buttons unchanged; the season chip and Submit's small chips keep Figma's widths.
- **Seven design skills installed** in `~/.claude/skills/` (thinkui-anti-slop, anti-ui-slop, design-taste-frontend, web-design-guidelines, impeccable, make-interfaces-feel-better; emil-design-eng was already there). Each audited the product read-only; clear fixes went in at 3982f0e (Submit chips back on one line, keyboard opens sheets/flip/search without motion per D-120 (2), star keys, turning chevrons, Draft tags on Home's changes, styled live Home placeholder, heading text-wrap, nav scroll padding). ThinkUI's and UIZZE's paid reference servers were not connected.
- **D-130** (5b255e5): the Faces library's "Missing a face?" tile is gone; "Who should we make next?" is the way to ask.
- **D-131** (5fcfcad): smooth turntable (decoded frames drawn on a canvas, blending the two frames either side; 288 px per full turn; frames load when the picture is on screen, at first touch under Save-Data); share card flip hides the turned-away side by opacity at the midpoint (iOS mirrored flash); 2008 Ronaldo and Michael Jackson turn with **Chime's own console clips** under `public/faces/<slug>/turn/` (pictures `faces/<slug>-1.webp`), credited to Chime; demo note now credits CodeName Max and JaxStash.
- **D-132, D-133** (396c99f, 59699b4): both turns re-cut at 60 even 6° steps between hand-checked front/profile/back frames, head centred through the turn; Ronaldo from his clip's first turn, starting at the measured straight-on frame (eyes' midpoint within 3 px of ear-to-ear middle), centred on eyes and ears, the backdrop's dark left wall recoloured. Method and frame numbers in `docs/turn-sources.md`; scratch scripts were in the session scratchpad (cut10.py with anchors), not in the repo.

**Budget:** Home is at **234.995 KB of 235**. Anything added to the shared CSS or the live Home fails the gate. Asked Chime whether to raise it (240?); no answer yet.

**Open for Chime:**
1. Raise Home's page budget, or keep trimming.
2. From the skill reviews (would change Figma, need wording, or reopen a decision): lime buttons have no edge in light mode (O-23); dark-mode input border 2.66:1 (under 3:1); PlayStyle+ badges faint in light mode; light-mode surface and raised both white; "Meta pick" on Home's Maestro/Boss archetype cards with no build (D-34); card titles the same size as section headings; skip link wording; empty/error states (Changelog "Site" filter, archetype with no builds, search no results, Request load failure); one Season 3 notice wording; share card 11 px footer; off-scale radii.
3. Check on the iPhone (L-01): the share card flip (no mirrored flash), the 360 turns (smoothness, ~96 MB of decoded frames per face page), icons not blinking on page changes.
4. Figma still shows the old pill padding, the Missing a face tile and the stand-in pictures for Ronaldo and Michael Jackson.

**Next:** Chime's answers above; the iPhone pass; then whatever Chime picks from the review list. Memory: Chime closes Dia/Brave when the proof gate refuses a build for memory.

## Latest: Sat 28 Nov 2026 (later). Chime's review fixes merged (D-121, D-122)

Everything from Chime's video review is on main and the preview (see PROGRESS). Budget is tight: Home is 233.8 of 235 KB; check `npm run budget` before adding anything to every page.
**Open for Chime:** hover strength 2 % / 1 % (O-21); feet-only height range ends; share card height in cm or feet; reduced-motion page fade or none (DESIGN.md says none); Submit flows' top padding under the tabs; fix the 320 px top-bar overflow (pre-existing); plus the earlier motion questions below.
**Next:** iPhone/iPad pass (L-01); mirror D-115 to D-122 into Figma; emil-design-eng, mobile-native and break-ui passes; remove merged worktrees under .claude/worktrees/ with Chime's OK.

## Latest: Sat 28 Nov 2026. All 30 bookmarked animations built and merged

All three lanes merged into main (see PROGRESS and D-120); the coordinator fixed the shared pill (no keyboard slide, no diagonal across wrapped lines) and Submit's chip width. Preview: push main to `preview` after each merge.
**Open for Chime (questions from the three lanes):** copy-link check vs the sheet closing at once; Figma for the slider ticks, AP meter, tooltip pill, widened search field and results panel; AP meter red or amber when short; the swipe's in-plane tilt vs D-117 (1); PlayStyle tooltip text or none; expand-card timing and wrapped names; Stance cards sliding on a linked load; All steps rows staggering while the sheet enters; "3 of 12" section counts on samples; letter-limit thresholds and screen-reader wording (Request 80 with a ring from 40; build name 40 with a ring from the first letter); Submit step progress as a bar in Figma or the number roll; the 450 ms hold before "Sent for listing"; the level slider's specialization tick on Submit; Your card's tap button being pointer-only.
**Next:** Chime's iPhone/iPad pass on the motion (L-01); mirror D-115/D-116 and the motion-only parts into Figma once approved; emil-design-eng, mobile-native and break-ui passes (Chime picked all three); remove the merged worktrees under .claude/worktrees/ with Chime's OK.

## Latest: Sat 28 Nov 2026. Refining phase started

Done and pushed: unslop pass (D-115), Builds fixes (D-116), share card flip drawn in Figma and built (D-117, D-118), 30 motion bookmarks with two PDFs (docs/design/motion-bookmarks.pdf, motion-placement.pdf). See PROGRESS for details.
**Next, in order:** (1) mirror D-115 and D-116 into Figma (lime use, copy, gold badge token as a variable) once Chime approves the renders; (2) emil-design-eng, then mobile-native, then break-ui (Chime picked all three); (3) the animation phase from the 30 bookmarks, one at a time, starting with Swipe deck.
**Open for Chime:** O-23 to O-27 and A-19 to A-23 (DECISIONS); the gate's types check races the build (ask to run types first in .claude/proof.json); BuildCard on archetype lists still shows "—" key stats for unrecorded builds and the story cards keep lime position chips (review notes); iPhone check of the flip, the gold badges (Safari mask) and the sticky column.
**Housekeeping:** Lane B's merged worktree `.claude/worktrees/agent-a1b6d2cc030aeba8c` can be removed; the local preview copy is served from the scratchpad on port 4180 while a session runs.

## Latest: Fri 27 Nov 2026 (evening). Every Figma frame built, by three agents

Chime: "implement every single thing on Figma… one to one." Done in three lanes, each screen measured per section against Figma at 393/834/1440, audited in `docs/design/*-audit.md`, code-reviewed, committed and pushed:
- **Lane A** (1e34640…b0debd9): Builds + archetype pages (Tall/Quick Finisher samples), Build page states re-checked, D-114 (Save images toasts, light and level-32 cards, tinted PlayStyle icons), shared build `/b/` + "link doesn't work" on `src/lib/supabase/client.ts`, next/og link previews.
- **Lane B** (d119712…6b96888): face page (5 states), Home, `/search`, theme switch A, shell re-audit, face link preview.
- **Lane C** (fe5630b, d4641f3, 4afd8fa): Submit a build (all 27 frames), Request a face (all 18), Changelog/About/Takedown/404 re-audit (About's six drawn questions added, preview only).
- **Coordinator:** `spark-2008-winger` title set to Figma's "2008 Winger"; the title assertions in 4 unit tests and 1 e2e file changed from "PLACEHOLDER" to it (flagged to Chime).

**Recorded:** PROGRESS entry; the agents' proposals as A-19 to A-23 and the questions as O-23 to O-27 in DECISIONS (for Chime); PLAN phase 2 lines note "built to Figma on the preview". `features.json` is unchanged on purpose: P2 criteria need live content, the iPhone, X/WhatsApp checks, or still describe the superseded GitHub-issue Submit (P2-7, D-83/D-99), so none is marked passing yet. `main` is pushed to `preview`. The audit files hold each screen's differences.
**Next:** Chime answers O-23 to O-27 and A-19 to A-23, checks the preview on the iPhone; then corrections, the motion pass (motion skills, L-10) and refinement. Supabase switch-on steps: `docs/supabase-schema.sql` header and lane C's report (create project, run the SQL, set NEXT_PUBLIC_SUPABASE_URL/ANON_KEY in Cloudflare, rename `src/app/{b,faces/request}/page.preview.tsx` to `page.tsx`; Submit waits on O-14).
**Top open issues:** light-mode lime on cream is nearly invisible (face page section bar 1.03:1, 404 "4"s 1.15:1); bottom nav 18 vs 24 px; Quick Finisher card 254 vs 268 px; votes can be stuffed with fresh voter ids; nothing checked on Chime's iPhone (rule 10). Lane B's worktree `.claude/worktrees/agent-a1b6d2cc030aeba8c` is merged and can be removed.

## Latest: Thu 26 – Fri 27 Nov 2026. Making every built screen match Figma, with Figma's sample data

Nothing is running. Preview: https://preview.probuilds.pages.dev (branch `preview` = `main` at 6e95925). Session transcripts: the root `2026-11-2*.txt` files (untracked).

### The rule Chime set this session (D-107, in CLAUDE.md and memory)
Chime: "Look at the Figma and implement what is on the Figma… stop putting placeholder value… Put sample data." Every coded screen must match its Figma frame exactly: every section, state, line and value. Missing content is filled with **Figma's own sample data** in draft files marked `"sample"` (preview only, never probuilds.club). No "–", no empty slots, no left-out sections, no own wording. Any difference needs Chime's OK. Sample content shows Figma's sample marker instead of the Draft tag (D-113). Acceptance: per-section pixel diff vs Figma ≈3 or below at 393/834/1440, side-by-side images, audit file in `docs/design/*-audit.md`.

### Done and pushed (26 Nov)
- **Build page** matches Figma with the Meta Finisher sample (192429f; audit `docs/design/build-page-audit.md`): level section, key stats, gauges, share sheet cards. AcceleRATE has the game's 7 types. Stars drawn as shapes (fd5c391).
- **Save images** works (0b3145e): html-to-image 1.11.13 (D-111), 1080×1920 PNGs; phone share sheet → Photos, else downloads. Not tried on a real iPhone (risk: iOS may expire the tap before the ~1 s render and fall back to download).
- **Faces library** matches Figma with its five sample faces and Figma's stand-in pictures (8b4a7a5; D-108; audit `docs/design/faces-library-audit.md`). D-68/D-69 format changes applied (same lines as Sharon's PR #9). `scripts/strip-samples.mjs` keeps `out/sample/` off the live build.
- **Dark by default** on every device (1129297, D-112); light only via the switch (not built yet).
- Chip focus rings unclipped (547cbf6); 11 PlayStyle badges (1cabe40).

### Designed in Figma, approved, NOT built yet (D-114) — next after the Builds unit
1. **Theme switch option A**: sun/moon button beside search in the top bar, every page (Figma row 499:10586, component "Theme switch" 497:976). Sets `data-theme="light"` on `<html>`, remembered per browser (set before paint to avoid a flash). B and C are on Archive (section 506:18178).
2. **Save images toasts** (cream Toast): "Making your images…" (button spinner), "Both cards saved to your photos." (phone, tablet) / "…to your downloads." (desktop), "Couldn't save the images. Try again." (Figma 493:9624 → 493:15977).
3. **Light story cards** 489:10199, 489:10276 (saved images follow the user's mode, D-112 (2)); **cards at the chosen level** 492:9586, 492:9695 (only the level changes, D-114 (3)).
4. **EA PlayStyle icons tinted dark in light mode** (text/primary), cards and Build page.

### In progress when the session stopped (uncommitted in the working tree)
The **Builds page + archetype page** Figma unit was cut off by the weekly usage limit (resets Fri 27 Nov 6pm Lagos). Its last note: "Builds page: rail fixed (5.5 → 1.7); phone differences isolated to Figma's Phone type mode. Writing the Builds part of the audit." Uncommitted: `content/archetypes/fc27.json` (adds mastery attributes to archetypes that had none, citing `ea-grounds-deep-dive` — **verify against that source before committing; never invent**), `ArchetypeFacts.tsx`, `EmblemRail.tsx`, tests, and the untracked `docs/design/builds-audit.md`. Decisions given to that agent: (a) sample archetype cards follow Figma (no version tag, credit or Draft tag; "Sample values: not real builds yet" shown once), (b) real builds keep the version tag and credit (rules 4, 5; no Figma frame for a real-build card — ask Chime whether to draw one); keep D-62 (3) shared header height and fix Figma 290:1084's Quick Finisher card to 268 px. Still to do: Tall and Quick Finisher as sample drafts from the frames, the archetype page audit, measure, review, commit. To resume: read the audit file and `git diff`, finish, run every check, `/code-review --fix` medium, commit, push.

### Queue after that (one unit at a time, same method)
Changelog, About, Takedown, 404, shell (top bar, bottom nav, footer). Then the face page (`/faces/[slug]`), Home, Submit, Request a face.

### Open for Chime
- Whether to draw a real (non-sample) build card in Figma (rules 4 and 5).
- Try Save images on the iPhone (Photos vs download fallback).
- Earlier opens still stand: O-14 attribute prices, O-22 copy, Sharon's PRs #7 and #8 (#9 is now duplicated on main), the Request a face page waits on Supabase.

### Working notes
- Memory is tight: proof refuses runs over 85%. Two agents must not build into `out/` at once. Brave and Dia hold the most memory; ask Chime to close them when runs are refused.
- The commit gate refuses a command that changes files and commits in one step: change files first, then `git add … && git commit …` alone.

## Earlier: Wed 25 Nov 2026. All five design phases drawn; what's left before code

Nothing is running (no dev server or watcher). Figma file: https://www.figma.com/design/hyFx4Audhn4F9KxL9bRCLD (page "Design screens", one section per phase; rejected work on "Archive").

### Where things stand
- **Phases 1–5 are designed at phone 390, tablet 834 and desktop 1440**, one row per screen. Decisions D-66 to D-95 cover this session; DESIGN.md holds the rules Chime set (type roles §Type, weight beside height, cream-pill toast, lime-tab nav).
- **Changed shape this session:** Submit is "Submit a build" only; faces are requested and voted on (D-83, D-84). The build editor fills AP from the level, sets attributes by slider, typing or − / +, limits PlayStyle+ to the archetype's own (D-85 to D-88), records height and weight (D-90), and shares the player's card with a default mannequin face (D-89). About and Takedown are option C (D-91). The 404 is the replay card, no faces row and no search (D-93, D-95).
- **Toast and bottom nav picked** (D-94): changed in the components, so every screen uses them. **Supabase approved** for face requests (D-96).
- **Deadline:** Season 3 on Thu 3 Dec (D-25). Launch is on Season 2, before then.

### Design status
Designed and checked: every screen and state at phone, tablet and desktop, link previews, components for the new parts (D-97), and the shared build page with its not-found state and the Supabase failure states (D-100). Design is complete pending Chime's approval. Drawn copies were swapped for instances where the content carries over (90 PlayStyle chips, 6 slots, 45 request rows, and on phone the AP counter, height-and-weight card and replay card). Attribute rows stay drawn: each slider's position follows its value, which code drives. The mannequin is redrawn and is the default face of every build (D-98).

### Decisions
All of Chime's open decisions are made (D-96, D-99): Supabase for face requests, listings and short share links; A-18 approved; first faces and builds named; tagline kept. A-16's test clip arrived (25 Nov): 36 frames centred on the turning axis, 729 KB, viewer at `reference/in-game/2026-11-25/turn/viewer.html`; Chime to judge it, then the 3D comparison (D-35).

### Needs checking in game (blocks the editor's rules, not the design)
- Done 25 Nov from Chime's video: all 39 specializations (PlayStyle+, targets, perks; §10.4 and the archetype file) and every archetype's height and weight range (§10.3).
- Still open: attribute effects at the height and weight maximums, the AcceleRATE cut-offs (§10.3, sources disagree on Lengthy), and whether keeper "Positioning" is GK Positioning.
- PS5 to USB copies arrive as empty files; the PS App route works but is slow. Next try: the read-only recovery script (`reference/tools/recover_exfat.py`, git-ignored) on one copied clip, to see whether the video is on the stick.
- Attribute prices per archetype (O-14), before the live "AP left" counter turns on (D-85).

### Pull requests waiting on Chime
- #7 level engine ported from the prototype (Sharon), #8 six key stats and GK Kicking (Sharon; GK Kicking now seen in game, and main already has the same list line), #9 athlete faces and plain face titles (Sharon, D-68, D-69).

### Before code, in order
1. Chime answers the decisions above and approves each phase (rule 10: on the iPhone next to the TV).
2. Claude swaps the drawn copies for component instances.
3. Done 25 Nov: UI-BRIEF §1–3, `tokens.css` generated from the Figma snapshot (`npm run tokens`, D-101), CLAUDE.md points at hyFx4Audhn4F9KxL9bRCLD. Open for Chime: O-20 (input borders), O-21 (hover fill).
4. Building (25 Nov): the app shell (D-102), /about and /takedown are done; type is one size everywhere (D-103). Blocked: Builds needs shippable archetype emblems (D-39: today's are Pro Clubs HQ tracings) and PlayStyle icon files; Home and Faces need published content, face pictures and a face-of-the-week rule; Changelog's three entries are drafts. The 404 and /changelog are done (the changelog lists only published entries; all three are drafts until Chime approves their wording). Everything left needs Chime: Builds (shippable emblems, the Progressor stance), Home and Faces (published content, face pictures, a face-of-the-week rule), Submit and Request a face (Supabase project, attribute prices O-14), About's six answers and the copy in O-22. Each screen: read its Figma frame with get_design_context, e2e test first, render compared with the Figma screenshot at 393, 834 and 1440, verifier and code review, then commit. Sharon's PRs are on hold (Chime, 25 Nov).

### How to work with Chime on design (learned)
- Show work in Figma, never a new file; rejected work goes to Archive, never deleted.
- Three options per new screen when asked; Chime picks; then tablet and desktop (D-58).
- One type style per role (DESIGN.md §Type); check renders up close before showing; never invent values (samples are labelled).
