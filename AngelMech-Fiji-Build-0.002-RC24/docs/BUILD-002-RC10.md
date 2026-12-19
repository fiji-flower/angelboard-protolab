# Build 0.002 — RC10 / Prismatic Transmission

Protected baseline: RC9. No geometry, existing camera presets, storm sound/ocean mix, wet-ground effects, tuning thresholds, authored conversation text, or later friendship criteria intentionally changed. No deployment.

## Changes
- Keeper introduction requires both completed hint and journal gesture evidence before key award. A contradictory incomplete save (hint true without gesture and without key/open gate) is repaired on load. Existing key holders and unlocked gates are preserved. Legacy format-2 cards with gesture and no hint flag retain historical intro credit. Storm still begins on first perfect Tide Tuner victory regardless of conversation order.
- E locks tones as before, then exits the finished Tide Tuner panel, including when the dial has focus. Existing Watch the cabinet button remains.
- Quiet observation/narration texture: petal syllables on a 0.16 gain multiplier, no new ambience ducking. Character conversation voices remain unchanged. Five-note soft receiver motif on activation and first Here. Listen. line, respecting dialogue/mute settings.
- Three typography options in Settings: Cybercore / geometric (default), Terminal / monospace, Original / humanist. Local font stacks, no network or font files. More obvious chromatic panel gradient and luminous border; rapid existing type-in and reduced-motion alternatives preserved.
- Offshore lightning: 15 world-space locations instead of five, staggered phases, original five styles retained. No full-screen strobe. Dumpster discharge has rotating/warping anchored bolt field and shrinking, circling electrical fragments for 2.8 seconds; one-time strike and recoverable tuning unchanged.
- Two-moons image: inline SVG/CSS optical film with ring motion, VHS scan sweep, REC/frame labels. Projected from the receiver screen's world-space corners; clipped to the screen outline, no network requests. Existing 3D image texture retained as fallback when screen projection is out of view. Film removed at dialogue line 7 before excitement, same timing as RC9. This is a screen-aligned DOM layer, not an animated WebGL texture. Static in reduced-motion mode.
- Only FRIENDSHIP UNLOCKED gets the box fade and enlarging/pulsing lettering; Familiar and Nullo notifications use original styling and rings. No Fiji animation yet.

## Validation actually run
- All JS syntax checks.
- `node tests/expansion-unit.cjs` passed: geometry, old saves, contradictory hint flag, prerequisite orders, relationship persistence, construction, camera stub checks, cabinet halos, 15 offshore bolts and reduced motion/clearing.
- `python tests/rc10-progress-browser.py`: both prerequisite orders, initial original cup dialogue, E exit with dial focused, key once, rooftop/quay storm, gate crossing. In-memory save shim.
- `python tests/rc10-optical-browser.py`: film visible, projected bounds 843 x 263 at 1000 x 700, hidden before excitement. Both default and forced software runs used Software 3D. Screenshot inspected; no WebGL GPU rendering verification.
- `python tests/rc10-encounter-browser.py`: original full Signal Seeker encounter, keyboard branches, physical activation, capture, film removal, farewell and Encountered burst class.
- `python tests/rc9-overload-browser.py`: cancellation, strike, recovery, settings persistence, activation.
- `python tests/rc10-audio-browser.py`: digital peak amplitude (music/ambience off) conversation .3975, thought .0540, deck beeps .0269. Device playback and real-world loudness not verified. Randomized synthesized output may vary.

## Remaining checks
Local visual motion, full-motion lightning density/performance, device audio mix, font availability, WebGL camera projection, Familiar and Nullo notification visual regression. Browser tests use inline scripts and in-memory localStorage rather than actual public deployment. No root cause for a genuinely fresh RC9 save skipping introduction was reproduced; added a stronger evidence guard to repair inconsistent saves. A legacy card with recorded gesture can legitimately count as already introduced. Existing saved keys are never revoked. Post-storm Keeper dialogue remains unimplemented and awaiting creative approval.
