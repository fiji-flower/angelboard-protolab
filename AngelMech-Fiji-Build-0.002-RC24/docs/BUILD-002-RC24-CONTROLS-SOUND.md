# Build 0.002 RC24 · RC1B control parity and coastal sound restore

This addendum records the changes made in `angelboard-protolab` after the RC24 ZIP
was delivered. The RC1B core files in `mobility/` (`hoverboard-physics.js`,
`cinematic-audio.js`, `rooftop-course.js`, `nacre-board-foundry.js`) are unchanged.

## Controls brought up to the RC1B ride lab

- `mobility/integration.js`: the host key map (`KEYMAP`) now maps arrows to W/A/S/D,
  `Space` and `hop` to the hop input, `z`/`x` to the 180°/360° spins and adds the
  touch `overhead` input (Halo). A/D remember the spin side (key repeat ignored, the
  latest deliberate press wins, the active spin keeps its side, a new ride starts
  RIGHT). Added `unlock(prefs)` to start the board audio inside a mount gesture.
  Notices now cover landing grade and retention, spin exit, perfect spin lock,
  clean-trick drive buff, shortcut and flow links.
- `mobility/mobility.css`: the touch ride pad holds 13 buttons in a 4-column grid
  with a pressed state.
- `index.html`: `#mob-touch` now has A, W, S, D, F, G, Hop, Q, Halo, Slide (Shift),
  E, Z and X, matching the RC1B ride lab pad.
- `interface.js`: the ride HUD now shows 8 cue slots (Q vault/thrust, F/G trick,
  Shift+F halo, E latch with release hint, Z/X spin with direction and LOCK NOW,
  Space hop/landing brace, S brake → reverse / hold to reverse % / reverse engaged /
  W+S polarity lock, Shift/S + A/D powerslide or brake slide with countersteer, and
  W propulsion or clean-trick drive buff). The flow line shows the stage count and
  every label. The instruction list and move tip list the full RC1B control set.
  Launching the pier and mounting at the quay unlock the board audio.
- `explorer.js`: the ride audio context is unlocked during a ride step if needed,
  and on Freeride Pier creation and quay ride start.

## Sound restored

- `coastal-symphony.js`: the Freeride Pier room now asks for Offshore Voices (.70)
  and Behind the Headland (.30), so the symphony and recorded surf play there. The
  quay fade for points off the route changed from 9–14 m to 28–40 m, so the whole
  dry quay, the eastern pier and the wide ride strip keep the Coastal Symphony.
  `updateWeights` keeps the coastal transport active in `freeride`.
- The board drive and trick layers still follow Settings → Audio output and Master
  volume and now start on mount instead of staying silent until a later gesture.

## Tests

- `tests/rc24-controls-unit.cjs` (new): host key map, every RC1B riding input
  through the host keys (W, S reverse, W+S polarity lock, A/D and arrows, Q, F/G with
  direction, Shift+F and touch Halo, Shift+A/D powerslide, S+A/D brake slide, Z/X
  direction memory and order, new ride starts RIGHT, Space/Hop perfect lock), the
  W+E wall → rail → rooftop flow, all 13 touch buttons in `index.html`, and coastal
  coverage for the Freeride Pier room, quay, eastern pier and ride strip.
- `tests/coastal-symphony-unit.cjs`: off-route silence moved to a far point and
  added checks for the quay/pier/ride strip coverage and the Freeride Pier zone.
- `tests/mobility-ui-unit.cjs`: adds `prefs` to its eval scope so the mount/launch
  audio unlock call runs.
- `README.md`: the ride control section lists the full RC1B set and the sound
  coverage.

All tests ran in Node only. No real browser was opened: WebGL rendering, the new
touch pad layout and audible mixing were not checked in a browser.
