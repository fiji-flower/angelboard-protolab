# Build 0.002 — RC3 / Chromatic Afterglow

Focused polish based on the creator's RC2 playtest. RC2 remains unchanged. No public deployment.

## Changes
- The latch line was original arcade-entry dialogue, not a service-gate interaction misfire. Arcade entry remains available during the storm; the line now belongs to the key-bearing gate interaction. During storm, Fiji acknowledges the weather at the arcade entrance.
- Preserve existing primary chromatic lightning, rain, wind, and optional discharge effect. Three additional smaller, softer staggered distant bolts appear in the sky overlay; these are screen-space effects, not world-space meshes. Reduced-motion mode suppresses them.
- Preserve the first victory camera framing and rising halo effect. While the storm is active and Tide Tuner has been won, the cabinet's three procedural rings continue cycling independently of camera movement. They reappear when entering the arcade and cease after the weather clears. Reduced motion displays three stationary rings during the storm.
- Key awarded once and saved before opening its existing rotatable 3D inspector. A modal-local ITEM RECEIVED banner at 200% saturation uses an opal lettering animation and expanding rings. The notice remains readable while inspecting; its animation runs briefly. Rotate, zoom, reset, or continue exploring. Closing the modal does not revoke the key. Old saves already holding the key retain it and may inspect it via inventory; no duplicate acquisition event is forced.
- No new save fields, map changes, Nullo scene changes, or research mechanics.

## Tests run
- `node --check` on all game JS files: passed.
- `node tests/expansion-unit.cjs`: passed all previous assertions plus ongoing ring movement after player movement, re-entry, reduced motion, and weather clearing. Uses a stub renderer for explorer tests.
- `python tests/rc3-inline-browser.py`: both prerequisite orders passed, including actual Tide Tuner inputs, locked gate, arcade entry during storm, key grant, visible acquisition notice, rotation, dismissal, no duplicate key, latch at gate and movement through unlocked gate. No uncaught JS errors in those tests.

Browser tests use inline local scripts, Chromium and a simulated in-memory storage implementation. No audio playback, normal local HTTP navigation, full visual-motion review or complete Nullo encounter playthrough was performed for this polish pass. The extra bolts are artistic screen-space layers and may need placement adjustment based on creator playtesting.

## Playtest
Extract RC3 into a separate folder. Open index.html in your browser (or serve locally as described in README). Continue from a compatible memory card if the browser shares the save origin; otherwise use a fresh card. The old card may already have the key, in which case use Inventory to inspect it or start a separate fresh game to see its acquisition sequence. Win Tide Tuner and complete the first Keeper conversation, check storm lightning and ongoing halos, return to the Keeper and rotate the key. Continue to the gate. The later Nullo scene remains unchanged from RC2.
