# Build sourcing log

Builds read by hand from creators' FC 27 Clubs videos (D-66, D-123), by Claude in Chrome on 29 Nov 2026. Each video was watched in the browser: paused frames and YouTube's own transcript panel and storyboard. Nothing was downloaded. Every file is `draft`, `verifiedOn: null`, and its `_example` says what is uncertain.

Sources, in order: Leski and WhiteGamer7 (Chime's main two, badge `recommended`), then StarVision, Pro Clubs Weekly, SamTapTap, Bonfire5th, AddictzAnt, ImBones, JCrowe98 and AstuteExxy (badge `null`).

## Counts

Counted by script from `content/builds/*.json` on 29 Nov 2026, after the player-inspired builds below (each file's `archetype`). "From videos" is the builds read from a creator's video; "Figma samples" is the sample builds drawn in Figma (meta-finisher, quick-finisher, tall-finisher, spark-2008-winger), which have no video.

| Archetype | Files | From videos | Figma samples | Target (videos) |
| --- | --- | --- | --- | --- |
| shot-stopper | 3 | 3 | 0 | 3 |
| sweeper-keeper | 3 | 3 | 0 | 3 |
| progressor | 5 | 5 | 0 | 5 |
| boss | 6 | 6 | 0 | 5 |
| marauder | 6 | 6 | 0 | 5 |
| disruptor | 5 | 5 | 0 | 5 |
| recycler | 5 | 5 | 0 | 5 |
| maestro | 8 | 8 | 0 | 5 |
| creator | 6 | 6 | 0 | 5 |
| spark | 7 | 6 | 1 | 5 |
| magician | 6 | 6 | 0 | 5 |
| finisher | 9 | 6 | 3 | 5 |
| target | 6 | 6 | 0 | 5 |
| total | 75 | 71 | 4 | 61 |

The two earlier Leski files (finisher-leski, maestro-leski) are counted; 61 video files came first, then the 8 player-inspired AstuteExxy files.

## Titles, 29 Nov (renamed)

Chime, 29 Nov: titles like "Pro Clubs Weekly's Maestro" were too long and generic. Every build read from a video was renamed "<role, position or style> <Archetype> build", from the video's own title or words, never the creator's name (the credit line names the creator). Where two would clash, a word grounded in that video was added: its title ("Brick Wall", "Bully Ball", "Cheat Code", "VPG Ready", "Baller" for Pro Clubs Weekly's 'Baller Builds' episodes), what it says ("Dog in the Middle", SamTapTap's description and words; "Interception Beast", "Box-to-Box", Leski's words and description; "Finesse", WhiteGamer7 keeps Finesse Shot+ 'for those low driven finesses', 9:35; "Pinged Pass", WhiteGamer7's Recycler+ for Pinged Pass+, 6:14; "Playmaker", AddictzAnt's 'the ultimate playmaker'; "Pure Defensive" shortened to "Defensive", SamTapTap's 'pure defensive center back build'), or what the video shows (height, a specialization such as Octopus, Hotshot, Athlete). No renamed video names a footballer as the model for its build (checked for 16 of the videos through their transcripts; SamTapTap's Disruptor says 'running around like N'Golo Kanté' as a comparison, Leski's Boss mentions the Capitano specialization 'inspired by Maldini'; neither is used). Four summaries that named the creator were reworded without the name (boss-whitegamer7-cb, maestro-leski-cam, maestro-leski-cdm, marauder-whitegamer7-level40); no claim changed. finisher-leski and maestro-leski had title "PLACEHOLDER" and now have titles; their summaries are still "PLACEHOLDER".

| File | Old title | New title |
| --- | --- | --- |
| `boss-addictzant-cb` | AddictzAnt's Boss | CB Boss build |
| `boss-leski-cb` | Leski's Boss | Brick Wall CB Boss build |
| `boss-proclubsweekly-dowse` | Pro Clubs Weekly's Boss | Baller Centre Back Boss build |
| `boss-samtaptap-cb` | SamTapTap's Boss | Defensive CB Boss build |
| `boss-whitegamer7-cb` | WhiteGamer7's Boss | Division Rivals CB Boss build |
| `creator-addictzant-cam` | AddictzAnt's Creator | Playmaker CAM Creator build |
| `creator-leski-cam` | Leski's Creator | Get Creative CAM Creator build |
| `creator-proclubsweekly-benny` | Pro Clubs Weekly's Creator | Baller CAM Creator build |
| `creator-samtaptap-cam` | SamTapTap's Creator | Behind the Striker Creator build |
| `creator-whitegamer7-cam` | WhiteGamer7's Creator | CAM Creator build |
| `disruptor-imbones-cm` | ImBones's Disruptor | CM/CDM Disruptor build |
| `disruptor-jcrowe98-cdm` | JCrowe98's Disruptor | Midfielder Disruptor build |
| `disruptor-leski-cdm` | Leski's Disruptor | Interception Beast Disruptor build |
| `disruptor-samtaptap-cdm` | SamTapTap's Disruptor | Dog in the Middle Disruptor build |
| `disruptor-whitegamer7-cdm` | WhiteGamer7's Disruptor | CDM Disruptor build |
| `finisher-leski` | PLACEHOLDER | Goated Striker Finisher build |
| `finisher-proclubsweekly-oshay` | Pro Clubs Weekly's Tall Finisher | Baller Striker Finisher build |
| `finisher-proclubsweekly-svvd` | Pro Clubs Weekly's Winger Finisher | Winger Finisher build |
| `finisher-proclubsweekly-zion` | Pro Clubs Weekly's Short Finisher | Short Striker Finisher build |
| `finisher-whitegamer7-striker` | WhiteGamer7's Finisher | Striker Finisher build |
| `maestro-leski-cam` | Leski's CAM Maestro | CAM Maestro build |
| `maestro-leski-cdm` | Leski's Deep-Lying Maestro | Deep-Lying Playmaker Maestro build |
| `maestro-leski` | PLACEHOLDER | Box-to-Box CM Maestro build |
| `maestro-proclubsweekly-honch` | Pro Clubs Weekly's Maestro | Baller CDM Maestro build |
| `maestro-proclubsweekly-ronski` | Pro Clubs Weekly's CAM Maestro | Baller CAM Maestro build |
| `maestro-whitegamer7-cdm` | WhiteGamer7's CDM Maestro | CDM Maestro build |
| `maestro-whitegamer7-cm` | WhiteGamer7's CM Maestro | CM Maestro build |
| `magician-bonfire5th-winger` | Bonfire5th's Winger Magician | Winger Magician build |
| `magician-jcrowe98` | JCrowe98's Magician | Hotshot Magician build |
| `magician-proclubsweekly-koko` | Pro Clubs Weekly's Magician | Striker Magician build |
| `magician-whitegamer7-cam` | WhiteGamer7's Magician | CAM Magician build |
| `magician-whitegamer7-striker` | WhiteGamer7's Striker Magician | Finesse Striker Magician build |
| `marauder-bonfire5th-fullback` | Bonfire5th's Marauder | Fullback Marauder build |
| `marauder-leski-fullback` | Leski's Marauder | Bully Ball Fullback Marauder build |
| `marauder-samtaptap-fullback` | SamTapTap's Marauder | Wide Mid Marauder build |
| `marauder-whitegamer7-fullback` | WhiteGamer7's Marauder | Athlete Fullback Marauder build |
| `marauder-whitegamer7-level40` | WhiteGamer7's Level 40 Marauder | Level 40 Fullback Marauder build |
| `progressor-bonfire5th-level40` | Bonfire5th's Level 40 Progressor | Level 40 CB Progressor build |
| `progressor-leski-cb` | Leski's CB Progressor | Meta CB Progressor build |
| `progressor-leski-cdm` | Leski's CDM Progressor | CDM Progressor build |
| `progressor-proclubsweekly-madbadharki` | Pro Clubs Weekly's Progressor | Centre Back Progressor build |
| `progressor-samtaptap-cdm` | SamTapTap's Progressor | CDM and CB Progressor build |
| `recycler-bonfire5th-cdm` | Bonfire5th's Recycler | CDM Recycler build |
| `recycler-leski-cdm` | Leski's Recycler | Defensive Beast CDM Recycler build |
| `recycler-proclubsweekly-turin` | Pro Clubs Weekly's Recycler | Baller CDM Recycler build |
| `recycler-samtaptap-cdm` | SamTapTap's Recycler | Holding Midfielder Recycler build |
| `recycler-whitegamer7-cdm` | WhiteGamer7's Recycler | Pinged Pass CDM Recycler build |
| `shot-stopper-proclubsweekly-jarradt23` | Pro Clubs Weekly's Shot Stopper | Octopus Shot Stopper build |
| `shot-stopper-starvision-restricted` | StarVision's Restricted Shot Stopper | Restricted Shot Stopper build |
| `shot-stopper-starvision-spider` | StarVision's Shot Stopper | All-Round Shot Stopper build |
| `spark-leski-striker` | Leski's Striker Spark | Cheat Code Striker Spark build |
| `spark-leski-winger` | Leski's Winger Spark | Meta Winger Spark build |
| `spark-samtaptap` | SamTapTap's Spark | Short Winger Spark build |
| `spark-whitegamer7-striker` | WhiteGamer7's Striker Spark | Striker Spark build |
| `spark-whitegamer7-winger` | WhiteGamer7's Spark | Winger Spark build |
| `sweeper-keeper-proclubsweekly-timmi` | Pro Clubs Weekly's Sweeper Keeper | Tall Sweeper Keeper build |
| `sweeper-keeper-starvision-allround` | StarVision's Sweeper Keeper | No Restrictions Sweeper Keeper build |
| `sweeper-keeper-starvision-restricted` | StarVision's Restricted Sweeper Keeper | VPG Ready Sweeper Keeper build |
| `target-leski-striker` | Leski's Target | Most Broken Target Striker build |
| `target-proclubsweekly-lawbawz` | Pro Clubs Weekly's Target | Baller Target Striker build |
| `target-proclubsweekly-marumbo` | Pro Clubs Weekly's Wide Target | Wide Midfielder Target build |
| `target-whitegamer7-tall` | WhiteGamer7's Tall Target | Tall Target Striker build |
| `target-whitegamer7-winger` | WhiteGamer7's Winger Target | Winger Target build |

## Player-inspired builds, 29 Nov

Builds a video models on a named footballer. Found by search (YouTube and the web, 29 Nov). One creator, AstuteExxy (https://www.youtube.com/@AstuteExxy), has a level 55 series "Level 55 <Archetype> Build (<Footballer>) … In Depth!" for 8 archetypes, each with chapters for height and weight, PlayStyle+, PlayStyles and a raw attribute screen captioned 'Attributes without H&W effect/boosts', shown again as 'Attributes a Final Time'. Each was read by Claude in Chrome (paused frames, the chapter list, YouTube's transcript panel); nothing was downloaded. cm and kg are never shown in his videos, so `heightCm` and `weightKg` are PLACEHOLDER (not converted). Titles are "<Footballer> <role, if he names one> <Archetype> build".

| Archetype | Footballer | Video | Date | Result |
| --- | --- | --- | --- | --- |
| boss | Virgil van Dijk | https://www.youtube.com/watch?v=ixBVnQAy9pY | 2026-11-21 | Used: `boss-astuteexxy-van-dijk`. Attributes 6:55 and 10:06; the Height and Weight panel lists Acceleration, Jumping and Sprint Speed one higher than the attribute screen, to check |
| maestro | Kevin De Bruyne | https://www.youtube.com/watch?v=gQTAArCUXRM | 2026-11-17 | Used: `maestro-astuteexxy-de-bruyne`. Attributes 3:33 and 6:14 |
| creator | Federico Valverde | https://www.youtube.com/watch?v=2E0-qQELfdo | 2026-10-31 | Used: `creator-astuteexxy-valverde` (Sniper). Attributes 6:50 and 10:10; positions CAM and ST from his 'pseudo striker … play cam', to check |
| finisher | Cristiano Ronaldo | https://www.youtube.com/watch?v=a449Z6SyfJk | 2026-11-13 | Used: `finisher-astuteexxy-ronaldo`. Attributes 7:15 and 10:16 |
| target | Erling Haaland | https://www.youtube.com/watch?v=Yf-jvqpt5Mo | 2026-11-08 | Used: `target-astuteexxy-haaland` (Runner). Attributes 5:58. Position never said or shown: ST from the archetype and Haaland, to check |
| magician | Dominik Szoboszlai | https://www.youtube.com/watch?v=_2_8uSGl8Os | 2026-11-25 | Used: `magician-astuteexxy-szoboszlai` (Hotshot). Attributes 5:29 and 8:03; Height and Weight panel Acceleration 93 vs 89 on the attribute screens, to check. Position never said or shown: CAM is a placeholder pick, to check |
| spark | Kylian Mbappé | https://www.youtube.com/watch?v=4DAB66tOcvY | 2026-11-29 | Used: `spark-astuteexxy-mbappe` (Spark+). Attributes 4:53 and 7:33; 'either winger or striker' (3:31) |
| marauder | Victor Osimhen | https://www.youtube.com/watch?v=zirhXxgDwmY | 2026-10-26 | Used: `marauder-astuteexxy-osimhen` (Speedster), a Marauder played at ST. Raw attributes 9:21 (the 6:14 overview is boosted and not used) |
| boss | ANIMAL (a player's gamertag) | https://www.youtube.com/watch?v=RFAilZw37SE (Virtual Pro Gaming) | 2026-11-05 | Not used: names a club player, not a footballer |
| shot-stopper, sweeper-keeper, progressor, disruptor, recycler | (none) | YouTube and web searches for Buffon, Neuer, Courtois, Alisson, Ederson, Casillas, Kanté, Rodri, Busquets, Vieira, Pirlo, Kroos, Makélélé, Van Dijk, Maldini, Ramos, Cafu, Roberto Carlos and others with 'fc 27 clubs build' | 29 Nov 2026 | No level 55 FC 27 video names a footballer for these. Bonfire5th's level 40 Disruptor short 'Roy Keane Inspired' (pOc319lFWNY) links to a full video that does not name him. AstuteExxy's Courtois Shot Stopper is FC 26 |
| (several) | Ronaldinho, Henry, Lamine Yamal, Roberto Carlos, Kroos, Mbappé | Sumo Gang FC, Zeuzz and AstuteExxy's level 30/40 videos | Sep-Nov 2026 | Not used: level 30 or 40, very short, or no attribute screen; AstuteExxy's level 55 videos are used instead where they exist |
| (do not use) | many | Pro Clubs HQ Meta (https://www.youtube.com/@proclubs_hq) 'Play Like X at Level 55' shorts | Nov 2026 | Not used: the competitor site's own builds (CLAUDE.md rule 9), summary text rather than an attribute screen | Two fill-ins are level 40 builds (marauder-whitegamer7-level40, progressor-bonfire5th-level40), marked Season 1, because no fifth level 55 video was found.

Held, not used (`docs/build-drafts-held/`, not counted above): `magician-samtaptap` (its video never names a position). `disruptor-jcrowe98-cdm` was held earlier on 29 Nov and moved back to `content/builds/` after a second look at its video (see the disruptor table).

## shot-stopper

| Creator | Video | Date | Result |
| --- | --- | --- | --- |
| Pro Clubs Weekly | https://www.youtube.com/watch?v=KRH2tveCgT4 | 2026-11-19 | Used: `shot-stopper-proclubsweekly-jarradt23` (level 55) |
| StarVision | https://www.youtube.com/watch?v=z_bTu7cqEqI | 2026-10-31 | Used: `shot-stopper-starvision-restricted` (level 55) |
| StarVision | https://www.youtube.com/watch?v=z_bTu7cqEqI | 2026-10-31 | Used: `shot-stopper-starvision-spider` (level 55) |
| StarVision | https://www.youtube.com/watch?v=u01yJjdgX1g | about 2026-09 | Not used: level 40 |

## sweeper-keeper

| Creator | Video | Date | Result |
| --- | --- | --- | --- |
| Pro Clubs Weekly | https://www.youtube.com/watch?v=ii5SQ0UIt4A | 2026-11-09 | Used: `sweeper-keeper-proclubsweekly-timmi` (level 55) |
| StarVision | https://www.youtube.com/watch?v=8ayxW3GKsWg | 2026-11-05 | Used: `sweeper-keeper-starvision-allround` (level 55) |
| StarVision | https://www.youtube.com/watch?v=8ayxW3GKsWg | 2026-11-05 | Used: `sweeper-keeper-starvision-restricted` (level 55) |
| (search) | YouTube 'fc 27 clubs goalkeeper build level 55', 'starvision fc27 keeper build' | 29 Nov 2026 | Only StarVision and Pro Clubs Weekly had level 55 keeper builds; StarVision's two videos each hold two builds (open and restricted), recorded separately |

## progressor

| Creator | Video | Date | Result |
| --- | --- | --- | --- |
| Bonfire5th | https://www.youtube.com/watch?v=I_HlmgZVhrY | 2026-10-07 | Used: `progressor-bonfire5th-level40` (level 40) |
| Leski | https://www.youtube.com/watch?v=_NoMWLjlqgg | 2026-11-22 | Used: `progressor-leski-cb` (level 55) |
| Leski | https://www.youtube.com/watch?v=XK3VEUFlGe0 | 2026-11-24 | Used: `progressor-leski-cdm` (level 55) |
| Pro Clubs Weekly | https://www.youtube.com/watch?v=VTjU8wQu7ug | 2026-11-16 | Used: `progressor-proclubsweekly-madbadharki` (level 55) |
| SamTapTap | https://www.youtube.com/watch?v=vnfwrwRrnTI | 2026-11-15 | Used: `progressor-samtaptap-cdm` (level 55) |
| Leski | https://www.youtube.com/watch?v=xBQzJF1yTVE and n8Cl3_6l7O4 (level 40 CDM videos) | Oct 2026 | Not used: level 40, and Leski's level 55 Progressor videos exist |
| SamTapTap | https://www.youtube.com/watch?v=U-zNBGYlM_A | about 2026-10 | Not opened: 'max level' at the level 40 cap; his level 55 Progressor is used |
| (search) | YouTube 'progressor build fc27 level 55', 'fc 27 clubs centre back progressor build' | 29 Nov 2026 | No other level 55 Progressor video found, so Bonfire5th's level 40 build fills the fifth slot |

## boss

| Creator | Video | Date | Result |
| --- | --- | --- | --- |
| AddictzAnt | https://www.youtube.com/watch?v=Ec1C6NHMT6E | 2026-11-05 | Used: `boss-addictzant-cb` (level 55) |
| Leski | https://www.youtube.com/watch?v=b5CkfpfN7b8 | 2026-10-25 | Used: `boss-leski-cb` (level 55) |
| Pro Clubs Weekly | https://www.youtube.com/watch?v=F2ohRX2mgnc | 2026-11-07 | Used: `boss-proclubsweekly-dowse` (level 55) |
| SamTapTap | https://www.youtube.com/watch?v=SG_KzdqSVcE | 2026-11-13 | Used: `boss-samtaptap-cb` (level 55) |
| WhiteGamer7 | https://www.youtube.com/watch?v=jzlOG_OIy90 | 2026-11-08 | Used: `boss-whitegamer7-cb` (level 55) |
| Virtual Pro Gaming | https://www.youtube.com/watch?v=RFAilZw37SE | 2026-11-05 | Not used: a Boss CB of a named player, seen only in thumbnails; target already met |
| Pro Clubs Weekly | https://www.youtube.com/watch?v=0U1OpUEdwkU | 2026-10-15 | Not used: level 40 |

## marauder

| Creator | Video | Date | Result |
| --- | --- | --- | --- |
| Bonfire5th | https://www.youtube.com/watch?v=KoAJXV5hL_c | 2026-11-03 | Used: `marauder-bonfire5th-fullback` (level 55) |
| Leski | https://www.youtube.com/watch?v=nYAJ16DZGto | 2026-11-20 | Used: `marauder-leski-fullback` (level 55) |
| SamTapTap | https://www.youtube.com/watch?v=yxVWOOV9_jc | 2026-11-18 | Used: `marauder-samtaptap-fullback` (level 55) |
| WhiteGamer7 | https://www.youtube.com/watch?v=kYZiUq2kpAQ | 2026-11-14 | Used: `marauder-whitegamer7-fullback` (level 55) |
| WhiteGamer7 | https://www.youtube.com/watch?v=Siq5HhEQfSw | 2026-10-13 | Used: `marauder-whitegamer7-level40` (level 40) |
| SamTapTap | https://www.youtube.com/watch?v=rGaJYTsSGEM | about 2026-09 | Not used: level 40 era; his level 55 Marauder is used |
| Jeskaa_Gaming | https://www.youtube.com/watch?v=7IiTNpu1f1U | about 2026-09 | Not used: level 40 |
| Leski | https://www.youtube.com/watch?v=pTKZ94yK_cE | 2026-10-10 | Not used: level 40 Marauder CB |
| Pro Clubs Weekly | https://www.youtube.com/watch?v=a03BnoPuHno | 2026-10-14 | Not used: level 40 full back |
| (search) | YouTube 'fc 27 clubs marauder build', 'fc 27 clubs fullback build level 55' | 29 Nov 2026 | Only four level 55 Marauder videos found (Leski, WhiteGamer7, SamTapTap, Bonfire5th), so WhiteGamer7's level 40 full back fills the fifth slot |

## disruptor

| Creator | Video | Date | Result |
| --- | --- | --- | --- |
| ImBones | https://www.youtube.com/watch?v=O3qtUbLdWKQ | 2026-10-27 | Used: `disruptor-imbones-cm` (level 55) |
| JCrowe98 | https://www.youtube.com/watch?v=EBsF-lhRLLo | 2026-11-23 | Used: `disruptor-jcrowe98-cdm` (level 55). Held earlier on 29 Nov (position and specialization had been inferred); re-opened the same day: he says CDM aloud (16:02), the PlayStyles tab shows the Intercept+ signature that only Disruptor+ gives, and he says why he picks Jockey and Intercept over Jockey and Bruiser (15:54); cm and kg set to PLACEHOLDER (only 6'2", 165 lbs shown) |
| Leski | https://www.youtube.com/watch?v=86Oo21_FRU0 | 2026-11-05 | Used: `disruptor-leski-cdm` (level 55) |
| SamTapTap | https://www.youtube.com/watch?v=pyjL4IzCBy4 | 2026-11-11 | Used: `disruptor-samtaptap-cdm` (level 55) |
| WhiteGamer7 | https://www.youtube.com/watch?v=kQbZbfdUKQo | 2026-11-12 | Used: `disruptor-whitegamer7-cdm` (level 55) |
| Jeskaa_Gaming | https://www.youtube.com/watch?v=BRqTFNEPyP4 | about 2026-10 | Not used: a levelling guide, not a finished level 55 build |
| ACEMAN GAMING | https://www.youtube.com/watch?v=bWeJGpyRW-A | about 2026-09 | Not used: level 40 era |
| AddictzAnt | https://www.youtube.com/watch?v=A8fIXvEgEKg | 2026-11-02 | Checked; not used: a '*LEVEL 55* BEST CM BUILD' that he says is a Maestro (transcript), not a Disruptor |
| SamTapTap | https://www.youtube.com/watch?v=XLfU-NiGzc8 | about 2026-09 | Not opened: 'MAX LEVEL' at the level 40 cap; his level 55 Disruptor is used |
| (search) | YouTube 'fc 27 clubs disruptor build level 55' | 29 Nov 2026 | No other level 55 Disruptor video from a creator not already used |

## recycler

| Creator | Video | Date | Result |
| --- | --- | --- | --- |
| Bonfire5th | https://www.youtube.com/watch?v=spVHkGyHzSQ | 2026-11-10 | Used: `recycler-bonfire5th-cdm` (level 55) |
| Leski | https://www.youtube.com/watch?v=AwNvyWVyfIY | 2026-11-17 | Used: `recycler-leski-cdm` (level 55) |
| Pro Clubs Weekly | https://www.youtube.com/watch?v=I9tnRXB3q_4 | 2026-11-24 | Used: `recycler-proclubsweekly-turin` (level 55) |
| SamTapTap | https://www.youtube.com/watch?v=xCqxJRFl7eM | 2026-11-03 | Used: `recycler-samtaptap-cdm` (level 55) |
| WhiteGamer7 | https://www.youtube.com/watch?v=kQbZbfdUKQo | 2026-11-12 | Used: `recycler-whitegamer7-cdm` (level 55) |

## maestro

| Creator | Video | Date | Result |
| --- | --- | --- | --- |
| Leski | https://www.youtube.com/watch?v=at1JkTUALGY | 2026-10-31 | Used: `maestro-leski-cam` (level 55) |
| Leski | https://www.youtube.com/watch?v=zaDYtQNo24o | 2026-10-30 | Used: `maestro-leski-cdm` (level 55) |
| Leski | https://www.youtube.com/watch?v=CBO8pC-XWGQ | 2026-10-29 | Used: `maestro-leski` (level 55) |
| Pro Clubs Weekly | https://www.youtube.com/watch?v=QyoEfssK4D8 | 2026-11-14 | Used: `maestro-proclubsweekly-honch` (level 55) |
| Pro Clubs Weekly | https://www.youtube.com/watch?v=1xBfYwqyMxw | 2026-11-20 | Used: `maestro-proclubsweekly-ronski` (level 55) |
| WhiteGamer7 | https://www.youtube.com/watch?v=kQbZbfdUKQo | 2026-11-12 | Used: `maestro-whitegamer7-cdm` (level 55) |
| WhiteGamer7 | https://www.youtube.com/watch?v=HgzKPR1Xjok | 2026-11-06 | Used: `maestro-whitegamer7-cm` (level 55) |
| Pro Clubs Weekly | https://www.youtube.com/watch?v=lIYyqKrPD6k | 2026-11-25 | Checked (Maestro, HarryKPD); not used: Maestro already over target, and the name overlay covers half the attribute screen at 0:27 |
| Pro Clubs Weekly | https://www.youtube.com/watch?v=LGZqX9qiDDo | 2026-11-12 | Checked archetype only (Maestro, Hughesy); not used: Maestro over target |
| JCrowe98 | https://www.youtube.com/watch?v=nkh8tLjFrAI | 2026-11-27 | Not opened: Maestro over target |

## creator

| Creator | Video | Date | Result |
| --- | --- | --- | --- |
| AddictzAnt | https://www.youtube.com/watch?v=93I5o2dilEk | 2026-10-31 | Used: `creator-addictzant-cam` (level 55) |
| Leski | https://www.youtube.com/watch?v=mrPYs0gshjg | 2026-11-18 | Used: `creator-leski-cam` (level 55) |
| Pro Clubs Weekly | https://www.youtube.com/watch?v=oDZC7051svA | 2026-11-11 | Used: `creator-proclubsweekly-benny` (level 55) |
| SamTapTap | https://www.youtube.com/watch?v=i3QxoZJpY2g | 2026-11-06 | Used: `creator-samtaptap-cam` (level 55) |
| WhiteGamer7 | https://www.youtube.com/watch?v=0RuZJC6bAWA | 2026-11-03 | Used: `creator-whitegamer7-cam` (level 55) |
| JCrowe98 | https://www.youtube.com/watch?v=7sEP4op39w8 | 2026-11-24 | Checked; not used: the attribute screens are shown only with Attribute Totals ON (facility boosts added), so raw values can't be read |

## spark

| Creator | Video | Date | Result |
| --- | --- | --- | --- |
| Leski | https://www.youtube.com/watch?v=_LJn9Ql36Zs | 2026-11-13 | Used: `spark-leski-striker` (level 55) |
| Leski | https://www.youtube.com/watch?v=UOTM2aJ1wlA | 2026-11-15 | Used: `spark-leski-winger` (level 55) |
| SamTapTap | https://www.youtube.com/watch?v=sCkWTMD-TrQ | 2026-10-29 | Used: `spark-samtaptap` (level 55) |
| WhiteGamer7 | https://www.youtube.com/watch?v=fNjzLM-6Xg8 | 2026-11-02 | Used: `spark-whitegamer7-striker` (level 55) |
| WhiteGamer7 | https://www.youtube.com/watch?v=aJLL3PgVN2U | 2026-11-04 | Used: `spark-whitegamer7-winger` (level 55) |
| JCrowe98 | https://www.youtube.com/watch?v=Xs04xokLHZU and VxPtY408idE | Nov 2026 | Not opened: target met |
| Jay Beast | https://www.youtube.com/watch?v=ZhikRMK5kYE | Nov 2026 | Not opened: target met |

## magician

| Creator | Video | Date | Result |
| --- | --- | --- | --- |
| Bonfire5th | https://www.youtube.com/watch?v=9R6mXMM_yik | 2026-10-28 | Used: `magician-bonfire5th-winger` (level 55) |
| Pro Clubs Weekly | https://www.youtube.com/watch?v=iwv-gh0bTPU | 2026-11-15 | Used: `magician-proclubsweekly-koko` (level 55) |
| SamTapTap | https://www.youtube.com/watch?v=0SKscBv0KR4 | 2026-10-23 | Held, not used: `docs/build-drafts-held/magician-samtaptap.json` (level 55). No position is named or shown: re-checked 29 Nov against the transcript, the description and the archetype card (1:46) |
| WhiteGamer7 | https://www.youtube.com/watch?v=0RuZJC6bAWA | 2026-11-03 | Used: `magician-whitegamer7-cam` (level 55) |
| WhiteGamer7 | https://www.youtube.com/watch?v=fNjzLM-6Xg8 | 2026-11-02 | Used: `magician-whitegamer7-striker` (level 55) |
| JCrowe98 | https://www.youtube.com/watch?v=mW8NIukb9Jg | 2026-11-16 | Used: `magician-jcrowe98` (level 55): base values shown with Attribute Totals OFF (2:57), positions said aloud (0:50) and in the description, Hotshot shown equipped (1:38) |
| JCrowe98 | https://www.youtube.com/watch?v=bWSuxS70B-4 | about 2026-11-01 | Not opened: his later breakdown of the same build (mW8NIukb9Jg) is used |
| KBDL Gaming | https://www.youtube.com/watch?v=KuRZXRI5tSk | 2026-11-27 | Not opened: target met |
| Sumo Gang FC | https://www.youtube.com/watch?v=Dl1kVAdYfI0 | about 2026-11-15 | Not opened: target met |
| Jay Beast | https://www.youtube.com/watch?v=0a_gFwDowI0 | Nov 2026 | Not opened: target met |

## finisher

| Creator | Video | Date | Result |
| --- | --- | --- | --- |
| Leski | https://www.youtube.com/watch?v=dnz3MWQwp3o | 2026-11-07 | Used: `finisher-leski` (level 55) |
| Pro Clubs Weekly | https://www.youtube.com/watch?v=63wVuXwJD7Y | 2026-11-27 | Used: `finisher-proclubsweekly-oshay` (level 55) |
| Pro Clubs Weekly | https://www.youtube.com/watch?v=iVLcVOAV7WA | 2026-11-23 | Used: `finisher-proclubsweekly-svvd` (level 55) |
| Pro Clubs Weekly | https://www.youtube.com/watch?v=ejE8T0QuZ3A | 2026-11-10 | Used: `finisher-proclubsweekly-zion` (level 55) |
| WhiteGamer7 | https://www.youtube.com/watch?v=fNjzLM-6Xg8 | 2026-11-02 | Used: `finisher-whitegamer7-striker` (level 55) |
| JCrowe98 | https://www.youtube.com/watch?v=2FgIycXv6gw and eoUx-y48YrQ | Nov 2026 | Not opened: target met |
| SamTapTap | https://www.youtube.com/watch?v=3oA10sHkF88 | Oct 2026 | Not opened: target met |
| AddictzAnt | https://www.youtube.com/watch?v=fZ-6J_xs24o | Oct 2026 | Not opened: target met |

## target

| Creator | Video | Date | Result |
| --- | --- | --- | --- |
| Leski | https://www.youtube.com/watch?v=SoigSc7OP-g | 2026-11-03 | Used: `target-leski-striker` (level 55) |
| Pro Clubs Weekly | https://www.youtube.com/watch?v=MAehv1mN3_g | 2026-11-13 | Used: `target-proclubsweekly-lawbawz` (level 55) |
| Pro Clubs Weekly | https://www.youtube.com/watch?v=MSEbCD5aavw | 2026-11-08 | Used: `target-proclubsweekly-marumbo` (level 55) |
| WhiteGamer7 | https://www.youtube.com/watch?v=Y-flGLBpHGE | 2026-11-15 | Used: `target-whitegamer7-tall` (level 55) |
| WhiteGamer7 | https://www.youtube.com/watch?v=aJLL3PgVN2U | 2026-11-04 | Used: `target-whitegamer7-winger` (level 55) |
| SamTapTap | https://www.youtube.com/watch?v=XFVtxwkvbdI | Nov 2026 | Not opened: target met |
| JCrowe98 | https://www.youtube.com/watch?v=rUpue4yHeMc | Nov 2026 | Not opened: target met |
| Jay Beast | https://www.youtube.com/watch?v=o1883JlaUrY | Nov 2026 | Not opened: target met |

## Channels checked for lists

- Leski, https://www.youtube.com/@LeskiGames/videos: 14 level 55 build videos (Oct-Nov 2026), all used except the two already in the repo; level 40 and FC 26 videos skipped.
- WhiteGamer7, https://www.youtube.com/@WhiteGamer7/videos: eight 'BEST ... BUILD FOR LVL 55' videos, all used (several hold two or three archetypes, each recorded); level 40, starter and FC 26 videos skipped except one level 40 full back used as a fill-in.
- Pro Clubs Weekly, https://www.youtube.com/@Proclubsweekly/videos: 16 'MAX LEVEL 55' Baller Builds; 14 used, 2 Maestro skipped (target met).
- SamTapTap, https://www.youtube.com/@SamTapTap/videos: 11 '*LEVEL 55* <Archetype>' videos; 8 used.
- Bonfire5th, https://www.youtube.com/@Bonfire5th/videos: 3 level 55 videos, all used, plus one level 40 Progressor.
- AddictzAnt, https://www.youtube.com/@AddictzAnt/videos: 7 level 55 videos; CAM and CB used.
- ImBones, https://www.youtube.com/@imbones/videos: 4 level 55 videos; CM/CDM used.
- JCrowe98, https://www.youtube.com/@JCrowe98/videos: 10 level 55 videos; the midfielder video's Disruptor section and the Magician breakdown (mW8NIukb9Jg) used.
- AstuteExxy, https://www.youtube.com/@AstuteExxy: 8 level 55 player-inspired videos (Van Dijk, De Bruyne, Valverde, Ronaldo, Haaland, Szoboszlai, Mbappé, Osimhen), all used; level 40 and FC 26 videos skipped.
- StarVision, https://www.youtube.com/@StarVisionGK: 2 level 55 GK videos, both used (two builds each).

## Spot check, 29 Nov

A second, independent read of three builds against their videos (Claude in Chrome, paused frames at full quality), field by field: all 29 attributes, Skill Moves and Weak Foot, height and weight, positions, specialization, Signature and regular PlayStyles.

| File | Video and timestamps | Result |
| --- | --- | --- |
| `maestro-whitegamer7-cdm` | https://www.youtube.com/watch?v=kQbZbfdUKQo: attributes 4:10 (Agility from 0:55), body 0:16 and 0:30, Specializations 0:40, PlayStyles 4:42-5:52 | No mismatch. 28 attributes at 4:10 and Agility 85 at 0:55 match; SM 2, WF 5; 6'0", 160 lbs; his caption shows 182cm and, at 0:30, 73kg, so the file's 73 kg is his own figure rather than only a conversion; Maestro+ locked, so no specialization; Signature Pinged Pass+ and Long Ball Pass+, regular Quick Step, Bruiser, Press Proven, Anticipate (each named on hover at 4:42, 5:00, 5:08, 5:20) |
| `recycler-leski-cdm` | https://www.youtube.com/watch?v=AwNvyWVyfIY: attributes 8:41, body 4:50, PlayStyles 6:02, description | No mismatch. All 29 attributes, SM 3, WF 4; 6'0" (182 cm), 143 lbs (65 kg), Acceleration Type Controlled; Signature Anticipate+ and Intercept+, regular Quick Step, Jockey, Tiki Taka, Pinged Pass; the description names the Thief specialization and the Recycler archetype |
| `finisher-proclubsweekly-zion` | https://www.youtube.com/watch?v=ejE8T0QuZ3A: attributes 0:26-0:30, body 0:17, PlayStyles 0:44, Specializations 0:50 | No mismatch. All 29 attributes (Tags: Key Attributes view), SM 5, WF 5; 5'5", 154 lbs, with the channel's caption '164cm 70kg'; all three specializations locked; Signature Low Driven Shot+ and First Touch+, regular Tiki Taka, Technical, Quick Step, Acrobatic. Note: at 0:33 the same screen with Tags: Facilities shows higher numbers on the facility-boosted attributes (Acceleration 94, Sprint Speed 91, Finishing 87, Reactions 93, Jumping 73, Strength 75, Stamina 82), from a different take (10/11 vs 7/11 Ready); the file keeps the 0:26-0:30 values |

No values were changed.

## Level 70 builds, Season 3 (7 Dec)

Season 3 raised the level cap to 70 (D-152). On 7 Dec 2026 Claude searched YouTube for level 70 build videos uploaded since 3 Dec (Leski and WhiteGamer7 first, then the other channels above, then smaller channels found by search). Each video was downloaded and read offline: frames at full size and a local transcript, both deleted afterwards. Every build's raw values add up to level 70's 1,869 AP at Pro Clubs HQ's prices (with any AP the creator left unspent). Published unchecked under D-66 and D-143; readers' notes are in `docs/build-notes.md`.

| Creator | Video | Date | Result |
| --- | --- | --- | --- |
| SamTapTap | https://www.youtube.com/watch?v=wRJg5lDRrPI | 2026-12-04 | Used: `magician-samtaptap-level-70` (added 4 Dec) |
| Nate (@naterod_05, 42 subscribers) | https://www.youtube.com/watch?v=-zLxI6nvJWw | 2026-12-04 | Used: `finisher-nate-level-70` |
| SamTapTap | https://www.youtube.com/watch?v=MlC7Q8CNtOo | 2026-12-05 | Used: `maestro-samtaptap-level-70` |
| Jeskaa_Gaming | https://www.youtube.com/watch?v=9NEwV8bMC7E | 2026-12-05 | Used: `maestro-jeskaa-rush-level-70` |
| Jeskaa_Gaming | https://www.youtube.com/watch?v=uas4XF_GYcw | 2026-12-05 | Used: `maestro-jeskaa-clubs-level-70` (body from his Rush video) |
| Leski | https://www.youtube.com/watch?v=7uYFjbkeQUg | 2026-12-06 | Used: `maestro-leski-cdm-level-70` |
| AddictzAnt | https://www.youtube.com/watch?v=Gmd0h4YCbyw | 2026-12-06 | Used: `magician-addictzant-winger-level-70` |
| ImBones | https://www.youtube.com/watch?v=BfDOBPJIjxA | 2026-12-06 | Used: `finisher-imbones-striker-level-70` |
| gbrfx69 (Portuguese) | https://www.youtube.com/watch?v=iiSZIklB95s | 2026-12-07 | Used: `creator-gbrfx69-cam-level-70` |
| Leski | https://www.youtube.com/watch?v=nFNeyz6-7Ok | 2026-12-03 | Skipped: news about the level 70 update, no build |
| Leski | https://www.youtube.com/watch?v=glayXgkQTrk | 2026-12-03 | Skipped: masteries, no build |
| WhiteGamer7 | https://www.youtube.com/watch?v=_bUJ1Fo4bEQ | 2026-12-03 | Skipped: reaches level 70 with 450 AP unspent, no build |
| WhiteGamer7 | https://www.youtube.com/watch?v=Fousz49grzg | 2026-12-06 | Skipped: bug report (archetypes locked, club coins missing), no build |
| WhiteGamer7 | https://www.youtube.com/watch?v=aKJVQjGCtvY | 2026-12-04 | Skipped: Season 3 objectives and store, no build |
| Sumo Gang FC | https://www.youtube.com/watch?v=a50CFWqCFCw | 2026-12-04 | Skipped: a level 55 build (card reads LVL 55, 1,419 AP) |

Not found by 7 Dec: a level 70 build video from WhiteGamer7, Bonfire5th, JCrowe98, AstuteExxy, StarVision or Pro Clubs Weekly. Videos uploaded before 3 Dec are level 55 or lower and were not used for level 70.

## Level 70 builds, Season 3 (8 Dec)

Ban found two more level 70 build videos on 8 Dec 2026 and Chime asked for them to be added. Claude downloaded each one and read it offline (frames at full size and, for the Short, a local transcript), then deleted the downloads. Both builds' raw values add up to exactly 1,869 AP at Pro Clubs HQ's prices. Published unchecked under D-66 and D-143; readers' notes, with what Claude corrected in Ban's first read, are in `docs/build-notes.md`.

| Creator | Video | Date | Result |
| --- | --- | --- | --- |
| MaDDuro GK (French, 176 subscribers) | https://www.youtube.com/watch?v=wBP2MHQdOyg | 2026-12-07 | Used: `sweeper-keeper-madduro-level-70`, the first level 70 keeper |
| AVITHDGAMER | https://www.youtube.com/shorts/Hb3JCkArTAE | 2026-12-06 | Used: `spark-avithdgamer-wide-level-70`, the first level 70 Spark |

## Level 70 builds, Season 3 (10 Dec)

Ban searched YouTube for new level 70 build videos on 10 Dec 2026, left out the 11 already added, and passed on two; Chime asked for them to be added. Claude downloaded each one and read it offline (frames at full size and a local transcript), then deleted the downloads. Leski's build spends all 1,869 AP; SamTapTap's spends 1,868 and leaves 1, as his screen shows. Published unchecked under D-66 and D-143; readers' notes, with what Claude corrected in Ban's first read, are in `docs/build-notes.md`.

| Creator | Video | Date | Result |
| --- | --- | --- | --- |
| Leski | https://www.youtube.com/watch?v=9hKHxgg0MIs | 2026-12-08 | Used: `finisher-leski-striker-level-70` |
| SamTapTap | https://www.youtube.com/watch?v=UI21DvFQPqo | 2026-12-08 | Used: `spark-samtaptap-winger-level-70` |

## Level 70 builds, Season 3 (11 Dec)

Chime asked on 11 Dec 2026 for new level 70 builds to be found and added. Claude searched YouTube for level 70 build videos uploaded since 8 Dec (the regular channels first, then smaller channels found by search), left out the 13 level 70 builds already added, downloaded each new one and read it offline (frames at full size and a local transcript), then deleted the downloads. Eight builds spend all 1,869 AP; Inform Kevin's spends 1,865 and leaves 4, as his screen shows. They are the first level 70 Target and Recycler builds. Published unchecked under D-66 and D-143; readers' notes are in `docs/build-notes.md`.

| Creator | Video | Date | Result |
| --- | --- | --- | --- |
| Leski | https://www.youtube.com/watch?v=EceTc57_qks | 2026-12-10 | Used: `spark-leski-winger-level-70` |
| SamTapTap | https://www.youtube.com/watch?v=3skN3OFO4YM | 2026-12-10 | Used: `finisher-samtaptap-striker-level-70` |
| AddictzAnt | https://www.youtube.com/watch?v=AsCGu3ezkwM | 2026-12-10 | Used: `finisher-addictzant-striker-level-70` |
| Inform Kevin (@InformKevin, 2,290 subscribers) | https://www.youtube.com/watch?v=erfYJDASP9w | 2026-12-10 | Used: `target-informkevin-striker-level-70` |
| AstuteExxy | https://www.youtube.com/watch?v=ZPoJtfgGM2w | 2026-12-08 | Used: `target-astuteexxy-striker-level-70` |
| DKzinhTV (Portuguese, 2,780 subscribers) | https://www.youtube.com/watch?v=Mmt8vxZ6GJo | 2026-12-10 | Used: `target-dkzinhtv-striker-level-70` (no narration, read from the screen) |
| Jeskaa_Gaming | https://www.youtube.com/watch?v=b90YnlNpaqg | 2026-12-08 | Used: `maestro-jeskaa-maestroplus-cam-level-70` |
| Jahz (@WRLDofJahz, 4,810 subscribers) | https://www.youtube.com/watch?v=XuShIt-Aing | 2026-12-09 | Used: `maestro-jahz-level-70` |
| Nate (@naterod_05) | https://www.youtube.com/watch?v=P_U2uxfQeX4 | 2026-12-10 | Used: `recycler-nate-cdm-level-70` |
| AddictzAnt | https://www.youtube.com/shorts/NAy0a3rTGnc | 2026-12-08 | Skipped: a 17-second Short of the winger build already added from Gmd0h4YCbyw |
| ImBones | https://www.youtube.com/watch?v=qbpii3y8QFQ | 2026-12-03 | Skipped: how to reach max level, no build |
| WhiteGamer7 | https://www.youtube.com/watch?v=TYas0FAHVVM | 2026-12-10 | Skipped: news, no build |
| WhiteGamer7 | https://www.youtube.com/watch?v=Qv1Wyuy4hWw | 2026-12-09 | Skipped: news (new archetypes, win streaks), no build |
| Bashi TV | https://www.youtube.com/watch?v=Fc_r8gjHcxM | 2026-10-03 | Skipped: "max level" from the level 55 era |
| DropYourMap | https://www.youtube.com/watch?v=n6y08fqLofQ | 2026-03-14 | Skipped: FC 26 |

Not found by 11 Dec: a new level 70 build video from WhiteGamer7, JCrowe98, KBDL, Pro Clubs Weekly or AVITHDGAMER. SamTapTap's September and October "max level" videos are level 55.

## Level 70 builds, Season 3 (21 Dec)

Chime asked on 20 Dec 2026 for this check to run every two days and merge on its own once checks pass. Claude searched YouTube on 21 Dec for level 70 build videos uploaded since 11 Dec (the regular channels first, then smaller channels found by search), left out the 22 level 70 builds already added, downloaded each new one and read it offline (frames at full size and a local transcript where YouTube's captions were blocked), then deleted the downloads. Level 70 is still the cap: WhiteGamer7 (14 Dec) and Nate (18 Dec) say it stays until Season 4 in January. Nineteen builds were added; 14 spend all 1,869 AP and five leave 1 to 3 AP, as their screens show. They are the first level 70 Boss, Progressor and Disruptor builds. Five more were read but held in `docs/build-drafts-held/` (see its README). Published unchecked under D-66 and D-143; readers' notes are in `docs/build-notes.md`.

| Creator | Video | Date | Result |
| --- | --- | --- | --- |
| Leski | https://www.youtube.com/watch?v=csvls1S6vvE | 2026-12-11 | Used: `creator-leski-cam-level-70` |
| Leski | https://www.youtube.com/watch?v=tUS3dV6w5es | 2026-12-13 | Used: `spark-leski-striker-level-70` |
| Leski | https://www.youtube.com/watch?v=ZvwkM2FJiyU | 2026-12-17 | Used: `maestro-leski-cam-level-70` |
| Leski | https://www.youtube.com/watch?v=xrBmYiS2Gyg | 2026-12-20 | Used: `recycler-leski-cdm-level-70` |
| SamTapTap | https://www.youtube.com/watch?v=v5EV1vmuFxg | 2026-12-13 | Used: `recycler-samtaptap-cdm-level-70` |
| SamTapTap | https://www.youtube.com/watch?v=ka_6RITeQkE | 2026-12-17 | Used: `disruptor-samtaptap-fullback-level-70` |
| SamTapTap | https://www.youtube.com/watch?v=4KCG1oBjL-k | 2026-12-20 | Used: `progressor-samtaptap-cdm-level-70` |
| AddictzAnt | https://www.youtube.com/watch?v=97sm6vjXc44 | 2026-12-13 | Used: `maestro-addictzant-cam-level-70` |
| AddictzAnt | https://www.youtube.com/watch?v=4oVKJy_9co4 | 2026-12-18 | Used: `spark-addictzant-winger-level-70` |
| Nate (@naterod_05) | https://www.youtube.com/watch?v=_4C1LX_1FYY | 2026-12-15 | Used: `creator-nate-cam-level-70` |
| Nate (@naterod_05) | https://www.youtube.com/watch?v=ChTgRJe6dU0 | 2026-12-17 | Used: `magician-nate-cam-level-70` |
| Nate (@naterod_05) | https://www.youtube.com/watch?v=DmgUyX3oaws | 2026-12-19 | Used: `boss-nate-cb-level-70` |
| WhiteGamer7 | https://www.youtube.com/watch?v=0Tixj-1XgC0 | 2026-12-16 | Used: `finisher-whitegamer7-striker-level-70` and `magician-whitegamer7-striker-level-70` (the level 70 parts only) |
| WhiteGamer7 | https://www.youtube.com/watch?v=4kaaalRZsUc | 2026-12-19 | Used: `boss-whitegamer7-cb-level-70` (the level 70 part only) |
| DKzinhTV | https://www.youtube.com/watch?v=4cEKf97FL7M | 2026-12-13 | Used: `magician-dkzinhtv-cam-level-70` |
| DKzinhTV | https://www.youtube.com/watch?v=Ag_ax1i99EE | 2026-12-18 | Used: `magician-dkzinhtv-winger-level-70` |
| DKzinhTV | https://www.youtube.com/watch?v=2LrbCE-Rw_Q | 2026-12-20 | Used: `finisher-dkzinhtv-striker-level-70` (no narration, read from the screen) |
| luckstriker78 (@luckstriker78, 188 subscribers) | https://www.youtube.com/watch?v=h3FnkFZy_uY | 2026-12-13 | Used: `target-luckstriker78-striker-level-70` |
| AstuteExxy | https://www.youtube.com/watch?v=dRv-VXVLcJY | 2026-12-14 | Held: `spark-astuteexxy-forward-level-70`, the values cost 1,867 AP and no AP left is shown or said |
| AstuteExxy | https://www.youtube.com/watch?v=Yi7jUn-TZmg | 2026-12-19 | Held: `creator-astuteexxy-cm-level-70`, the values cost 1,867 AP and no AP left is shown or said |
| Jeskaa_Gaming | https://www.youtube.com/watch?v=RSjkdSyb4Uo | 2026-12-16 | Held: `magician-jeskaa-rush-level-70`, a Rush build with no position named |
| Melikinho (@Melikinho, 1,620 subscribers, German) | https://www.youtube.com/watch?v=oicMcwrHf-Y | 2026-12-14 | Held: `finisher-melikinho-level-70`, no position said or shown |
| Blessupjalen (@Blessupjalen-, 13 subscribers) | https://www.youtube.com/watch?v=cr5roTsc-XY | 2026-12-15 | Held: `disruptor-blessupjalen-level-70`, no position named |
| AddictzAnt | https://www.youtube.com/shorts/NMMVj2hmwco | 2026-12-13 | Skipped: a 17-second Short of `finisher-addictzant-striker-level-70`, same values |
| BALKAN PROCLUBS (@Balkanproclubs, 617 subscribers) | https://www.youtube.com/watch?v=Em0HyG7pd8g | 2026-12-14 | Skipped: the same values as `spark-leski-striker-level-70`, shown as graphics with no game screen |
| BALKAN PROCLUBS | https://www.youtube.com/watch?v=-mEKQMJ6vd8 | 2026-12-17 | Skipped: the same values as `maestro-leski-cam-level-70`, shown as graphics with no game screen |
| Jay Beast (@JasonBeast7, 5,360 subscribers) | https://www.youtube.com/watch?v=fY9chihlymg | 2026-12-18 | Skipped: a level 66 build |
| Jay Beast | https://www.youtube.com/watch?v=9xuSHE-11KU | 2026-09-21 | Skipped: "level 70 max stats" from September, before level 70 was in the game |
| Jeskaa_Gaming | https://www.youtube.com/watch?v=m4KTaFQu7oE | 2026-12-18 | Skipped: a level 60 build |
| Railton - O LEBRON DO PRO (Portuguese, 689 subscribers) | https://www.youtube.com/watch?v=x1DUQYWSfns | 2026-12-08 | Skipped: uploaded before the 11 Dec check, outside this window; not read |
| Leski | https://www.youtube.com/watch?v=GUDPxyDSCbE | 2026-12-11 | Skipped: developer Q&A, no build |
| WhiteGamer7 | https://www.youtube.com/watch?v=f9r4_KRyQOo | 2026-12-14 | Skipped: news on levels and masteries, no build |
| WhiteGamer7 | https://www.youtube.com/watch?v=hVrumv_c5LA | 2026-12-15 | Skipped: news, no build |
| WhiteGamer7 | https://www.youtube.com/watch?v=pSNqmLyqHu4 | 2026-12-17 | Skipped: gameplay clip, no build |
| WhiteGamer7 | https://www.youtube.com/watch?v=-QqTSJERPMI | 2026-12-18 | Skipped: news on Seasons 4 and 5, no build |
| WhiteGamer7 | https://www.youtube.com/watch?v=6EwTCEObtkk | 2026-12-18 | Skipped: event news, no build |
| WhiteGamer7 | https://www.youtube.com/watch?v=zLTYFC3GkDc | 2026-12-20 | Skipped: tournament match, no build |
| Nate (@naterod_05) | https://www.youtube.com/watch?v=8P9fNBtq9vw | 2026-12-11 | Skipped: news, no build |
| Nate (@naterod_05) | https://www.youtube.com/watch?v=w9ajoWFGXDA | 2026-12-14 | Skipped: developer Q&A, no build |
| Nate (@naterod_05) | https://www.youtube.com/watch?v=Lxk_PqlTjFA | 2026-12-17 | Skipped: news, no build |
| Nate (@naterod_05) | https://www.youtube.com/watch?v=YTHzQqBvOsQ | 2026-12-18 | Skipped: promo news, no build |
| Nate (@naterod_05) | https://www.youtube.com/watch?v=GJnTfQkKFU4 | 2026-12-18 | Skipped: news and season roadmap, no build |
| Jeskaa_Gaming | https://www.youtube.com/watch?v=1ZltAp1JxCY | 2026-12-14 | Skipped: news, no build |
| Jeskaa_Gaming | https://www.youtube.com/watch?v=TneX3l-4VSk | 2026-12-15 | Skipped: glitch video, no build |
| Jeskaa_Gaming | https://www.youtube.com/watch?v=tvJimWSjJ6o | 2026-12-15 | Skipped: match video, no build |
| Jeskaa_Gaming | https://www.youtube.com/watch?v=MBwtcqeL9B4 | 2026-12-17 | Skipped: no build |
| Jeskaa_Gaming | https://www.youtube.com/watch?v=rKo4VsHXIfg | 2026-12-19 | Skipped: match video, no build |
| Jeskaa_Gaming | https://www.youtube.com/watch?v=MdjTvAmfuHs | 2026-12-20 | Skipped: no build |
| Jeskaa_Gaming | https://www.youtube.com/watch?v=cP9MSc6gjHs | 2026-12-20 | Skipped: match video, no build |
| JCrowe98 | https://www.youtube.com/watch?v=fQxhsmiu238 | 2026-12-11 | Skipped: PlayStyle+ tips, no build |
| JCrowe98 | https://www.youtube.com/watch?v=sAPv0XqZukw | 2026-12-17 | Skipped: AMP tips, no build |
| gbrfx69 | https://www.youtube.com/watch?v=MNdqzGn6UBo | 2026-12-11 | Skipped: stream highlights, no build |
| gbrfx69 | https://www.youtube.com/watch?v=p9LN-thfudA | 2026-12-20 | Skipped: stream highlights, no build |
| StarVision | https://www.youtube.com/watch?v=sbbDJ7RCub8 | 2026-12-15 | Skipped: goalkeeping tips, no build |

Not found by 21 Dec: a new build video from ImBones, Inform Kevin, Jahz, MaDDuro GK, AVITHDGAMER, Pro Clubs Weekly, Bonfire5th or KBDL.

## Level 70 builds, Season 3 (22 Dec)

Chime asked on 22 Dec 2026 for different current builds, a day after the last search, so this one went wider: the regular channels again, then new ones found with about 180 searches in about a dozen languages, hashtag pages and Shorts. Claude downloaded each candidate, read it offline from full-size frames and YouTube's own captions, and deleted the downloads. Level 70 is still the cap: videos of 22 Dec show MAX and 1,869 AP. Sixteen builds were added; nine spend all 1,869 AP and seven leave 1 to 4 AP, as their screens show. They include the first level 70 Shot Stopper and five creators new to the site. Four more were read but held in `docs/build-drafts-held/` (see its README). Published unchecked under D-66 and D-143; readers' notes are in `docs/build-notes.md`.

| Creator | Video | Date | Result |
| --- | --- | --- | --- |
| ISAC Gameplays (@ISACGameplays, 8,170 subscribers, Portuguese) | https://www.youtube.com/watch?v=pNDsdba2nzY | 2026-12-10 | Used: `shot-stopper-isac-gameplays-gk-level-70` |
| WhiteGamer7 | https://www.youtube.com/watch?v=EiR_WXzbUQw | 2026-12-22 | Used: `spark-whitegamer7-winger-level-70` and `magician-whitegamer7-winger-level-70` (the level 70 parts only) |
| WhiteGamer7 | https://www.youtube.com/watch?v=YGIXWbRuT-8 | 2026-12-21 | Used: `creator-whitegamer7-cam-level-70` and `maestro-whitegamer7-cam-level-70` (the level 70 parts only) |
| JCrowe98 | https://www.youtube.com/watch?v=RtyVQf9_uqk | 2026-12-22 | Used: `target-jcrowe98-striker-level-70`, `finisher-jcrowe98-striker-level-70`, `magician-jcrowe98-striker-level-70` and `spark-jcrowe98-striker-level-70` |
| Leski | https://www.youtube.com/watch?v=VmihL8beiEo | 2026-12-22 | Used: `maestro-leski-cm-level-70` |
| Leski | https://www.youtube.com/watch?v=G6xyz-_hrhI | 2026-12-21 | Used: `magician-leski-striker-level-70` |
| Bonfire5th | https://www.youtube.com/watch?v=GKf9RU-jzlI | 2026-12-22 | Used: `magician-bonfire5th-winger-level-70` |
| Melikinho (@Melikinho, 1,620 subscribers, German) | https://www.youtube.com/watch?v=cIL9wvVUrMI | 2026-12-12 | Used: `maestro-melikinho-cdm-level-70` |
| Ciege TV (@Ciege_TV, 2,260 subscribers) | https://www.youtube.com/watch?v=BBr9TfGyHN4 | 2026-12-08 | Used: `maestro-ciege-tv-cm-level-70` (a Short) |
| Aladdin Gamer (@aladdingamer11, 10,700 subscribers, Spanish) | https://www.youtube.com/watch?v=Ay7ZPYGoQoM | 2026-12-19 | Used: `spark-aladdin-gamer-winger-level-70` |
| Lil-brown (@Lil-brown111, 27 subscribers) | https://www.youtube.com/watch?v=jfLN9gOppng | 2026-12-11 | Used: `finisher-lil-brown-striker-level-70` (a Short) |
| AstuteExxy | https://www.youtube.com/watch?v=vgby24KbZow | 2026-12-22 | Held: `finisher-astuteexxy-striker-level-70`, the values cost 1,868 AP and no AP left is shown or said |
| Railton - O LEBRON DO PRO (@railtonazaga, Portuguese) | https://www.youtube.com/watch?v=x1DUQYWSfns | 2026-12-08 | Held: `boss-railton-cb-level-70`, height and weight never shown or said (listed as not read on 21 Dec) |
| SammyGaming (@Sammygaming1185, 3 subscribers) | https://www.youtube.com/watch?v=kTkIhQ0NV70 | 2026-12-17 | Held: `progressor-sammygaming-level-70`, no position said or shown |
| DACIAN BALLER (@dacianballer, 152 subscribers) | https://www.youtube.com/watch?v=QWkE_vnZZww | 2026-12-15 | Held: `finisher-dacian-baller-level-70`, no position said or shown |
| Bonfire5th | https://www.youtube.com/watch?v=JJIB1rWxN0U | 2026-12-22 | Skipped: a 17-second Short of `magician-bonfire5th-winger-level-70` |
| Tarotez (@Tarotez, 904 subscribers) | https://www.youtube.com/watch?v=cG9vz5rqMHk | 2026-12-22 | Skipped: the values are a graphic, no game screen |
| TuSaLGK (@tusalgk, 166 subscribers) | https://www.youtube.com/watch?v=hsPxTxfQ7fU | 2026-12-08 | Skipped: a level 70 Sweeper Keeper Short that shows the card and saves, never the values |
| TuSaLGK | https://www.youtube.com/watch?v=uxrjkOE5mdM | 2026-12-15 | Skipped: a level 70 Shot Stopper Short that shows the card and saves, never the values |
| TuSaLGK | https://www.youtube.com/watch?v=G-3BIjq_Fy0 | 2026-10-20 | Skipped: a level 40 build |
| Soy Cheko (@soyCheko-Lives, 22 subscribers, Spanish) | https://www.youtube.com/watch?v=_cMd42iEvEA | 2026-12-12 | Skipped: midfield advice over gameplay, no build screen |
| SammyGaming | https://www.youtube.com/watch?v=5C5YNHzbJhY | 2026-12-14 | Skipped: gameplay only |
| SammyGaming | https://www.youtube.com/watch?v=gfBsIIvc_HE https://www.youtube.com/watch?v=F_ckTQOQYeQ | not read | Skipped: level 60 builds |
| Jeskaa_Gaming | https://www.youtube.com/watch?v=g-5ukYfmfuI | 2026-12-13 | Skipped: level 55 and level 63 builds |
| Jeskaa_Gaming | https://www.youtube.com/watch?v=AMzW5mEBR7o | 2026-12-13 | Skipped: a level 60 build |
| Jeskaa_Gaming | https://www.youtube.com/watch?v=qcWPj0TKULA | 2026-12-08 | Skipped: a level 56 build |
| Jeskaa_Gaming | https://www.youtube.com/watch?v=6LDS_dm_kZI https://www.youtube.com/watch?v=d_1O8oK3XRc | 2026-12-22 | Skipped: match videos, no build |
| iizzyy (@iizzyyTV) | https://www.youtube.com/watch?v=1owZS6PuQNI | 2026-12-17 | Skipped: gameplay, no build screen |
| brudda (@brudda_) | https://www.youtube.com/watch?v=rC2UkRo1kK0 | 2026-12-06 | Skipped: gameplay clip, no build screen |
| brudda (@brudda_) | https://www.youtube.com/watch?v=6EG6NdnEY-s | 2026-12-22 | Skipped: PlayStyle clip, no build |
| luckstriker78 | https://www.youtube.com/watch?v=ng6hMWeEU-c | 2026-12-20 | Skipped: a Disruptor teaser; the full level 70 build is announced, not out yet |
| luckstriker78 | https://www.youtube.com/watch?v=SCkh5ieZpmU | 2026-12-14 | Skipped: a Short of `target-luckstriker78-striker-level-70` |
| luckstriker78 | https://www.youtube.com/watch?v=8sUzSHfhqto | 2026-12-08 | Skipped: a level 55 Creator, going by the channel's other uploads |
| Bombermazz9 (Italian) | https://www.youtube.com/watch?v=9DKXun6g5fQ | 2026-12-19 | Skipped: settings for an AI teammate, by its title; not opened |
| Bombermazz9 (Italian) | https://www.youtube.com/watch?v=HIMMZqdjgYk | 2026-12-12 | Skipped: settings for an AI teammate, by its title; not opened |
| Blessupjalen | https://www.youtube.com/watch?v=JR9pHXA0SCI | 2026-12-16 | Skipped: a level 55 build |
| TheTeeleE | https://www.youtube.com/watch?v=DKuLBhBNVbg | 2026-12-07 | Skipped: a level 45 build |
| JUNIOR7 3789 | https://www.youtube.com/watch?v=Zn1RPXBDpCs | 2026-12-22 | Skipped: a level 55 build |
| Lil-brown | https://www.youtube.com/watch?v=2VC8qEDhzuE | not read | Skipped: a level 55 build |
| Sumo Gang FC | https://www.youtube.com/watch?v=I-bZlD7aTk8 | 2026-12-16 | Skipped: a level 59 build |
| Sumo Gang FC | https://www.youtube.com/watch?v=6DctwYE2wxs https://www.youtube.com/watch?v=4EX6ohq1YFY https://www.youtube.com/watch?v=pNZbUj9ZriU | 2026-12-07 to 2026-12-18 | Skipped: gameplay clips by their titles; not opened |
| Virtual Pro Gaming (@VirtualProGaming) | https://www.youtube.com/watch?v=eNOYVEU_aq4 | 2026-12-02 | Skipped: a level 55 build |
| Virtual Pro Gaming (@VirtualProGaming) | https://www.youtube.com/watch?v=vjw3YYTkbFI https://www.youtube.com/watch?v=9Xs9FgxhB3I https://www.youtube.com/watch?v=36ca0QYo2hw | 2026-11-29 to 2026-12-01 | Skipped: from before level 70 |
| MaDDuro GK (second channel, @ProClubGKSaves) | https://www.youtube.com/watch?v=PiCK85gTxME | 2026-11-30 | Skipped: from before level 70 |
| Jahz | https://www.youtube.com/watch?v=GvLcjaJSf7g | 2026-11-28 | Skipped: from before level 70 |
| Leski | https://www.youtube.com/watch?v=qia87OWJb7c | 2026-12-01 | Skipped: from before level 70 |
| KevinGrillzHD | https://www.youtube.com/watch?v=wuzIwg9lkeo | 2026-11-25 | Skipped: from before level 70 |
| Sumo Gang FC | https://www.youtube.com/watch?v=WsW0Yq_l83s | 2026-11-30 | Skipped: from before level 70 |
| Leski | https://www.youtube.com/watch?v=J5dZjjrOjNk | about 2026-12-10 | Skipped: news on coming archetypes, no build; not opened |
| Taekkyon (Korean) | https://www.youtube.com/watch?v=qH5m7MKEg9g | 2026-12-17 | Skipped: a stream, by its title; not opened |
| CAPI | https://www.youtube.com/watch?v=h1vL4ewmnWs | 2026-12-22 | Skipped: a clip, by its title; not opened |
| Pro-mateur Gaming | https://www.youtube.com/watch?v=U9VVeA_TmHk | 2026-12-21 | Skipped: a clip, by its title; not opened |
| ClubsDNA (@clubsdna) | https://www.youtube.com/watch?v=SeqVbeG07c4 https://www.youtube.com/watch?v=sXPLBgwgT9M https://www.youtube.com/watch?v=zsFS2WcBWqo https://www.youtube.com/watch?v=M0KM7HqbNRc https://www.youtube.com/watch?v=fYv1Xy6m3po https://www.youtube.com/watch?v=deK32WOFvlg https://www.youtube.com/watch?v=3thicVrnZIA https://www.youtube.com/watch?v=hEtPCFprPSI https://www.youtube.com/watch?v=G3J9zlX5mWk https://www.youtube.com/watch?v=CS_srYYXILk https://www.youtube.com/watch?v=UHVMRojJfJI https://www.youtube.com/watch?v=mFesPsiC3Yg | 2026-12-16 to 2026-12-21, where read | Skipped: another build site's own channel (CLAUDE.md rule 9) |
| Pro Clubs HQ Meta (@proclubs_hq) | https://www.youtube.com/watch?v=dSFXASTPmaI https://www.youtube.com/watch?v=vrbVuRyLgRE https://www.youtube.com/watch?v=-OvptP59Pj8 https://www.youtube.com/watch?v=uBgc24Cy484 https://www.youtube.com/watch?v=ASDOqt--G7o https://www.youtube.com/watch?v=A7QV5jvG1Kw https://www.youtube.com/watch?v=bTk0Cn9gUwM https://www.youtube.com/watch?v=6-VzEGfNh-Y https://www.youtube.com/watch?v=F1afFj-MHNA https://www.youtube.com/watch?v=_FWBSyU7y6I https://www.youtube.com/watch?v=kJBZDbYNw44 https://www.youtube.com/watch?v=dXoTrTkOgyA https://www.youtube.com/watch?v=nxP-iU0iDJg https://www.youtube.com/watch?v=K4iEh0NJzaY https://www.youtube.com/watch?v=ztx8GTCwbkI https://www.youtube.com/watch?v=SR4DoveUvwc https://www.youtube.com/watch?v=ZBLD9HpGWNA https://www.youtube.com/watch?v=ij6y5zG4KC8 | 2026-12-03 to 2026-12-19, where read | Skipped: another build site's own channel (CLAUDE.md rule 9) |

Not found by 22 Dec: a new build video since the 21 Dec search from SamTapTap, AddictzAnt, Nate, gbrfx69, MaDDuro GK, ImBones, Inform Kevin, Jahz, DKzinhTV, AVITHDGAMER, StarVision, Pro Clubs Weekly, KBDL, Jay Beast or BALKAN PROCLUBS. The only level 70 Marauder builds found were on other build sites' own channels, so the site still has none.

## Level 70 builds, Season 3 (23 Dec)

The check that runs every two days, less than a day after the last search. The channels on its list came first, then 21 other channels already in this log, and 44 searches in more than a dozen languages, limited to videos of the last day and of the last week. Claude downloaded the two videos that show a new level 70 build, read them offline from full-size frames and YouTube's own captions, and deleted the downloads. Level 70 is still the cap: iizzyy's video of 22 Dec shows 'Maximum level reached' at 70 and spends all 1,869 AP. One build was added, from a creator new to the site; one more was read but is held in `docs/build-drafts-held/` (see its README). Published unchecked under D-66 and D-143; the readers' note is in `docs/build-notes.md`.

| Creator | Video | Date | Result |
| --- | --- | --- | --- |
| iizzyy (@iizzyyTV, 385 subscribers) | https://www.youtube.com/watch?v=KFynIKDBsEM | 2026-12-22 | Used: `magician-iizzyy-cam-level-70` (a Short) |
| Nemesis_Svn (@nemesis_svn, 9,520 subscribers, French) | https://www.youtube.com/watch?v=GgoazcCXVW0 | 2026-12-23 | Held: `maestro-nemesis-svn-cam-level-70`, the values cost 1,868 AP and no AP left is shown or said |
| GunchoZack (match streams, all titled 'CAM/ WINGER BUILD') | https://www.youtube.com/watch?v=NAWqfgE_sc0 https://www.youtube.com/watch?v=YfY_WlqSId4 https://www.youtube.com/watch?v=V6KOa8doAf4 https://www.youtube.com/watch?v=5evp3O2vCgc https://www.youtube.com/watch?v=ARxUH-v0C7k https://www.youtube.com/watch?v=RQab1FYjeQk https://www.youtube.com/watch?v=xjwgZqQV378 https://www.youtube.com/watch?v=HCBpWqN-qj0 https://www.youtube.com/watch?v=QVBpVLDSSzQ https://www.youtube.com/watch?v=0QS8TIezzfY https://www.youtube.com/watch?v=8L7QV0vehsw https://www.youtube.com/watch?v=b4JyfHByhtY https://www.youtube.com/watch?v=4RV0WPCPEKg https://www.youtube.com/watch?v=iULdi81PKQA https://www.youtube.com/watch?v=KGcPO36robs https://www.youtube.com/watch?v=ZgU0q4C7KUc https://www.youtube.com/watch?v=I4Nqh_zli3Q https://www.youtube.com/watch?v=uHgLDfx7p6A https://www.youtube.com/watch?v=2NwMeZvhicY https://www.youtube.com/watch?v=J_i5g-Ox0XQ https://www.youtube.com/watch?v=lNM1sssn5Ek | 2026-12-17 to 2026-12-23 | Skipped: 21 match streams; YouTube's preview frames of 20 of them show matches and menus, no build screen (none could be loaded for 5evp3O2vCgc); not opened |
| Symon22 (Italian) | https://www.youtube.com/watch?v=wAdX_QyLA7k | 2026-12-17 | Skipped: news on the level 70 update and the archetypes, no build |
| Pinti | https://www.youtube.com/watch?v=_WpniwNBt5Q | 2026-12-20 | Skipped: a goalkeeper stream; its preview frames show matches, no build screen; not opened |
| ANIME NERD | https://www.youtube.com/watch?v=CgWxX7h9lCU | 2026-12-17 | Skipped: a stream; its preview frames show matches, menus or card packs, no build screen; not opened |
| Reajean Gaming | https://www.youtube.com/watch?v=O_D62E7_JeU | 2026-12-20 | Skipped: a stream; its preview frames show matches, menus or card packs, no build screen; not opened |
| DACIAN BALLER (@dacianballer) | https://www.youtube.com/watch?v=59QnldeVyQA https://www.youtube.com/watch?v=h87L-7RMhcc https://www.youtube.com/watch?v=todUkT2d01M https://www.youtube.com/watch?v=dhKPPtfYTcw https://www.youtube.com/watch?v=z5UriKcLUmM | 2026-12-19 to 2026-12-23, where read | Skipped: gameplay clips, by their preview frames |
| AVITHDGAMER | https://www.youtube.com/watch?v=xcBwGGoASUM | 2026-12-03 | Skipped: a clip on the new level cap, no build |
| TuSaLGK (@tusalgk) | https://www.youtube.com/watch?v=g8b-K6Hgh20 | 2026-12-22 | Skipped: a goalkeeper Short of saves, never the values |
| TuSaLGK (@tusalgk) | https://www.youtube.com/watch?v=lvXUm6Qw1ps | 2026-11-17 | Skipped: from before level 70 |
| iizzyy (@iizzyyTV) | https://www.youtube.com/watch?v=dRm0RXwrQA8 https://www.youtube.com/watch?v=XTTC_6aAw8Q https://www.youtube.com/watch?v=BOXo-sgAlVc | not read | Skipped: gameplay Shorts, by their titles; not opened |
| TheTeeleE | https://www.youtube.com/watch?v=b0ZFNWzTFMc | 2026-12-20 | Skipped: a level 50 build |
| AstuteExxy | https://www.youtube.com/watch?v=19h17ScEfUs https://www.youtube.com/watch?v=YLqlmyr8dy0 https://www.youtube.com/watch?v=cM7z3mY3IpU https://www.youtube.com/watch?v=ylc5Hk2p3Wk | not read | Skipped: Shorts of level 55 builds |
| luckstriker78 | https://www.youtube.com/watch?v=_U8gCzY5qkE https://www.youtube.com/watch?v=aaMveY38GtU | not read | Skipped: Shorts of a level 55 build; the full level 70 Disruptor they announced has not been seen yet |
| Soy Cheko (@soyCheko-Lives, Spanish) | https://www.youtube.com/watch?v=_sJjCFQ1RmA https://www.youtube.com/watch?v=G0ukamhbCZQ https://www.youtube.com/watch?v=3hPUwxaPRxM https://www.youtube.com/watch?v=epEjhLMpIYI https://www.youtube.com/watch?v=VOm0BN4LNcI https://www.youtube.com/watch?v=iiMQw55z6to | 2026-12-20 to 2026-12-23 | Skipped: tips, highlights, matches and sound tests, by their titles; not opened |
| DKzinhTV | https://www.youtube.com/watch?v=zxSBKLKexFs https://www.youtube.com/watch?v=z2EC83A3jLY | 2026-12-22 to 2026-12-23 | Skipped: match streams, by their titles; not opened |
| MaDDuro GK | https://www.youtube.com/watch?v=ns9A53Hu0HE https://www.youtube.com/watch?v=Slhkghd2RBI https://www.youtube.com/watch?v=pQTMbTOpO5Y https://www.youtube.com/watch?v=IukYrSeeFxs | 2026-12-17 to 2026-12-23 | Skipped: goalkeeper match streams, by their titles; not opened |

Not found by 23 Dec: a new build video since the 22 Dec search from Leski, WhiteGamer7, SamTapTap, Jeskaa_Gaming, AddictzAnt, Nate, gbrfx69, MaDDuro GK, AstuteExxy, ImBones, Inform Kevin, Jahz, DKzinhTV, AVITHDGAMER, StarVision, Pro Clubs Weekly, JCrowe98 or Bonfire5th. The site still has no level 70 Marauder.

## Level 70 builds, Season 3 (25 Dec)

The check that runs every two days. The channels on its list came first, then 22 other channels already in this log, and 46 searches in more than a dozen languages, limited to videos of the last week and then of today, with 10 more or repeated ones. Five searches came back empty both times (Sweeper Keeper at level 70, one in Arabic, one in Dutch and two for wingers), so they say nothing about new videos. Claude downloaded the videos that show a new level 70 build, read them offline from full-size frames and YouTube's own captions, and deleted the downloads. Level 70 is still the cap: videos of 24 and 25 Dec show 'Maximum level reached' at 70. Eight builds were added, two of them from creators new to the site; nothing new is held. Six of them cost exactly 1,869 AP, and WhiteGamer7's two leave 4 and 2 AP over on screen. Published unchecked under D-66 and D-143; the readers' notes are in `docs/build-notes.md`.

| Creator | Video | Date | Result |
| --- | --- | --- | --- |
| Leski | https://www.youtube.com/watch?v=Qv9qjR9DHYg | 2026-12-25 | Used: `creator-leski-playmaker-cam-level-70` |
| Nate | https://www.youtube.com/watch?v=o4mHMVGfyPg | 2026-12-25 | Used: `spark-nate-winger-level-70` |
| Nate | https://www.youtube.com/watch?v=7uuSoXuW4us | 2026-12-24 | Used: `progressor-nate-cdm-level-70` |
| WhiteGamer7 | https://www.youtube.com/watch?v=COqr1lQ-PAI | 2026-12-25 | Used: `maestro-whitegamer7-cm-level-70` (its level 25 and 55 builds are not read) |
| WhiteGamer7 | https://www.youtube.com/watch?v=pmd2rN6rNfM | 2026-12-24 | Used: `target-whitegamer7-striker-level-70` (its level 25 and 55 builds are not read) |
| iizzyy (@iizzyyTV) | https://www.youtube.com/watch?v=rf6d6eMHnwc | 2026-12-24 | Used: `magician-iizzyy-striker-level-70` (a Short) |
| Rondo (@rondo.clubs1, 51,300 subscribers) | https://www.youtube.com/watch?v=zXdLW7h7lxw | 2026-12-24 | Used: `finisher-rondo-striker-level-70` |
| Jeffrays (@Jeffrays, 2,080 subscribers, French) | https://www.youtube.com/watch?v=Qea4EdpHLfA | 2026-12-24 | Used: `creator-jeffrays-cam-level-70` |
| Nemesis_Svn (@nemesis_svn, French) | https://www.youtube.com/watch?v=sO_ivObp8dk | 2026-12-24 | Skipped: a Short of the same build that is held as `maestro-nemesis-svn-cam-level-70`, with the same values; it doesn't show or say any AP left over either, so the draft stays held |
| Nate | https://www.youtube.com/watch?v=C4r1stSQvbY | 2026-12-24 | Skipped: gameplay with the Progressor above; its description points to the build video |
| KBDL Gaming | https://www.youtube.com/watch?v=tK0VwoR-2iU | 2026-12-20 | Skipped: news on masteries, no build |
| HeroldTaylor | https://www.youtube.com/watch?v=I7zgZ61Z2ds | 2026-12-24 | Skipped: match gameplay with an Mbappé build; its captions never name a height, a PlayStyle or an attribute; not opened |
| GunchoZack (match streams, all titled 'CAM/ WINGER BUILD') | https://www.youtube.com/watch?v=u4sUb8u6Uho https://www.youtube.com/watch?v=3-GnuhTOzPc https://www.youtube.com/watch?v=T4wPlr7Xgxg | 2026-12-24 to 2026-12-25 | Skipped: match streams; the preview frames of the first two show only matches; not opened |
| WhiteGamer7 | https://www.youtube.com/watch?v=RdT89CSr6v4 https://www.youtube.com/watch?v=SEBOkDpnzSo https://www.youtube.com/watch?v=3WIIZXd0i7w | 2026-12-22 to 2026-12-25 | Skipped: a tournament, a start from level 1 and a viewers' match stream, by their titles; not opened |
| DKzinhTV | https://www.youtube.com/watch?v=xFrlTOipR-Y https://www.youtube.com/watch?v=KHyoQiwhptQ | 2026-12-20 to 2026-12-25 | Skipped: match streams, by their titles; not opened |
| MaDDuro GK | https://www.youtube.com/watch?v=mWwLp1VcTQw | 2026-12-25 | Skipped: a goalkeeper match stream, by its title; not opened |
| JCrowe98 | https://www.youtube.com/watch?v=lH3kcX_1HEw | 2026-12-25 | Skipped: a best-of-2026 reel, by its title; not opened |
| ISAC Gameplays | https://www.youtube.com/watch?v=vTEjw89ndZ8 | 2026-12-24 | Skipped: career mode, by its title; not opened |
| Soy Cheko (@soyCheko-Lives, Spanish) | https://www.youtube.com/watch?v=XVlKKMhWnaM | 2026-12-25 | Skipped: matches, by its title; not opened |
| BossGamingSK | https://www.youtube.com/watch?v=YPn3rimYtG0 https://www.youtube.com/watch?v=jyYXVNKPwhg | 2026-12-24 | Skipped: viewers' match streams, by their titles; not opened |
| Against the Odds FC | https://www.youtube.com/watch?v=4cPjVNxri-4 | 2026-12-25 | Skipped: matches, by its title; not opened |
| 47th Monk Gaming | https://www.youtube.com/watch?v=bUxcaH6-LM0 | 2026-12-25 | Skipped: a playgrounds stream, by its title; not opened |
| Jorp Markez | https://www.youtube.com/watch?v=_xLE-x2sn3Y | 2026-12-25 | Skipped: a highlight reel, by its title; not opened |
| Bossman Gaming | https://www.youtube.com/watch?v=9rL6bCHztUg https://www.youtube.com/watch?v=WcgR0XePbVQ | 2026-12-22 to 2026-12-23 | Skipped: match streams, by their titles; not opened |
| BALKAN PROCLUBS | https://www.youtube.com/watch?v=tU50Q_lJwD4 | 2026-12-21 | Skipped: a tournament, by its title; not opened |
| Clubes pro - Caló català FC | https://www.youtube.com/watch?v=fIdBc1D6iTA | 2026-12-21 | Skipped: matches, by its title; not opened |
| FC BOTAT | https://www.youtube.com/watch?v=hZCaF63i9KY | 2026-12-25 | Skipped: a 10-second clip; not opened |
| Tass | https://www.youtube.com/watch?v=xdRdA6MQ2Mw | 2026-12-22 | Skipped: an attacking tutorial, by its title; not opened |
| luckstriker78 | https://www.youtube.com/watch?v=jcqa0aXRel0 | not read | Skipped: a level 55 build |
| AstuteExxy | https://www.youtube.com/watch?v=tNHgXG613l4 | not read | Skipped: a level 55 build |
| brudda | https://www.youtube.com/watch?v=gwMHqdiqrys | 2026-11-13 | Skipped: from before level 70 |
| SammyGaming | https://www.youtube.com/watch?v=r4PH_h23v1s | 2026-11-13 | Skipped: from before level 70 |
| TuSaLGK (@tusalgk) | https://www.youtube.com/watch?v=qjYtPoR7uIM | 2026-11-10 | Skipped: from before level 70 |
| Leski | https://www.youtube.com/watch?v=5LJNojD9xAc | 2026-08-27 | Skipped: on the Disruptor before the game's release |
| SamTapTap | https://www.youtube.com/watch?v=BSil1437JjE | 2026-08-26 | Skipped: on a new archetype before the game's release |

Not found by 25 Dec: a new build video since the 23 Dec search from SamTapTap, Jeskaa_Gaming, AddictzAnt, gbrfx69, MaDDuro GK, AstuteExxy, ImBones, Inform Kevin, Jahz, DKzinhTV, AVITHDGAMER, StarVision, Pro Clubs Weekly, JCrowe98 or Bonfire5th. The site still has no level 70 Marauder.

## Level 70 builds, Season 3 (27 Dec)

The check that runs every two days. The channels on its list came first, then 24 other channels already in this log, and 46 searches in more than a dozen languages, limited to videos of the last week and then of today. Four of the searches of the last week came back empty both times they were tried (one for wingers, Sweeper Keeper at level 70, one in Arabic and one in Dutch), so they say nothing about new videos. Claude downloaded the videos that show a new level 70 build, read them offline from full-size frames and YouTube's own captions, and deleted the downloads. Level 70 is still the cap: videos of 26 and 27 Dec show level MAX with 1,869 AP to spend or 0 left. Eight builds were added, one of them from a creator new to the site. Six of the eight cost exactly 1,869 AP, and WhiteGamer7's two leave 4 and 1 AP over on screen. The builds were read on 27 Dec but the run stopped before its pull request, so they went live on 29 Dec. Published unchecked under D-66 and D-143; the readers' notes are in `docs/build-notes.md`.

| Creator | Video | Date | Result |
| --- | --- | --- | --- |
| Leski | https://www.youtube.com/watch?v=UvXHMbojqj0 | 2026-12-26 | Used: `target-leski-striker-level-70` |
| Nate | https://www.youtube.com/watch?v=QBH-zlDaNnA | 2026-12-26 | Used: `maestro-nate-cm-level-70` |
| WhiteGamer7 | https://www.youtube.com/watch?v=coR90_a7lTI | 2026-12-27 | Used: `recycler-whitegamer7-cdm-level-70` and `progressor-whitegamer7-cdm-level-70` (its level 25 and 55 builds are not read) |
| Bonfire5th (@Bonfire5th, 518 subscribers) | https://www.youtube.com/watch?v=SvWAOuiPJDU | 2026-12-26 | Used: `marauder-bonfire5th-fullback-level-70` |
| luckstriker78 (@luckstriker78, 190 subscribers) | https://www.youtube.com/watch?v=IK0BsMYat5o | 2026-12-26 | Used: `disruptor-luckstriker78-cdm-level-70` |
| Nemesis_Svn (@nemesis_svn, 9,530 subscribers, French) | https://www.youtube.com/watch?v=QCNch_lJlTo | 2026-12-27 | Used: `finisher-nemesis-svn-striker-level-70` |
| DKzinhTV (@DkzinhTV, 2,800 subscribers, Portuguese) | https://www.youtube.com/watch?v=KC6sqg80i1I | 2026-12-26 | Used: `spark-dkzinhtv-striker-level-70`; the height and weight come from the creator's reply under the video, the position from the game's free-kick panel in the match clips |
| Jay Beast (@JasonBeast7, 5,360 subscribers) | https://www.youtube.com/watch?v=-43kHZ1U7Ns | 2026-12-26 | Skipped: titled level 70, but the player shown is level 67 and the values cost 1,769 AP |
| Rondo | https://www.youtube.com/watch?v=RoseQJPomoY | 2026-12-24 | Skipped: a 10-second Short of `finisher-rondo-striker-level-70`, with the same values |
| Bonfire5th | https://www.youtube.com/watch?v=QNlAjm7NQh0 | 2026-12-26 | Skipped: a 28-second Short of `marauder-bonfire5th-fullback-level-70`; its description links the full video |
| Nemesis_Svn | https://www.youtube.com/watch?v=t6vpZObS09A | not read | Skipped: a Short for channel members only, by its title the Finisher above; not opened |
| WhiteGamer7 | https://www.youtube.com/watch?v=6I99sxQpssY | 2026-12-25 | Skipped: talk and matches, by its title; not opened |
| WhiteGamer7 | https://www.youtube.com/watch?v=cZ9zhBoLB60 | not read | Skipped: talk and matches, by its title; not opened |
| Nate | https://www.youtube.com/watch?v=e7_4wNp1pIg | 2026-12-26 | Skipped: matches, by its title; not opened |
| Jeskaa_Gaming | https://www.youtube.com/watch?v=CR71UbNBepw | 2026-12-26 | Skipped: a Rush show, by its title; not opened |
| Jeffrays (French) | https://www.youtube.com/watch?v=ZiALwt89ID4 | 2026-12-26 | Skipped: a cup match, by its title; not opened |
| brudda | https://www.youtube.com/watch?v=0yjyogiernk | 2026-12-25 | Skipped: a Christmas stream, by its title; not opened |
| Soy Cheko (@soyCheko-Lives, Spanish) | https://www.youtube.com/watch?v=CEiqXJHWnDM https://www.youtube.com/watch?v=zb1thSychZs | 2026-12-26 to 2026-12-27 | Skipped: Ultimate Team and a reel of saves, by their titles; not opened |
| JaxStash | https://www.youtube.com/watch?v=ixJfAeiSuBw https://www.youtube.com/watch?v=pNLkYcVZZVk | 2026-12-23 to 2026-12-26 | Skipped: face tutorials, by their titles; not opened |
| Tactics2Glory | https://www.youtube.com/watch?v=XoLB8blKGNk https://www.youtube.com/watch?v=ayv1MUMZRUE | 2026-12-21 to 2026-12-27 | Skipped: face tutorials, by their titles; not opened |
| GunchoZack (match streams, all titled 'CAM/ WINGER BUILD') | https://www.youtube.com/watch?v=2PS8jYTMOQ4 https://www.youtube.com/watch?v=f3TYJa77PFc https://www.youtube.com/watch?v=k7es5zzdTrg https://www.youtube.com/watch?v=qWvTsgUcwUY https://www.youtube.com/watch?v=Dgh9DhnxjeE | 2026-12-26 to 2026-12-27 | Skipped: match streams; not opened |
| 47th Monk Gaming | https://www.youtube.com/watch?v=hd6y1PFehIk https://www.youtube.com/watch?v=xcwA-TjV2CM https://www.youtube.com/watch?v=erMSk6TVsNg https://www.youtube.com/watch?v=7rY784Cejp0 | 2026-12-20 to 2026-12-26 | Skipped: playgrounds streams, by their titles; not opened |
| SARZ Gaming | https://www.youtube.com/watch?v=pesEaqkn88A | 2026-12-26 | Skipped: a match stream, by its title; not opened |
| LegacyDadOfficial | https://www.youtube.com/watch?v=lCGL15CPS4w | 2026-12-20 | Skipped: a stream, by its title; not opened |
| ReFIFA | https://www.youtube.com/watch?v=jhFhP4EukYs https://www.youtube.com/watch?v=uaN8kF3pusY | 2026-12-26 to 2026-12-27 | Skipped: news on Title Update 4, by their titles; not opened |
| BossGamingSK | https://www.youtube.com/watch?v=Ic4qh9uKLE0 | 2026-12-26 | Skipped: a viewers' match stream, by its title; not opened |
| Thuganomics | https://www.youtube.com/watch?v=BKPcZG9kvAI | 2026-12-26 | Skipped: match gameplay, by its title; not opened |

Not found by 27 Dec: a new build video since the 25 Dec search from SamTapTap, Jeskaa_Gaming, AddictzAnt, gbrfx69, MaDDuro GK, AstuteExxy, ImBones, Inform Kevin, Jahz, AVITHDGAMER, StarVision, Pro Clubs Weekly or JCrowe98. The Marauder is the site's first at level 70, so every archetype now has at least one.

## Level 70 builds, Season 3 (29 Dec)

The check that runs every two days. The channels on its list came first, then 24 other channels already in this log, and 46 searches in more than a dozen languages, limited to videos of the last week and then of today. Six searches came back empty both times they were tried (this week's for wingers, one in Arabic and one in Dutch; today's for Recycler, for Disruptor and one in Korean), so they say nothing about new videos. Claude downloaded the videos that could show a new level 70 build, read them offline from full-size frames and YouTube's own captions, and deleted the downloads. Level 70 is still the cap: videos of 28 Dec show level MAX with 1,869 AP to spend or 0 left. Five builds were added, all from creators already on the site, and all five cost exactly 1,869 AP. Two more are held. Dates of videos that were not opened are the ones YouTube's lists give and can be a day or two off. Published unchecked under D-66 and D-143; the readers' notes are in `docs/build-notes.md`.

| Creator | Video | Date | Result |
| --- | --- | --- | --- |
| Leski | https://www.youtube.com/watch?v=co29P3DM5RI | 2026-12-28 | Used: `boss-leski-cdm-level-70` |
| WhiteGamer7 | https://www.youtube.com/watch?v=bddsZwEje40 | 2026-12-28 | Used: `marauder-whitegamer7-fullback-level-70` (its level 25 and 55 builds are not read) |
| Ciege TV (@Ciege_TV, 2,270 subscribers) | https://www.youtube.com/watch?v=gDulEx2OLOc | 2026-12-28 | Used: `recycler-ciege-tv-cdm-level-70` |
| iizzyy (@iizzyyTV, 388 subscribers) | https://www.youtube.com/watch?v=aICiTmifdPQ | 2026-12-27 | Used: `spark-iizzyy-striker-level-70` |
| Nemesis_Svn (@nemesis_svn, 9,550 subscribers, French) | https://www.youtube.com/watch?v=EsrXUaJgBSc | 2026-12-29 | Used: `spark-nemesis-svn-winger-level-70`, a public Short that goes through the whole build |
| Nemesis_Svn | https://www.youtube.com/watch?v=2MJMhNC2Uhg | 2026-12-29 | Skipped: the full video of the Spark above, for channel members only; not opened |
| AstuteExxy | https://www.youtube.com/watch?v=LgXZQLGiJ0w | 2026-12-27 | Held: `maestro-astuteexxy-de-bruyne-level-70`, the values cost 1,868 AP and no AP left is shown or said |
| TuSaLGK (@tusalgk, 173 subscribers) | https://www.youtube.com/watch?v=9G-oV-Waafc | 2026-12-27 | Held: `finisher-tusalgk-striker-level-70`, the PlayStyles screen is never shown |
| JCrowe98 | https://www.youtube.com/watch?v=GxQVOsQoUig | 2026-12-28 | Skipped: compares striker archetypes; its one build screen, a Boss, has the boosts on, with no raw values, Body tab or PlayStyles |
| DACIAN BALLER (@dacianballer, 156 subscribers) | https://www.youtube.com/watch?v=hk-J_MRN8mI https://www.youtube.com/watch?v=3AfInZvotwo https://www.youtube.com/watch?v=TEUPgWLYjrE | 2026-12-27 to 2026-12-29 | Skipped: Shorts of match clips with no build screen; one calls its Magician level 55 |
| SammyGaming (@Sammygaming1185, 3 subscribers) | https://www.youtube.com/watch?v=8kCY8m_0rEE | 2026-12-27 | Skipped: a Short of match clips with no build screen |
| Big Bio Gaming (@bigbiogaming, 64 subscribers) | https://www.youtube.com/watch?v=6ve81d7JI1M | 2026-12-28 | Skipped: goalkeeping tips over match clips; no build shown or named |
| Lucky G (@thegroundsfc; the channel was luckstriker78 until this week) | https://www.youtube.com/watch?v=09_pFkOGxzM | 2026-12-29 | Skipped: a 34-second Short of `disruptor-luckstriker78-cdm-level-70`, by its title and description; not opened |
| TuSaLGK | https://www.youtube.com/watch?v=7OO0TtECucU | 2026-12-27 | Skipped: a level 55 Shot Stopper, by its title; not opened |
| WhiteGamer7 | https://www.youtube.com/watch?v=F0yTluPVZ_0 | 2026-12-25 | Skipped: an 11v11 tournament stream, by its title; not opened |
| DKzinhTV (Portuguese) | https://www.youtube.com/watch?v=3jiedFvwvNc | 2026-12-29 | Skipped: a match stream, by its title; not opened |
| MaDDuro GK (French) | https://www.youtube.com/watch?v=nhLKHkycu6Q | 2026-12-29 | Skipped: a match stream, by its title; not opened |
| Jahz | https://www.youtube.com/watch?v=fHXXD2ZWlro https://www.youtube.com/watch?v=tQAlX6rsUmo | not read | Skipped: match clips, by their titles; not opened |
| Rondo (@rondo.clubs1) | https://www.youtube.com/watch?v=nQCYhQ12ATk https://www.youtube.com/watch?v=n8RDWfOLT4w | not read | Skipped: skill tips, by their titles; not opened |
| Bonfire5th | https://www.youtube.com/watch?v=7FSIaevO9ws https://www.youtube.com/watch?v=yJ30XDQ-3oI https://www.youtube.com/watch?v=NIRFhrXIsOA https://www.youtube.com/watch?v=YMmxZPY3u8k https://www.youtube.com/watch?v=LgI_0R5JSQg https://www.youtube.com/watch?v=nXIiqUcod20 | not read | Skipped: Ultimate Team Shorts, by their titles; not opened |
| Ciege TV | https://www.youtube.com/watch?v=9sg30WsA-xY https://www.youtube.com/watch?v=RTNsDWgCfmE | not read | Skipped: Ultimate Team Shorts, by their titles; not opened |
| ProClubGKSaves | https://www.youtube.com/watch?v=614PeIOkAdk https://www.youtube.com/watch?v=fsTzrGksrKM https://www.youtube.com/watch?v=sTMUFG0oEXE https://www.youtube.com/watch?v=BKCJtpLFGpo https://www.youtube.com/watch?v=hWmLtPBVtTk https://www.youtube.com/watch?v=UhO5MOBT0FQ | not read | Skipped: reels of saves, by their titles; not opened |
| GunchoZack (match streams, all titled 'CAM/WINGER BUILD') | https://www.youtube.com/watch?v=g0zi4RwfGAw https://www.youtube.com/watch?v=ClmDAM8SRH0 https://www.youtube.com/watch?v=hEbY0wohQ1I | 2026-12-28 to 2026-12-29 | Skipped: match streams; not opened |
| ReFIFA | https://www.youtube.com/watch?v=tqQ5ZsShBns | 2026-12-27 | Skipped: news on the title update, by its title; not opened |
| JaxStash | https://www.youtube.com/watch?v=P6GbpGTxqCs | 2026-12-29 | Skipped: a face tutorial, by its title; not opened |
| BossGamingSK | https://www.youtube.com/watch?v=N8TN9K4ymxU | 2026-12-28 | Skipped: a viewers' match stream, by its title; not opened |
| Scottish Mancave | https://www.youtube.com/watch?v=uaLfzIUyhaU | 2026-12-28 | Skipped: a match stream, by its title; not opened |
| TheNobleSteeb | https://www.youtube.com/watch?v=0O3VbqU4E8Q | 2026-12-28 | Skipped: a match stream, by its title; not opened |
| GAMING DADDY | https://www.youtube.com/watch?v=LvE9tIxVeYM | 2026-12-27 | Skipped: a match stream, by its title; not opened |
| Jayster | https://www.youtube.com/watch?v=6suEg6buKYc | 2026-12-24 | Skipped: a match stream, by its title; not opened |
| TheOfficialJJTV | https://www.youtube.com/watch?v=t5slNtgBXDo | 2026-12-24 | Skipped: a viewers' match stream, by its title; not opened |
| Dulks | https://www.youtube.com/watch?v=aoiplNJXHnM | 2026-12-23 | Skipped: a match stream, by its title; not opened |
| Gungnir FC | https://www.youtube.com/watch?v=f5L0ovOCLMM https://www.youtube.com/watch?v=jKDRBWGLo0E | 2026-12-24 to 2026-12-25 | Skipped: club training, by their titles; not opened |

Not found by 29 Dec: a new build video since the 27 Dec search from SamTapTap, Jeskaa_Gaming, AddictzAnt, Nate, gbrfx69, MaDDuro GK, ImBones, Inform Kevin, Jahz, DKzinhTV, AVITHDGAMER, StarVision, Pro Clubs Weekly, JCrowe98 or Bonfire5th. The Boss is the site's first for midfield. luckstriker78's channel is now called Lucky G (@thegroundsfc, the same channel); the two builds here still credit luckstriker78, and their links go to the videos, so they keep working.

## Level 70 builds, Season 3 (31 Dec)

The check that runs every two days. The channels on its list came first, then 25 other channels already in this log, and 46 searches in more than a dozen languages, limited to videos of the last week and then of today. Eighteen searches came back empty both times they were tried (this week's for wingers and one in Arabic; today's for strikers, holding midfielders, wingers, full-backs, the Finisher, Maestro, Recycler, Disruptor, Marauder and Sweeper Keeper, and in Portuguese, Arabic, Polish, Dutch and Japanese), so they say nothing about new videos. Claude downloaded the videos that could show a new level 70 build, read them offline from full-size frames and YouTube's own captions, and deleted the downloads. Match streams and the listed channels' other videos were looked through with YouTube's own preview pictures, one every 10 seconds or so, and only parts with a build screen were downloaded; two of the seven builds come from streams. Level 70 is still the cap: videos of 29 to 31 Dec show level MAX. Seven builds were added: five cost exactly 1,869 AP, iizzyy's costs 1,868 with the last AP shown unspent, and HeroldTaylor's costs 1,848 with 21 AP shown unspent. JCLopez and HeroldTaylor are new creators here. One more build is held. Dates of videos that were not opened are the ones YouTube's lists give and can be a day or two off. Published unchecked under D-66 and D-143; the readers' notes are in `docs/build-notes.md`.

| Creator | Video | Date | Result |
| --- | --- | --- | --- |
| Leski | https://www.youtube.com/watch?v=Fh5NT0Y1MdI | 2026-12-29 | Used: `magician-leski-cam-level-70` |
| Leski | https://www.youtube.com/watch?v=6vv7ge1HBFc | 2026-12-30 | Used: `boss-leski-cb-level-70` |
| Aladdin Gamer (@aladdingamer11, 10,700 subscribers, Spanish) | https://www.youtube.com/watch?v=3Uqag4eHtOs | 2026-12-29 | Used: `spark-aladdin-gamer-cam-level-70` |
| iizzyy (@iizzyyTV, 388 subscribers) | https://www.youtube.com/watch?v=R8BIE9_Iq94 | 2026-12-29 | Used: `spark-iizzyy-pure-striker-level-70`, a Short |
| JCLopez (@jclopez22, 13 subscribers) | https://www.youtube.com/watch?v=7uflG3eR388 | 2026-12-29 | Used: `finisher-jclopez-striker-level-70` |
| HeroldTaylor (@Heroldtaylor, 4,390 subscribers) | https://www.youtube.com/watch?v=GuF5L6svbs8 | 2026-12-31 | Used: `finisher-heroldtaylor-striker-level-70`, the last form of a build the creator changes through a stream of 3 hours 49 minutes (read at 0:51, 2:40 to 2:42 and 3:04 to 3:05, in hours and minutes) |
| MaDDuro GK (@ProClubGKSaves, 216 subscribers, French) | https://www.youtube.com/watch?v=tlRrZ8QL_nE | 2026-12-30 | Used: `shot-stopper-madduro-gk-level-70`, shown before the first match of a stream of 2 hours 16 minutes (read at 7:20 to 8:20, 9:20 to 15:10 and 21:20 to 23:20) |
| Jeskaa_Gaming | https://www.youtube.com/watch?v=h4mE2s6Dbag | 2026-12-29 | Held: `spark-jeskaa-rush-level-70`, a Rush build; the height and weight are never shown and no position is named |
| Lucky G (@thegroundsfc) | https://www.youtube.com/watch?v=nfQFEomY9DQ | 2026-12-30 | Skipped: a 39-second Short of `target-luckstriker78-striker-level-70`, with the same 29 values |
| Jeffrays (@Jeffrays, 2,090 subscribers, French) | https://www.youtube.com/watch?v=l-fsOgHn-Kw | 2026-12-08 | Skipped: a level 55 Magician |
| Jeffrays | https://www.youtube.com/watch?v=79d3L4l5rWg | 2026-12-30 | Skipped: a mid-season review; its captions, read in full, give no build |
| Nemesis_Svn (@nemesis_svn, French) | https://www.youtube.com/watch?v=iyvBRF3fvjQ | 2026-11-11 | Skipped: from before level 70 |
| Zeuzz (@ZeuzzX, 6,120 subscribers, Spanish) | https://www.youtube.com/watch?v=hcXha_8NJo4 | 2026-12-30 | Skipped: a ranking of PlayStyles+; its captions, read in full, give no build |
| ParallelRock (@PARALLELROCK, 19 subscribers, Portuguese) | https://www.youtube.com/watch?v=bPGo2YqzVHA | 2026-12-31 | Skipped: advice on PlayStyles and archetypes; its captions, read in full, give no build |
| DKzinhTV (Portuguese) | https://www.youtube.com/watch?v=Y8HNa18nSGY | 2026-12-30 | Skipped: a match stream with no complete level 70 build: a Creator (the archetype) that reaches level 70 in it shows its attributes but not its height and weight, and the Maestro shown at the end is level 55 |
| Melikinho (@Melikinho, 1,620 subscribers, German) | https://www.youtube.com/watch?v=CbcHe7VFHpM | 2026-12-25 | Skipped: a match stream with no complete level 70 build: a level 70 Maestro's attributes are on screen for under a minute without height or weight, and the build whose body is shown is a Target at level 59 to 62 |
| GunchoZack (streams, all titled 'CAM/ WINGER BUILD') | https://www.youtube.com/watch?v=0hm6kttIlUY https://www.youtube.com/watch?v=itmVU_Vdst4 https://www.youtube.com/watch?v=DjYrEq_7j7E https://www.youtube.com/watch?v=23LoSJ4EsCc | 2026-12-24 to 2026-12-31 | Skipped: match streams; their preview pictures show no build screen |
| gbrfx69 (Portuguese) | https://www.youtube.com/watch?v=ZBfRImheEO8 | 2026-12-30 | Skipped: 17 minutes of match highlights; the preview pictures show no build screen |
| WhiteGamer7 | https://www.youtube.com/watch?v=KPdwBPvX7XA | 2026-12-30 | Skipped: an opinion on a game mode; the preview pictures show the creator's Finisher, Recycler and Boss at level MAX for some seconds each, never the height or weight, and level 70 builds of all three from this creator are here already |
| WhiteGamer7 | https://www.youtube.com/watch?v=203ANeDVTMM | 2026-12-29 | Skipped: an opinion on a game mode; the preview pictures show no attribute screen |
| Jeskaa_Gaming | https://www.youtube.com/watch?v=vrSOsGYGDms https://www.youtube.com/watch?v=y2UkV1xygp0 | 2026-12-29 to 2026-12-31 | Skipped: Grounds bugs and a Rush match; the preview pictures show no build screen |
| Inform Kevin | https://www.youtube.com/watch?v=tORA9wmANAM | 2026-12-30 | Skipped: tournament matches; the preview pictures show no build screen |
| Nemesis_Svn | https://www.youtube.com/watch?v=D36BpBzAv0o | 2026-12-31 | Skipped: a level 70 Boss centre-back, for channel members only, and no public Short of it found; not opened |
| Nemesis_Svn | https://www.youtube.com/watch?v=nBrfPWN6_z4 | not read | Skipped: a level 55 CDM Short, by its title; not opened |
| Jeffrays | https://www.youtube.com/watch?v=TCBU9TjrNFM | not read | Skipped: a level 55 Short, by its title; not opened |
| GunchoZack | https://www.youtube.com/watch?v=1E4-QM_KF3Y https://www.youtube.com/watch?v=8GEy1ynMjwg | 2026-12-31 | Skipped: streams that had just ended, with no preview pictures yet; not opened |
| Lil-brown | https://www.youtube.com/watch?v=RYYeiHe6YJc | 2026-12-31 | Skipped: Ultimate Team, by its title; not opened |
| Soy Cheko (@soyCheko-Lives, Spanish) | https://www.youtube.com/watch?v=JgbCO1I2N9c | 2026-12-29 | Skipped: the week's best moments, by its title; not opened |
| Blue Devil SCx | https://www.youtube.com/watch?v=C_5kvQExgtk | 2026-12-30 | Skipped: club highlights, by its title; not opened |
| Flanes FC | https://www.youtube.com/watch?v=iaP2DSkcatM | 2026-12-31 | Skipped: a 13-second goal clip; not opened |
| CodeName Max | https://www.youtube.com/watch?v=wRHXEV-3V-w https://www.youtube.com/watch?v=2rQ-yjjO8ck | 2026-12-30 to 2026-12-31 | Skipped: face tutorials, by their titles; not opened |
| JaxStash | https://www.youtube.com/watch?v=ZiIsFALfl0Y https://www.youtube.com/watch?v=PV8dS3dFouE https://www.youtube.com/watch?v=fR-DUFtRXqU | 2026-12-29 to 2026-12-31 | Skipped: a face tutorial and face scans for 2K, by their titles; not opened |
| ReFIFA | https://www.youtube.com/watch?v=Ep21-llRgb0 https://www.youtube.com/watch?v=Ej9vi9b8ycg | 2026-12-31 | Skipped: news and real faces, by their titles; not opened |

Not found by 31 Dec: a new build video since the 29 Dec search from WhiteGamer7, SamTapTap, AddictzAnt, Nate, gbrfx69, AstuteExxy, ImBones, Inform Kevin, Jahz, DKzinhTV, AVITHDGAMER, StarVision, Pro Clubs Weekly, JCrowe98 or Bonfire5th.
