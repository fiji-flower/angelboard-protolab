# angelboard-protolab

Prototype lab for AngelMech Hoverboard Dynamics. It holds the current NMF–001 release
candidate (Nacre Mobility Foundry — The Five Bodies of Motion, on the HBL–007 Freedom of
Movement baseline): a DOM-free physics module, a course module, an audio engine, a board
shell renderer and two browser labs (a ride lab and a board designer). It also keeps the
HBL–002, HBL–003, HBL–005, HBL–006 and HBL–007 prototypes and notes for comparison.
No build step and no dependencies.

## Run the labs

Open `AngelMech-Mobility-RC1-NMF-001.html` in a browser. It works offline.

- `AngelMech-Mobility-RC1-NMF-001.html` — current self-contained ride lab. It has a Board shell panel to change decks without resetting physics, and can import a shell JSON.
- `Nacre-Mobility-Foundry-001.html` — self-contained board designer. Inspect the five shells, drag and zoom, switch top/underside view, tune reflection, iridescence and glow, and export a shell JSON or an image.
- `foundry.html` — foundry development page that loads `nacre-board-foundry.js`, `nacre-board-studio.js`, `foundry-ui.js` and `nacre-mobility-foundry.css`.
- `lab.html` — ride development lab that loads `hoverboard-physics.js`, `rooftop-course.js`, `cinematic-audio.js`, `lab.js` and the board shell scripts.
- `Freedom-of-Movement-Lab-007.html` — previous self-contained prototype (kept for comparison).
- `Carving-Freeride-Lab-006.html`, `Cinematic-Freeride-Lab-005.html`, `Hoverboard-Dynamics-Lab-003.html`, `Hoverboard-Dynamics-Lab-002.html` — older prototypes (kept for comparison).

## Run the tests

```sh
npm test
```

Or run each test directly:

```sh
node test-physics.cjs
node test-lab-smoke.cjs
node test-audio.cjs
node test-foundry.cjs
node test-foundry-ui.cjs
```

`test-physics.cjs` checks the physics and course numbers. `test-lab-smoke.cjs` checks
the ride lab UI wiring in a mock DOM. `test-audio.cjs` checks the audio engine in a mock
Web Audio graph. `test-foundry.cjs` checks the five shell models, geometry, bounds,
material controls and normalization. `test-foundry-ui.cjs` checks the designer UI in a
mock DOM. No test renders a real browser page or plays real sound.

## The five shells (NMF–001)

| ID | Name | Look | Wake |
|---|---|---|---|
| NMF-01 | Vesper Reliquary | Gothic chrome | lavender |
| NMF-02 | Nacrexis Manta | Xenobio | seafoam |
| NMF-03 | Signal Rush | Urban chromatic resonance | electric cyan |
| NMF-04 | Moonmilk | Nacreolescent | icy pearl |
| NMF-05 | Thornscript | Cybersigilism | chartreuse |

Shells change appearance only. Mass, speed, collision, timing and physics are the same as HBL–007.

## Controls (HBL–007 RC1 / NMF–001)

`W` thrust (stronger during an earned bonus) · `A/D` carve · `Shift+A/D` powerslide · `S+A/D` brake slide · opposite `A/D` countersteer · `S` brake, then reverse after a stop · `W+S` polarity lock · `Q` vertical boost, corner launch or wall/rail vault · hold `E` magnetic wall guidance or rail contact · `F` / `G` + direction flip / grab · `Shift+F` Halo Spin · `Z` Nacre Reversal (180° ground reversal) · `X` Pearl Pirouette (360° traveling ground spin) · hold `A` or `D` with `Z`/`X` to pick the spin direction · `Space` hop, timed landing brace, or tap when `LOCK NOW` shows for a perfect magnetic lock.

## Files

| File | Role |
|---|---|
| `index.html` | Redirect to the current ride lab (`AngelMech-Mobility-RC1-NMF-001.html`) |
| `hoverboard-physics.js` | UMD physics module (`HoverboardPhysics`, also CommonJS). Same core as HBL–007. |
| `rooftop-course.js` | Course terrain, roofs, ramps, hills, walls and rails (`RooftopCourse`) |
| `cinematic-audio.js` | Procedural Web Audio engine (`HoverboardAudio`, browser and CommonJS) |
| `nacre-board-foundry.js` | Five shell models and renderer (`NacreBoardFoundry`, also CommonJS) |
| `nacre-board-studio.js` | Foundry studio controls (orbit, views, sliders, export) |
| `foundry-ui.js` | Foundry page UI wiring |
| `nacre-mobility-foundry.css` | Note and foundry styling |
| `lab.js` | Ride lab UI, renderer, wake, sparks, camera and board shell panel |
| `lab.html` | Ride development lab page |
| `foundry.html` | Foundry development page |
| `AngelMech-Mobility-RC1-NMF-001.html` | Current self-contained ride lab |
| `Nacre-Mobility-Foundry-001.html` | Self-contained board designer |
| `Nacre-Mobility-Foundry-001.png` | Reference sheet image of the five shells |
| `Nacre Mobility Foundry.md` | Foundry design notes and shell descriptions |
| `RC1-core-sha256.txt` | SHA-256 hashes of the unchanged HBL–007 core files |
| `blender-meshes/` | Static OBJ/MTL starting meshes for the five shells |
| `make-collection.cjs` | Generator script for the collection reference sheet |
| `foundry-results.txt`, `foundry-ui-results.txt`, `ride-ui-results.txt`, `physics-results.txt`, `audio-results.txt` | Test result logs from the NMF–001 ZIP |
| `ui-results.txt` | Test result log from the HBL–007 ZIP |
| `Freedom-of-Movement-Lab-007.html` | Previous self-contained ride lab |
| `HBL-007-Integration.md` | 007 design notes, reversal, flow circuit and reuse guide |
| `HBL-007-baseline.json` | 007 baseline tuning export |
| `Carving-Freeride-Lab-006.html` | Older self-contained prototype page |
| `HBL-006-Integration.md` | 006 design notes, carving, trick resonance and reuse guide |
| `HBL-006-baseline.json` | 006 baseline tuning export |
| `Cinematic-Freeride-Lab-005.html` | Older self-contained prototype page |
| `HBL-005-Integration.md` | 005 design notes, reverse drive, audio and reuse guide |
| `HBL-005-baseline.json` | 005 baseline tuning export |
| `Hoverboard-Dynamics-Lab-003.html` | Older self-contained prototype page |
| `HBL-003-Integration.md` | 003 design notes, landing grades and reuse guide |
| `HBL-003-baseline.json` | 003 baseline tuning export (Coast profile) |
| `Hoverboard-Dynamics-Lab-002.html` | Older self-contained prototype page |
| `HBL-002-Integration.md` | 002 design notes |
| `HBL-002-baseline.json` | 002 baseline tuning export |
| `test-physics.cjs` | Physics and course tests |
| `test-lab-smoke.cjs` | Mock DOM ride lab UI smoke test |
| `test-audio.cjs` | Mock Web Audio graph test |
| `test-foundry.cjs` | Shell model, geometry and material tests |
| `test-foundry-ui.cjs` | Mock DOM foundry designer UI test |

See `HBL-007-Integration.md` for the movement parameters and `Nacre Mobility Foundry.md`
for the shell collection and implementation notes.
