# Build 0.002 / RC2 — Ascending Resonance

Targeted fix to RC1. No map changes, new narrative systems, or public deployment.

## Corrected progression
1. Talk to the little ghost using the ordinary existing interaction and finish its dialogue. The original cup scene remains intact, followed by the spare-key hint.
2. Win Tide Tuner (3/3). Either prerequisite can come first. A partial win does not qualify. The original three-memory-observation resonance is independent and no longer gates the key.
3. First perfect victory displays CARRIER ACQUIRED / ASCENDING RESONANCE. Press **Watch the cabinet**, or close the panel normally, to see three staggered expanding 3D opal halos rise from the machine with a short camera framing override. Free movement/orbit cancels the override; the animation continues. Reduced motion shows a static halo.
4. Once both prerequisites are met the outdoor storm is active, even while the gate remains locked. A message suggests talking to the little ghost again. Outdoor weather appears when returning outside; no extra exit/reentry is required to obtain the key.
5. Talk to the same little ghost again and complete its dialogue to receive one persistent service key. Unlock the gate normally. Storm persists until the existing shared discovery clears it.

## Visual/audio changes
- Seven-color ascending 3D halo geometry and saturated matching win panel.
- Diagonal cyan/lavender rain, pink-violet-mint lightning overlays, darker outdoor atmosphere, animated palm crowns in wind and synthesized wind gusts and occasional low thunder when audio is enabled.
- Lightning is localized to screen overlays, not final world-space volumetric lightning. Reduced motion suppresses moving lightning and wind animations.
- Existing 200% friendship notification, Nullo encounter, pier, models, camera controls and memory story preserved.

## Save compatibility
RC1 and 0.001 format-2 saves keep their progress. Existing `gesture` entries count as the earlier ghost conversation if the new flag is absent; prior best=3 counts as victory. If an old save already has a perfect score but has never viewed the new ascent, open Tide Tuner and close the panel to see it once. If the gate is already unlocked or the key already acquired, the game does not revoke it. Cleared weather remains cleared.

## Tests
- `node tests/expansion-unit.cjs`: passed all 7 groups, including both prerequisite orders, incomplete win, save rehydration, geometry and camera restoration.
- `python tests/rc2-inline-browser.py`: passed actual Chromium UI tests for ghost-first and win-first, using real Tide Tuner manual controls, separate in-memory save rehydration, key award once, pre-gate outdoor storm, gate interaction and actual movement across threshold. No uncaught JavaScript errors.
- JavaScript syntax checks passed. The browser's URL navigation is blocked by its environment policy; the test loads local code inline, uses an in-memory localStorage shim and seeds positions between some interactions. External image loads, actual browser-origin persistence, full-motion visual fidelity, storm audio and the complete downstream Nullo journey still require local playtest. No final release certification.

## Notes
First dialogue is counted at completion, so a player who exits early can retry. The specific extra key-grant lines, halo camera framing and storm intensity are first-pass implementation choices. The exact older Obsidian dialogue has not been independently recovered in this patch. Original RC1 ZIP unchanged.
