# Build 0.002 RC5 — Oceanic Resonance

RC4 preserved. No public deployment. Extract into a separate directory and open index.html (or use the same local server as RC4). Existing memory card format is unchanged.

## Changes
- Regional alley camera: replaced the 0.62/1.05 m hard distance caps with a 4.15 m desired orbit, sampled solid geometry clearance and an elevated boom when walls constrain the horizontal distance. Wider FOV, player-centered framing. Existing yaw controls unchanged; all other areas retain RC4 camera logic. Narrow cinematic aspect ratios widen the FOV.
- The first teaching-branch completion pans to the newly illuminated physical deck control immediately. Other choices remain accessible, with no forced activation. The existing wide tuning and discharge framing remains.
- The optical reconstruction now occupies a small top-left viewport with a gentle scanline and disappears before the explicit excitement line (line index 7). Original image remains in the journal following completion. No dialogue changes.
- Replaced screen-fixed bolts with five fixed offshore procedural lightning groups, staggered in time and occluded by world geometry. Original rain, wind, tint, thunder and separate optional dumpster discharge remain. Reduced motion disables offshore bolts. Bolts only appear when their world positions are in view.
- A/D and left/right arrows select previous/next dialogue choice as well as up/down; Enter confirms. No player movement while choosing. Distinct short electronic chirps and dialogue selection tones, governed by audio output and Dialogue sounds preferences. Settings offers opt-in Signal ghost voice (device speech), using only available local English speech synthesis voices, pitch/rate adjusted. Voice stops on next line or leaving dialogue; chirps serve as fallback. Real audio output/voice availability is not verified here.
- Translated Obsidian Signal Seeker, Expression Index, Friendship, Return and Resonance Sciences aesthetic references into native rendering and CSS: 1.7/2.6/5.2s independent wave rhythms, stepped halo orientation, two staggered recognition rings, speaker-specific blush/mint borders and compact optical scan. These are adapted 3D choreography, not pixel-identical reproductions. No additional relationship stages or new lore. Original 200% friendship and item acquisition styling preserved.

## Validation performed
- Node syntax checks all main JS and data scripts.
- `node tests/expansion-unit.cjs`: 10 groups pass, including geometry, save migration, old progression, cabinet halos, camera restore, four alley positions × 16 yaw angles full-body projection in stub renderer, offshore bolt visibility and reduced motion.
- `python tests/rc5-inline-browser.py`: actual Chromium inline source; initial dialogue, inspection, A/D selection, branch isolation, physical unforced button click, normal capture, optical panel hidden during excitement, farewell and Encountered state. No uncaught JavaScript errors.
- `python tests/rc4-overload-browser.py`: actual Chromium inline source; optional overload cancellation, one-time strike flag, recovery, preserved tuning settings and Space activation. No uncaught JS errors.
- Reviewed desktop still screenshots of deck invitation, wide tuning and excitement.

## Remaining checks
Browser harness loads inline source with simulated storage and reduced motion; no normal navigation, actual sound playback, full-motion screenshot of lightning or comprehensive mobile/obstruction playtest was performed. Camera test checks mathematical projection, not every possible mesh occlusion. Camera can lift to a high angle when constrained by walls; test comfort while walking and orbiting near the gate and alley corner. Cinematic positions and offshore bolt timing/locations are provisional implementation choices; the colors remain chromatic but the new world-space bolts may look different than RC4's overlays. Voice is optional, default off and device dependent, not bespoke voice acting. Animation timing is adapted from the archive; not every motion study is implemented exactly. No new content beyond the RC5 polish pass.

## Creator playtest
1. Walk through the gate and turn the corner; orbit 360 degrees, look for clipping and clear sight of Fiji's face.
2. During teaching branch, watch the camera frame the illuminated deck. Use A/D to choose another question, then click the deck.
3. During the storm turn toward the open sea and observe the distant lightning; test optional dumpster discharge separately.
4. Capture a transmission, watch the small image clear before excitement; finish the return and name reveal.
5. Settings > Audio output On > Dialogue sounds On; optionally enable Signal ghost voice (device speech). If no suitable local voice exists, text and chirps remain.
