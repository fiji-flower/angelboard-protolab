# Build 0.002 — RC11 / Nacreous Echoes

Protected baseline: RC10. No public deployment. The existing offshore lightning (15 sites), castle view, pink/purple brick shading, camera, optical film, Nullo startle choreography, ocean, thunder and tuning audio remain unchanged.

## Changes
- If the player first completes Tide Tuner and then speaks to the Keeper during the storm, the introductory cup scene is replaced with this four-line exchange:
  - Little ghost: “Something paranormal is happening out there.”
  - Fiji: “...Aren't YOU paranormal?”
  - Little ghost: “Well, yes. But this is different. I don't understand it either.”
  - Fiji: “Pahaha. Okay, what happened?”
  The existing Someone outside lines follow verbatim. A separate persistent `keeperStormIntro` flag marks the completed alternate introduction, without adding the `gesture` cup journal entry. The calm introductory cup scene remains intact; the later cup mystery still requires its actual observations. The key continues to require a separate interaction after the intro. Existing keys and saved progress are preserved.
- Original puddle footprint, positions and two-minute post-storm shrink remain. Replaced the five color blocks with seven contiguous irregular low-poly iridescent bands, a dark rim and center. Meshes tile without overlapping the old base, preventing the base from obscuring the rings in Software 3D. Stylized interference colors, not physically simulated reflections.
- W/S moves the dialogue selection up/down, alongside A/D and arrows. Existing selection/advance controls remain; movement is blocked in dialogue. Updated hint and manual.
- Receiver activation and all five Scene IV lines now have distinct electronic motifs. Raised local beep amplitude from .018 to .070, layered quiet higher tones, and fade the previous phrase on line advance/exit so rapid input does not stack motifs. Global mix, character voices and thought levels unchanged. Respects dialogue sounds, volume and mute.
- Familiar and Nullo notifications now use the same early panel fade, pulsing lettering and 200% saturation as Friendship Unlocked. Existing ring pseudo-elements, labels, 5.5-second duration and one-shot progression preserved. Restart animation when replacing one milestone with another. Reduced-motion option retained.
- North face of the projecting arcade blade now displays スティッキー / ゴースツ / アーケード (Sticky Ghosts Arcade), in pink, gold and mint on a dark neon-bordered panel. Glyphs are baked as a bitmap in the existing renderer, no external font file or system Japanese font needed. Original south-facing ghost icon unchanged. The lettering is a first-pass transliteration/design choice.

## Validation actually run
- All JavaScript syntax checks passed.
- `node tests/expansion-unit.cjs`: existing movement, camera projection, geometry construction, save migration, gate and relationship flags, halo and lightning regression; storm intro survives save restoration without false cup observation; puddle topology checks.
- `python tests/rc11-progress-browser.py`: both prerequisite orders, correct alternate introductions, E exit, key awarded only after a separate conversation, no false cup entry, rooftop/quay storm and gate crossing; no uncaught JS errors.
- `python tests/rc11-encounter-browser.py`: W/S and D selection, physical receiver activation, independent branches, normal capture, optical removal, discovery, farewell and Encountered milestone. The script's historical print label says A/D; the updated test also asserts W/S.
- `python tests/rc10-audio-browser.py`: isolated digital peak amplitude conversation .3974, thought .0542, receiver motif .1058 (RC10 receiver .0269). Real speaker/headphone perception not measured. The isolated motif test uses the activation sequence; every Scene IV line uses the same synthesis function with a distinct phrase.
- `python tests/rc11-visual-return-browser.py`: actual Familiar and name reveal dialogue, burst class and persistent Trusting identity. Diagnostic rendered screenshots inspected for north Japanese sign, unchanged south ghost sign and nested puddle bands. The diagnostic close-up camera is not an ordinary player camera. Software renderer can show small diagonal triangle seams on textured signage and puddles.
- Byte comparisons: explorer.js, models.js, disc.css and data/disc.js unchanged from RC10. Offshore lightning generator and original optical fallback function unchanged.

## Remaining checks
Full-motion local visual quality of the puddles, sign appearance from normal play camera angles, GPU/WebGL rendering and device audio balance. Optional overload was not independently replayed in RC11; the overload code remains unchanged. Some browser tests ran before the final puddle tiling and notification-animation restart; source checks and visual/return browser test were rerun afterward. Browser tests use inline source and in-memory localStorage. New post-storm Keeper conversation, future ghost expression expansion, rooftop shop exterior views and Riemann/Euler games remain deferred. No other features intentionally modified.
