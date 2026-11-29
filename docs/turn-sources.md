# Face turn stand-ins: sources

Preview-only turntable frames cut from creators' FC 27 tutorials (O-23, decided in D-123). Five faces turn on the preview, each credited "360° turn from <channel>'s video" with its `turn.source` in the face file (docs/FORMAT.md §Face recipe); Donald Trump's frames are kept in `assets/turns/donald-trump/turn/`, outside `public/`, so they are not served at all, until a kind fits him (D-123, D-124). Each face's frames sit in `public/sample/faces/<slug>/turn/` (`01.webp` to `36.webp`, 640 × 800, 10° apart, front first), with a `source.json` beside them that holds the same facts as this table.

**For agents:** when you record a face's recipe, read it from the exact video listed here, so the values match the frames. Don't take values from another video of the same person, and never invent one.

| Face | Slug | Video | Channel | Turn in the video | Frames | Note |
| --- | --- | --- | --- | --- | --- | --- |
| Neymar Jr (Mohawk) | `neymar-jr-mohawk` | [UOrV95yMy50](https://www.youtube.com/watch?v=UOrV95yMy50) | CodeName Max | 11:39.4 to 11:42.5 | `public/sample/faces/neymar-jr-mohawk/turn/` | The turn in the first seconds has a Subscribe button over the face, so the clean turn at the end was used. |
| LeBron James | `lebron-james` | [aJez-2ttA3I](https://www.youtube.com/watch?v=aJez-2ttA3I) | JaxStash | 0:13.0 to 0:16.7 | `public/sample/faces/lebron-james/turn/` | Not the video the draft face file credits (CodeName Max, eV2G-DOTAQI). Recipe values must come from this JaxStash video so they match these frames. |
| Donald Trump | `donald-trump` | [R-8g1wtmXMg](https://www.youtube.com/watch?v=R-8g1wtmXMg) | CodeName Max | 11:54.5 to 11:57.8 | `assets/turns/donald-trump/turn/` (not served, D-124) | Taken from the turn where the mouth is closed, not the open-teeth one before it. |
| Zinedine Zidane | `zinedine-zidane` | [LlCyI-Fqpr0](https://www.youtube.com/watch?v=LlCyI-Fqpr0) | CodeName Max | 11:33.5 to 11:37.0 | `public/sample/faces/zinedine-zidane/turn/` |  |
| Michael Olise | `michael-olise` | [s1KBQuNvRJc](https://www.youtube.com/watch?v=s1KBQuNvRJc) | CodeName Max | 11:14.6 to 11:18.2 | `public/sample/faces/michael-olise/turn/` | The ponytail runs past the frame edge on the side views. |
| Lamine Yamal | `lamine-yamal` | [IYBrT2yBauQ](https://www.youtube.com/watch?v=IYBrT2yBauQ) | CodeName Max | 11:53.6 to 11:57.1 | `public/sample/faces/lamine-yamal/turn/` | The video the draft face file already credits. Sharon prefers FC Face Crafter's face (25iyBxhD0Qo), but that video never turns to the back, so no full turn exists for it yet. |

**Chime's own turns (D-131).** 2008 Ronaldo and Michael Jackson turn with clips Chime recorded on their console (29 Nov), not a creator's video, so they live under `public/faces/<slug>/turn/` (72 frames) with no `source`. From each clip one full turn was used (Ronaldo 7.02–10.16 s, Michael Jackson 1.50–4.64 s of the files Chime sent); the frames are spaced by how far the head moved, the game's level bar (top) is cut and the backdrop continued, and the Customize button (bottom right) is filled from the shirt around it.

**Framing (D-126).** Every turn is cut to the library's framing: the eyes centred at x 234, y 270 of a 468 × 576 picture, about 120 px apart (as on 2008 Ronaldo, Lamine Yamal and Michael Jackson), measured with macOS Vision on the front frame. One crop per face is applied to all 36 frames, saved at 520 × 640, so the head turns in place and frame 01 is the picture. LeBron's turn starts on the video's front view (its frame 36), and the backdrop above his head is extended from the backdrop's own colours because the video crops the top of his head.

Not included: half turns (one profile to the other). Chime asked for full turns only (27 Nov), so Ronaldinho and the FC Face Crafter Lamine need another video or our own recording.
