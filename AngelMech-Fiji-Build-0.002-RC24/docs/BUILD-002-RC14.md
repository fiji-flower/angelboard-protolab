# Build 0.002 — RC14 / Afterimage

Focused patch to protected RC13; no narrative, layout, music, weather, or deployment changes.

## Item inspection
RC13 rotated in fixed increments on keydown and bounded camera pitch. RC14 holds directional input in a shared frame-driven controller (3.6 radians/sec nominal, approximately 1.75 sec per revolution), retains immediate tap feedback, and rotates the object around a centered pitch pivot instead of moving the camera through its singular poles. Both axes can complete a full revolution. WASD and arrow keys support continuous input; drag, wheel, zoom, reset and context-specific E/Space continuation remain. Key release, modal transition, loss of focus and page hiding clear the held keys. No player movement from inspection.

## Chromatic puddles
Preserves the original interpolated chromatic bands, silhouette, positions and all non-puddle floor meshes. Increases opposing-axis liquid motion from 1.8% to 9% and adds two softly moving curved highlights per puddle. Reduced motion disables these highlights and deformation. Dry-down now uses the saved weather-clear timestamp and staggered 30, 33, 36, 39, 42 or 45 second lifetimes, with smooth opacity and contraction. RC13 technically used 120 seconds; the requested 30–45 seconds is shorter overall but the new smooth fade is distributed across each lifetime. Existing cleared saves do not restart the effect.

## Direct discharge
Adds four staggered cyan, pink, violet and lime branched zigzag filaments with pale cores around the dumpster. They follow its displacement during recovery, curl/contract and fade within the existing 2.8-second visual event. The previous bolt, twisting shrinking sparks, dumpster movement, Nullo reaction, optional overload timing, offshore lightning and audio are preserved. Reduced motion omits the extra moving filaments.

## Validation
- JavaScript syntax checks and full expansion-unit.cjs passed, including previous movement, camera (stub renderer), save, progression, cue and puddle tests plus RC14 glint motion, staggered drying and wrapping arc lifetime/reduced-motion checks.
- Actual inline Chromium inspector test held D and W separately through more than 360 degrees on the service key, Moté Mini Charm and Halo-Tape Player; release stopped motion, tap/legacy arrow/reset/continuation worked, saved coordinates did not move. Combined run timed out after these three; separate receiver browser test passed the same full revolutions, release, reset, Space continuation and no uncaught errors. No claim that all combined tests completed.
- Diagnostic Software 3D wet, partial fade and dry screenshots rendered successfully. No GPU WebGL or live full-motion visual validation. Added wrapping geometry tested frame-by-frame in the real explorer with stub renderer, not independently replayed in the complete minigame or visually verified in a rendered strike. Full story regression not rerun.

RC13 intact. Nothing publicly deployed.
