# angelboard-protolab

Prototype lab for AngelMech Hoverboard Dynamics. It holds the current HBL–007 prototype
(Freedom of Movement — The Art of Reversal // Black Sand Cove): a DOM-free physics module,
a course module, an audio engine, and browser labs. It also keeps the HBL–002, HBL–003,
HBL–005 and HBL–006 prototypes and notes for comparison. No build step and no dependencies.

## Run the labs

Open `Freedom-of-Movement-Lab-007.html` in a browser. It works offline.

- `Freedom-of-Movement-Lab-007.html` — current self-contained prototype.
- `lab.html` — current development lab that loads `hoverboard-physics.js`, `rooftop-course.js`, `cinematic-audio.js` and `lab.js`.
- `Carving-Freeride-Lab-006.html` — previous self-contained prototype (kept for comparison).
- `Cinematic-Freeride-Lab-005.html` — older self-contained prototype (kept for comparison).
- `Hoverboard-Dynamics-Lab-003.html` — older self-contained prototype (kept for comparison).
- `Hoverboard-Dynamics-Lab-002.html` — older self-contained prototype (kept for comparison).

## Run the tests

```sh
npm test
```

Or run each test directly:

```sh
node test-physics.cjs
node test-lab-smoke.cjs
node test-audio.cjs
```

`test-physics.cjs` checks the physics and course numbers. `test-lab-smoke.cjs` checks
the UI wiring in a mock DOM. `test-audio.cjs` checks the audio engine in a mock Web Audio
graph. No test renders a real browser page or plays real sound.

## Controls (HBL–007)

`W` thrust (stronger during an earned bonus) · `A/D` carve · `Shift+A/D` powerslide · `S+A/D` brake slide · opposite `A/D` countersteer · `S` brake, then reverse after a stop · `W+S` polarity lock · `Q` vertical boost, corner launch or wall/rail vault · hold `E` magnetic wall guidance or rail contact · `F` / `G` + direction flip / grab · `Shift+F` Halo Spin · `Z` Nacre Reversal (180° ground reversal) · `X` Pearl Pirouette (360° traveling ground spin) · hold `A` or `D` with `Z`/`X` to pick the spin direction · `Space` hop, timed landing brace, or tap when `LOCK NOW` shows for a perfect magnetic lock.

## Files

| File | Role |
|---|---|
| `index.html` | Redirect to the current lab (007) |
| `hoverboard-physics.js` | UMD physics module (`HoverboardPhysics`, also CommonJS) |
| `rooftop-course.js` | Course terrain, roofs, ramps, hills, walls and rails (`RooftopCourse`) |
| `cinematic-audio.js` | Procedural Web Audio engine (`HoverboardAudio`, browser and CommonJS) |
| `lab.js` | Dev lab UI, renderer, wake, sparks and camera |
| `lab.html` | Dev lab page |
| `Freedom-of-Movement-Lab-007.html` | Current self-contained prototype page |
| `HBL-007-Integration.md` | 007 design notes, reversal, flow circuit and reuse guide |
| `HBL-007-baseline.json` | 007 baseline tuning export |
| `physics-results.txt`, `ui-results.txt`, `audio-results.txt` | Test result logs from the 007 ZIP |
| `Carving-Freeride-Lab-006.html` | Previous self-contained prototype page |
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
| `test-lab-smoke.cjs` | Mock DOM UI smoke test |
| `test-audio.cjs` | Mock Web Audio graph test |

See `HBL-007-Integration.md` for the reversal and spin parameters, the five-stage flow
circuit, continuous contact transfers and integration notes.
