# RC18 — Opal Weather

Local extractable release based on the exact RC17 archive. No online deployment. RC17 is preserved.

## Changes
- SGA-011 voice gain: local phrase channel raised from .42/(5.5*.40*.65*.85) to 4.5. Original melodic contours, note schedules, per-syllable amplitude envelopes, Signal-to-Petal transition, ambience ducking, and master/dialogue volume controls unchanged. This boosts the whole quiet encounter voice path, including Fiji's replies. Existing master compressor remains in use; no global settings or other voice paths changed.
- Familiar 32px arrow silhouette with explicit tip hotspot; animated Living Spectrum gradient and moving scan highlight. Small four-point stars twinkle around the cursor and leave a short-lived trail. Mouse only; native gradient pointer fallback, text/range controls and reduced motion preserved. Non-interactive overlay clears on blur, resize, page hide or exit from eligible controls.
- Exterior storm sky shader adds luminous pastel cloud veils in petal, tidal, mint, lunar and orchid tones. Software 3D receives a brighter upper backdrop, with the original lower gradient stops. Calm sky, lightning geometry/recovery, rain, puddles, ocean geometry/materials and floor unchanged. No global brightness change.
- Exactly one additional pre-tuning line after “Yes. Move slowly.”: “If you increase the gain too much, we may become part of the experiment.” Existing boot sequence and tuning activation remain unchanged. Previously completed receiver introductions are not replayed.

## Verification
- Node syntax checks and expansion-unit suite passed, including gate movement, puddle drying, lightning restoration, Keeper choreography and save migration.
- Isolated final output at default master/dialogue levels with music/environment set to zero: normal Keeper dialogue peak ~.356, sarcastic ~.433, sincere ~.318, nervous ~.391. Corresponding sampled RMS ~.117, .085, .081, .051; the deliberate slower delivery and rests still reduce average energy. These are digital measurements, not subjective loudness equivalence. Mute passed.
- Actual door-entry automatic phonetics tested in Chromium, including nervous, sarcastic and sincere line generation, stop and mute.
- Browser tests passed animated pointer gradient, native reduced-motion fallback, receiver hover, all six pre-game dialogue lines and Frequency 404 opening. Software 3D storm backdrop rendered; attempted WebGL run fell back to Software 3D. WebGL sky shader not runtime verified here, and real-device audio/visual quality needs playtest.
- Exact RC17 diff confirms `data/quiet-after.js`, `data/disc.js`, `keeper.js`, `models.js`, `environments.js`, `memory.js`, `expansion.js`, assets other than cursor, and all prior tests are byte-identical. The only baseline changes are README, title version, cursor SVG/JS, CSS, engine/explorer storm option, interface warning, and sound local gain. Historical RC17 browser test hard-codes its former gain/old cursor expectations; RC18 targeted tests supersede those specific assertions.
- Full campaign not independently replayed. No additional dialogue edits or new gameplay.
