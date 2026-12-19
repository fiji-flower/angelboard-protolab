# AngelMech // An Ordinary Tuesday

**Disc 01 · Build 0.002 RC22B · NACREVOID Interactive / Petal Lucent**

An ordinary evening with Fiji. The player can walk the coastal alley, visit Sticky Ghosts Arcade, spend time in its listening lounge, look out over the ocean, or turn a small collectible over to see who made it.

# RC22B · The Color of Coming Home

Extract into a new folder and open index.html. Use a separate browser profile or local port to preserve your prior playtest save. RC22A geometry-preview saves made inside the glasshouse can still exit either door. Walk back to the landing for first contact.

## Route
Walk east across the gold seam. Turn south at the tide head and approach the east half of the landing. Greet the mint glow with E. Explore any of the three topics, choose Watch the traveling light, and inspect the low mint display at the shoreline. Q cycles overlapping prompts. All prior arcade milestones are independent.

## Dance
Say yes to start, or decline and keep walking after the fragment. Space or tap the diamond as each note meets the center mark. In reduced motion the current target fills in place. Each 16.5-second round has four three-note phrases. Nine of twelve hits with up to three stray taps wins a round. The timing window is ±180 ms. E or Escape interrupts without losing a win. After three misses across completed rounds you can keep dancing or move on. Wins persist across visits. A second win grants one Unidentified Meridian Crystal. On interruption a pending receipt is available by talking to her again. The pink glass always stays with her.

## Coming home
Follow the inlet to the west latch. Open it to enable both doors. The first entry places Fiji at the counter for the closing beat. Revisit the inlet to dance again. The jelly remains unnamed. FIFI and the octopus carry their captions on both sides of their tanks. The counter now reads “SIT. YOU'LL KNOW WHEN. ♥” and retains THE PRETENDER separately.

## Scope and review
The procedural Nacre Droplet approximates the selected specimen with bounded currents, iridescent membrane, mirrored tilt, nod, colored responses and bubbles. The walk uses water waypoints and position-based pauses. The musical exchange uses synthesized D, A and E notes on the game's audio context, with a silent visual fallback. Full Coastal Symphony spatial mixing remains a separate pass.

The Node tests exercise the actual encounter functions with simulated UI callbacks and controlled timing, plus save restoration, travel, existing campaign checks and water clearance. Software-rendered stills were checked for framing. Live browser controls, GPU transparency, audible sync and on-device performance remain unverified. Balance and the first-entry camera are playtest choices.

## Play locally

Extract the entire ZIP into one folder and open `index.html` in a desktop browser. Choose **New Game**. The disc runs from local files and includes its own renderer, graphics and audio code. Keep the files in their relative locations.

For testing on a local web origin, open a terminal in the extracted folder and run `python -m http.server 8000 --bind 127.0.0.1`. Then open `http://127.0.0.1:8000/`. The browser keeps a separate memory card for each origin. Opening the file in a ZIP viewer or a cloud preview can prevent the scripts and artwork from loading.

## Controls

| Action | Input |
| --- | --- |
| Walk forward or backward | W / S, up / down arrows or mouse wheel |
| Strafe | A / D or left / right arrows |
| Look around Fiji | Drag on the world, or use [ and ] |
| Recenter behind Fiji | R |
| Use the nearby interaction | E or Enter |
| Cycle overlapping interactions | Q or the › beside the prompt |
| Open inventory, journal, field map | I, J, M |
| Return or pause | Esc |
| Inspect a collectible | Drag to turn, arrows to rotate, wheel or + / − to zoom, R to reset |
| Touch controls | Hold the on-screen arrows, drag the scene, tap a nearby action |

The HUD portrait identifies Fiji. The map arrow shows her position and the current viewing direction. The signal at the arcade is the player's record of this visit. Fiji recognizes the latch.

## The memory card

The game saves movement, credit balance, inventory, observations, cup choice, personal writing and the Tide Tuner record. **Load Memory** resumes the latest card. **Pause → Save Memory** writes it immediately. **New Game** asks before replacing it. Compatible saves from the earlier walking prototype import automatically. A browser that blocks local storage can hold the card for the current tab session. Clearing browser data removes its saved card.

Sound begins when the player enables **Settings → Audio output**. The master, tape music, ambience and chime controls operate independently. Settings also include 320, 480 and 720 render lines, 4:3 framing, CRT scanlines, camera sensitivity and reduced motion.

## Things to try

Walk forward along the alley until the arcade chimes. At its awning choose **Turn right & enter** or **Keep walking**. The photo in Fiji’s inventory comes from Coonglove & Glass. The photograph clipped to the arcade cabinet is a different object with its own history.

The ghost, cabinet and clipped photograph can be examined in any order. The journal connects the three observations. Visit the second cup after they connect. Both cup choices leave the rest of the arcade open. The journal accepts an interpretation and personal writing.

Fiji starts with 127 fictional credits. The Halo-Tape Player costs 55 credits and the Moté Mini Charm costs 18. Both can be inspected before acquisition and again from the inventory. The physical charm is a product concept. The rainbow raccoon's tideglass token is free.

## Editable source

| File | What it controls |
| --- | --- |
| `index.html`, `disc.css` | Title, HUD, dialogue, panels, touch layout, credits and share metadata |
| `data/disc.js` | Room bounds, passages, interaction anchors, journal entries, dialogue, canon status and display prices |
| `engine.js` | Mesh primitives, texture patterns, material lighting, WebGL renderer and software triangle fallback |
| `models.js` | Fiji's mesh and walk cycle, the ghost, raccoon, teacup and inspectable collectibles |
| `environments.js` | The alley, arcade floor, merch room, listening lounge and ocean rooftop |
| `explorer.js` | Movement, collisions, camera, proximity, doorway animation and scene changes |
| `interface.js`, `fieldmap.js` | Evidence, possessions, interpretation, map layers, Tide Tuner and controls |
| `memory.js`, `sound.js` | Card format and migration, preferences and local audio synthesis |
| `assets/ui/`, `assets/share.jpg` | Artist-supplied imagery prepared for display, model thumbnails and the 1200 × 630 social card |
| `docs/WORLD.md`, `docs/TESTING.md` | Canon and open questions, editing examples, playtest coverage and limitations |

## GitHub Pages when you choose to release

1. Extract the ZIP. Put its **contents** in the intended repository folder with `index.html` at the top. The downloadable ZIP itself is for distribution.
2. Find **Settings → Pages**, choose **Deploy from a branch**, and select the branch and **/(root)** when the game files are at its root. Save the choice.
3. When you have a final public game URL, set both `og:image` and `twitter:image` in `index.html` to the full public URL ending in `/assets/share.jpg`. Project sites normally include the repository name in that URL.
4. Open the resulting site and test a new visit and a memory reload on that origin. The local build runs independently of that publication step.

[GitHub Pages publishing-source documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)


## RC2 — Keeper progression and Chromatic Resonance
See `docs/BUILD-002-RC2.md` for the corrected key sequence, storm and first-win halo effect, compatibility notes and tests. RC1 is retained as the previous candidate.

## RC3 — Chromatic Afterglow
See `docs/BUILD-002-RC3.md` for the focused storm, cabinet halo, gate dialogue and key inspector refinements and verification results.

## RC4 — Cinematic Resonance
See `docs/BUILD-002-RC4.md` for narrative reconciliation, wider camera framing, controls and test limitations.

## RC5 — Oceanic Resonance
See `docs/BUILD-002-RC5.md` for camera, weather, dialogue and optical viewport refinements.

## RC6 — Resonant Intuition
See `docs/BUILD-002-RC6.md` for weather, Keeper camera, audio and receiver-screen changes.

## RC6 Audio Hotfix
Independent dialogue volume and gain, temporary ambience ducking, audio resume on interaction, inline preview feedback. See `docs/RC6-AUDIO-HOTFIX.md`.

## RC7 — Liminal Voices
Original room-specific music, audible electronic syllables, distant thunder, frightened Keeper animation and two-shot framing, E/Space item continuation. See `docs/BUILD-002-RC7.md`.

## RC8 — Resonant Personalities
Character-specific and mood-sensitive dialogue textures, six audition sounds, ocean wave swells, stronger thunder and tuning carrier, pluralized arcade signs/labels, key reminder, and a tighter physical receiver invitation. See `docs/BUILD-002-RC8.md` for test coverage and limitations.

## RC9 — Chromatic Discharge
Receiver optical texture made WebGL 1-compatible, rapid dialogue typing, a guided gate/alley camera and dramatically increased optional contact pressure. See `docs/BUILD-002-RC9.md`.

## RC10 — Prismatic Transmission
Stronger first-conversation gate, E-key Tide Tuner exit, quiet thought sounds, receiver beeps, typography options, screen-aligned animated transmission, denser offshore lightning and a first-friendship typography burst. See `docs/BUILD-002-RC10.md`.

## RC11 — Nacreous Echoes
Storm-specific first introduction, nested oil-slick puddle bands, W/S dialogue navigation, receiver motifs, expanded friendship bloom and north-facing Japanese blade lettering. See `docs/BUILD-002-RC11.md`.

## RC12 — Signal Invitations
Antenna halos and pulsing capture button follow actual carrier stability; chromatic return invitation and prioritized conversation prompt. See `docs/BUILD-002-RC12.md`.

## RC13 — Liquid Frequencies
Shared WASD item rotation, continuous receiver boot motif and animated fading chromatic puddles. See `docs/BUILD-002-RC13.md`.

## RC14 — Afterimage
Continuous held-key item rotation, staggered chromatic puddle dry-down, and wrapping recovery filaments. See `docs/BUILD-002-RC14.md`.

## RC15 — Quiet Tremors
Restored RC13 discharge recovery, gate-exit puddle drying and synchronized teacup tremors. See `docs/BUILD-002-RC15.md`.


## RC16 — The Quiet After
SGA-011 integrated from approved rehearsal. Teal aura and slow orbit also accompany the repeat greeting.

## RC17 — Quiet After polish

Restored audible rehearsal phonetics in the game mix, persisted completed Keeper conversation branches, Tideglass token uses the shared item-received inspector, chromatic cursor with subtle mouse trail and receiver hover glow. All dialogue and journal text remain unchanged.

## RC18 — Opal Weather

SGA-011 local dialogue gain brought up toward the normal dialogue output, animated familiar arrow cursor with iridescent scan and sparkle trail, brighter Living Spectrum clouds in the storm sky only, and the approved pre-tuning Nullo warning. RC17 remains unchanged. See `docs/BUILD-002-RC18.md` for verification and limitations.

## RC19 — Microterminal

Cursor-only polish: a smaller 24px arrow, vertically travelling spectrum beneath fixed CRT scanlines, a soft transmission sweep and preserved sparkle trail. RC18 gameplay, dialogue, audio and environment are unchanged. See `docs/BUILD-002-RC19.md`.

## RC20 — Starlight

Discreet 20px Microterminal cursor with no dark outline, animated CRT star accents, and a one-time service-gate control tip. R clears held movement input and recenters the existing camera. See `docs/BUILD-002-RC20.md`.


## RC21 — Nacreous Horizon

The existing Microterminal cursor now follows modal dialogs into the browser top layer, preserving the 20px design and CRT stars. After the storm clears, a distant opalescent rainbow with soft nacreous clouds appears behind the offshore castle. See `docs/BUILD-002-RC21.md`.

---

## RC24 · The Freedom of Movement (mobility integration)

This is an additive update to the supplied `angelmech-coonglove-flip-main` snapshot. All previous assets, dialogue, coast geometry, the flip/layout changes, claw hologram and Coastal Symphony content are retained. Previous README sections describe the original build.

After opening Coonglove & Glass through the existing storyline, approach the two artist workstations on the east side. Inspect Moonmilk (Fiji) or Thornscript (Lance) with E. **Select** retains a board for the eastern coastline; **Ride at Freeride Pier** takes Fiji into the new native practice room. The original walking and story scenes stay separate from the full-scale practice course. In the wide eastern coastline (beyond the gold seam), B mounts or dismounts the selected board; outside the dry terrain or at existing obstacles the board brakes against the original collision checks. A launch sign by the cove also enters the Freeride Pier once a board is selected.

In the practice room, B / Return to atelier goes back to the selected workstation. Pick a route in the corner panel; R restarts that route. Moonmilk starts at the freestyle kicker; Thornscript starts at the wall-to-roof flow route. Routes, tricks, 180°/360° directional memory, and timing cues use the actual locked HBL–007 RC1B core, not a separate iframe.
The ride controls are the full HBL–007 RC1B set from the standalone board game:
- W: propulsion; release W to coast. S: brake, then reverse after a stop. W + S: polarity lock with no reverse. A/D or left/right arrows: carve.
- Q: hop, vertical thrust, timed corner boost, and wall/rail vault; hold Q for a stronger jump.
- F: flip and G: grab. Hold W (frontflip / nose), S (backflip / tail), A (heel flip / left rail) or D (360 shuvit / right rail); no direction gives Kickflip / Indy grab.
- Shift + F: halo spin when HALO READY lights. Shift + A/D: powerslide under propulsion. S + A/D: brake slide. Countersteer with the opposite direction when the countersteer cue lights.
- E: magnetic latch. Hold E for a wall ride or rail grind (the field guides the board in), Q vaults, release E to leave. E NOW lights when a capture is allowed.
- Z: 180° Nacre Reversal; X: 360° Pearl Pirouette. Tap or hold A for left and D for right before Z/X; the last deliberate press wins, key repeat is ignored, and a new ride starts RIGHT. The active spin keeps its side until exit.
- Space or Hop: hop, timed landing brace at LAND NOW, or perfect spin lock at LOCK NOW.
- R: restart the chosen practice route. B: mount/dismount on the eastern coast, or return to the atelier from the Freeride Pier.
- Touch: the arrow pad moves and the 13-button ride pad carries A, W, S, D, F Flip, G Grab, Hop, Q Thrust, Halo, Slide (Shift), E Latch, Z 180° and X 360°.
- The corner HUD shows all cues: Q vault/thrust, F/G tricks, Shift+F halo, E latch, Z/X direction and lock, Space hop/landing, S brake/reverse, W+S polarity lock, Shift/S + A/D slide and countersteer, and the clean-trick drive bonus. The flow line shows every linked stage.

Sound: the Coastal Symphony stems play at the quay, the eastern pier and its wide ride strip, in Coonglove & Glass, and in the Freeride Pier room (Offshore Voices and Behind the Headland with their recorded surf). The board drive engine (Ventus drive, rail, wall and trick layers) starts when riding begins and follows the Settings → Audio output toggle and Master volume.

The original browser memory format and storage keys are retained. The optional mobility selection/route/best-score fields migrate on load; loading a card saved in the Freeride Pier restores a safe route start rather than resuming an airborne pose. Loading an older card does not unlock boards or bypass CG-001. Use the same origin for the existing memory card; test on a different port/browser profile if you want a separate playtest save.

For reliable audio/module loading, use a local server or the existing GitHub Pages workflow. See `docs/BUILD-002-RC24-MOBILITY.md` for exact profile overrides, tests and limitations.
