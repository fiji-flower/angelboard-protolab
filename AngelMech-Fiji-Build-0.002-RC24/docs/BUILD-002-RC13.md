# Build 0.002 — RC13 / Liquid Frequencies

Focused refinement from the protected RC12 ZIP. No new narrative, world geometry, progression requirements or public deployment.

## Shared item inspection
- WASD now uses the existing turntable yaw/pitch methods: A/D rotate, W/S tilt. All rotatable items using the shared inspector inherit the controls, including the service gate key at acquisition, Moté Mini Charm, Halo-Tape Player and Homemade Signal Receiver. Existing arrow keys, drag, wheel, buttons, +/- and R remain intact. E/Space retain their existing context-specific continuation. The flat keepsake photograph is not a 3D item.
- Visible and accessible instructions updated. Input is handled inside the modal and does not move Fiji.

## Receiver boot
- The existing motif is extended into a single seven-phrase sequence of roughly nine seconds, with repeated variations and multiple gain swells, followed by a smooth fade. It starts on physical activation, continues without restarting between Scene IV lines, and fades early on scene exit. A separate local bus prevents stacking; mute, dialogue-off and frequency activity closure stop it. Existing audio settings, ocean, thunder, character voices, music and carrier tuning are preserved.

## Chromatic puddles
- Only the existing puddle meshes change. Original footprints, palette, positions, eye-like irregular contours and floor lighting are retained. Adjacent bands are interpolated across narrow transition strips using per-vertex colors. WebGL interpolates vertex colors; Software 3D approximates with finer flat-shaded triangles.
- Slow, small opposing-axis rippling and slight rotation create a liquid shimmer. Reduced motion leaves the shape still. Puddles retain the established two-minute saved weather-clearing timer and now fade in opacity as well as shrink, then disappear. The pink/purple paver material and other floor geometry are unchanged. The renderer adds opt-in mesh opacity for these puddles only; ordinary opaque meshes retain their original path.

## Validation
- All JavaScript syntax checks and expansion-unit.cjs passed, including movement, save migration, offshore lightning, both key prerequisites, existing cue lifetime, puddle vertex colors, motion, static reduced-motion pose and fade/removal.
- Chromium inline inspector test passed actual key acquisition, inventory charm and tape, and receiver conversation: WASD yaw/pitch, legacy arrows, reset, no saved-position movement and E/Space continuation. No uncaught JS errors during this test.
- Chromium digital audio test passed sustained isolated receiver output in the first, middle and late portions of boot, silence after cancellation and natural fade without a late dialogue-line restart. Measured peaks approximately 9.2%, 10.3%, 8.9% full scale; these are not perceived loudness.
- Diagnostic Software 3D screenshots rendered at full wetness, partial fade and dry state. Still frames only; WebGL-specific appearance, full-motion liquid quality, performance on the creator's hardware and perceived audio mix need local playtesting.
- Broader RC12 capture/return browser regression was attempted but timed out; not counted as passed. Full opening progression and optional overload were not independently replayed in this pass. Existing source-level cue and movement regression tests passed.

RC12 remains intact. No public deployment.
