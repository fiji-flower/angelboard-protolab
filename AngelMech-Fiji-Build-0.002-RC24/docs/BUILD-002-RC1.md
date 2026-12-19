# Build 0.002 RC1 — local playtest candidate

This is a separate working copy derived from the original ZIP. It is not a fully validated release. No public deployment has occurred.

## Implemented in source
- Procedural south deck/east pier, piles/rails, gate, wall closure and L-shaped alley in the existing quay scene. Affected overlapping facade reconstructed. Palm moved to (3.74,-6.65) to clear the opening. Back wall/merch exterior is a provisional mesh; independent interior scenes remain untouched.
- Union of connected walking regions; gated movement, dumpster clearance, small movement substeps and recovery of out-of-bounds save positions. South limit 23.46. Existing controls retained. New corridor clearance uses inset center bounds; dumpster uses 0.32 m padding. These are provisional tuning values.
- Distinct procedural Signal ghost with independent halo, eyes, three wave bands, fragments and recognition pulse; key and receiver meshes, receiver inspection option. Halo uses seven colored segments rather than a continuous material gradient. These are first-pass geometry assets, not final art.
- Existing resonance + Tide Tuner 3/3 enables key conversation. Gate unlock is persistent. Storm starts on gate unlock in this candidate (earlier design described a storm arriving on the next outdoor exit; that exact staging is not implemented).
- Frequency 404: 130–155 MHz slider, 143.7 target, gain 35–70%, three continuous seconds in ±0.3 MHz band, >88% gain and near-carrier for 1.5s triggers once-only discharge state. No punitive failure. Teaching enables receiver interaction. Current panel has chromatic waveform and status text, not the full physical receiver control implementation. Receiver settings reset on reentry.
- Captured transmission illustration (new schematic SVG) and journal; first encounter / weather clear, recognition, Familiar and name reveal / Trusting, repeat greeting, persisted flags. Most dialogue uses previously drafted lines; the exact complete vault encounter was not available and some connective dialogue and first encounter details are abbreviated. Recognition is a simplified 3D pulse/choreography, not a pixel-perfect reproduction of the archive SVG. The optical reconstruction is illustrative rather than the final approved low-poly art.
- One-shot Chromatic Resonance milestone notifications at 200%, notification preference respected; animated rain overlay and altered existing ambient noise. Direct discharge is a simplified brightness cue, startle/lid motion and message, not the fully choreographed lightning/arcs/puddle sequence. No bespoke recognition chirp, location-specific audio mix or final weather animation. Camera presets are provisional and require visual framing/clipping tests; pan interpolation reuses the existing engine smoothing, FOV switches directly.
- Existing map updated to display union of walking regions and discovered gate/nest pins. Existing memory format preserved and extended; old saves should remain usable, but only source-level migration is verified.

## Tests actually run
- Node syntax checks of all game scripts and original test scripts.
- `node tests/expansion-unit.cjs` — six PASS groups: connected pier / water bounds; gate / alley / dumpster; old-save migration; persisted relationship flags; actual geometry/model construction; real explorer movement and camera FOV restoration with stub renderer.
- Browser attempts using Python Playwright with installed Chromium were blocked by the environment's navigation policy (file and localhost). No rendered visual, browser gameplay, end-to-end dialogue, regression, mobile, or performance results are claimed. Original Playwright tests are retained unchanged. The browser smoke script included in tests is a diagnostic fixture; it seeds positions and prior progress, so it does not replace a normal full playthrough.

## Run locally
1. Unzip into a **new** directory. Do not overwrite the original Build 0.001 folder.
2. Open index.html in your browser, or from the extracted directory run `python -m http.server 8000` and open `http://localhost:8000`.
3. Use a separate browser profile or a new local server origin for a fresh memory card. Starting a New Game overwrites the memory card on that origin. Back up your original browser data before testing on the same origin.
4. Complete the original three memory observations (ghost, photo, cabinet), win Tide Tuner 3/3, return to the little ghost and select the new key conversation (Q cycles nearby prompts).
5. Leave the arcade, walk north, unlock the service gate. Follow the passage east then south along the clear side of the dumpster. Talk to the Signal ghost and choose the teaching question, then interact with the receiver. Use the capture control when stable. For a quick diagnostic: 143.7 MHz, gain 55%.
6. Finish the discovery and farewell, leave the alley through the gate to the quay, return and talk again. Verify Familiar and name reveal. Explore the pier before/after.
7. Check camera framing, clipping and all legacy rooms; test reloads during each phase, no repeated rewards, and reduced-motion settings. Do not upload this candidate to the live site until those tests pass.
