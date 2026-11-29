# Where the FC 27 prices come from

`content/archetypes/prices-fc27.json` holds, for all 13 archetypes, each attribute's starting value, cap and AP per point, plus Skill Moves and Weak Foot star prices. Season 2 prices (EA re-tiered them on 22 Oct 2026). Source: Pro Clubs HQ, credited by name, used by Chime's decision of 29 Nov 2026, which supersedes the old rule against copying another site's cost tables. Read on 29 Nov 2026.

## What was read

- **The builder's own data**, which the blog says "charges the retail game's prices":
  - `https://proclubshq.com/api/rules/progression?year=27`: the four price tiers (AP per point for every value from 1 to 99), each archetype's tier for each attribute, star prices, and AP per level.
  - `https://proclubshq.com/api/archetypes?year=27`: each archetype's starting value and cap for each attribute, and its starting and maximum stars.
- **Pages used to check it:** the [AP costs page](https://proclubshq.com/blog/pro-clubs-attribute-upgrade-costs/) (updated 22 Oct, "These are Season 2's prices"); all 13 archetype pages (`/blog/pro-clubs-<id>-build/`, Disruptor at `/blog/fc27-disruptor-build/`, each "Updated 22 October 2026 — Season 2 … EA's new AP costs"); and the five stats pages (Maestro, Magician, Spark, Finisher, Disruptor: `/blog/pro-clubs-<id>-stats/`).

## Method

1. Each attribute's `cost` is Pro Clubs HQ's band list for that attribute's tier, cut to start+1 … max. No band is merged, split or made up. The file also keeps `tier` (0 is the cheapest of the four tiers, 3 the most expensive). Pro Clubs HQ names the tiers differently on different pages, so the file stores the number, not a name.
2. Each star's `cost` lists the AP for reaching that star, from start+1 to max, as the API gives it.
3. The names follow `src/lib/content/attributes.ts` (for example `FK Accuracy`, `Def. Awareness`, `GK Positioning`). Outfield archetypes have 29 attributes. The keepers have the 29 plus the five GK attributes, because their specializations ask for outfield values too (Jumping, Vision, Short Passing and others).
4. The repo's own `validatePricesFile` (`src/lib/content/prices.ts`) passes on the file with no problems. Every band list covers start+1 … max with no gaps.

## Checks (all passed: 87 checks, 0 mismatches)

- **Pro Clubs HQ against itself.** The costs page's embedded table (tier, start and cap for all 13 archetypes) matches the API on every attribute. So does each archetype page's embedded data, including stars. The "AP to cap" table on each of the 13 archetype pages matches the AP the file gives, row by row. Each of the five stats pages' "to 90" grid (5 archetypes × 29 attributes, including the "max N" cells) matches. The star prices in each stats page's text (for example Maestro "10, then 20, then 35" and "25, then 40") match. So do the Maestro page's figures: Dribbling from 65 to 96 costs 389, and Heartbeat costs 397.
- **Against RESEARCH §10.2 (prices seen in game footage):**
  - Standing Tackle 80→81 and 83→84 costs 10 on Progressor, Boss and Recycler and 7 on Disruptor ✓.
  - Target Acceleration 88→89 costs 15 ✓. Target Finishing 80→81 costs 10 ✓.
  - On the Maestro's most expensive tier, points 91–92 cost 20, points 93–94 cost 25, then 30, 35, 40, 45 and 50 for points 95 to 99 ✓. The tier's own table was checked point by point from 91 to 99, and the Maestro's Interceptions, Finishing, Short Passing and Dribbling up to their caps (92 and 96). No Maestro attribute on that tier goes past 96, so the prices for 97–99 are checked only in the table. The Progressor's Standing Tackle, for one, reaches 99 on that tier.
- **Against RESEARCH §10.2–10.3 (caps, starts and stars from Season 1 footage):** these were not expected to change on 22 Oct, and none did.
  - Caps: Maestro Sprint Speed 90, Acceleration 90 and Crossing 92; Spark Agility 99; Magician Acceleration 95 ✓.
  - Maestro starting values: Crossing 75, Long Passing 75, Standing Tackle 72 ✓.
  - Maximum stars: Boss 3★ skills and 4★ weak foot; Progressor 4★ and 4★; Recycler and Disruptor 4★ skills ✓.
- **AP per level.** Pro Clubs HQ's level table gives every running total in RESEARCH §10.1, from 100 at level 1 to 1,419 at level 55. Its per-level grants add up to 1,419, and its maximum level is 55. Every archetype page priced its builds out of "1,419 AP at level 55". ✓
- **The size of EA's change.** The costs page says "EA re-tiered 87 attribute costs". That matches EA's post: 58 higher and 29 lower.

## Missing (listed in the file's `missing` array)

- **Shot Stopper and Sweeper Keeper: Long Shots and Volleys.** Two Pro Clubs HQ pages (the costs page and the head-to-head page) say these four prices "are not confirmed". The builder data still gives them a tier, but the file leaves them out rather than use a number Pro Clubs HQ itself doubts.

Nothing else is missing. Coverage: 29/29 attributes for each of the 11 outfield archetypes, 32/34 for each keeper. Skill Moves and Weak Foot are there for all 13.

## Uncertain

- **One model throughout.** Every archetype uses one of four shared price curves; this is how Pro Clubs HQ models prices. The game footage confirms only a few points, all on the two dearer tiers. No price on the two cheapest tiers, and no star price, has been seen in the game.
- **Stale labels.** The API marks each record `source: "launch"` and `capturedAt: "2026-08-09"`, which is before the 22 Oct re-tiering. The values are Season 2's all the same: Target Acceleration 88→89 is 15, the post-update price (it was 6 before). They also match the pages dated 22 Oct. The labels look like defaults.
- **Key attributes.** Progressor's key Standing Tackle sits on the most expensive tier (10 at 80→81), as in Leski's footage, which called it a bug. Pro Clubs HQ prices it as the game did on 21–22 Oct. If EA fixes it, the price changes.
- **Season 3 (3 Dec).** Read the prices again then. The checks above can run against a fresh download.
- The checks are internal consistency plus a handful of in-game points. Chime's in-game checks in RESEARCH §10 ("For Chime to check in game", items 2–5) would test the cheap tiers and the star prices.
