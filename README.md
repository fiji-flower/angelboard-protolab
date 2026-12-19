# angelboard-protolab

Prototype lab for AngelMech Hoverboard Dynamics. It holds the current HBL–006 prototype
(The Art of Carving — Vesper Drive // Trick Resonance): a DOM-free physics module, a
course module, an audio engine, and browser labs. It also keeps the HBL–002, HBL–003
and HBL–005 prototypes and notes for comparison. No build step and no dependencies.

## Run the labs

Open `Carving-Freeride-Lab-006.html` in a browser. It works offline.

- `Carving-Freeride-Lab-006.html` — current self-contained prototype.
- `lab.html` — current development lab that loads `hoverboard-physics.js`, `rooftop-course.js`, `cinematic-audio.js` and `lab.js`.
- `Cinematic-Freeride-Lab-005.html` — previous self-contained prototype (kept for comparison).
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

## Controls (HBL–006)

`W` thrust (stronger during the trick drive bonus) · `A/D` carve · `Shift+A/D` powerslide · `S+A/D` brake slide · opposite `A/D` countersteer · `S` brake, then reverse after a stop (R gear) · `W+S` polarity lock · `Q` vertical boost, corner launch or wall/rail vault · hold `E` magnetic wall guidance or wall/rail contact · `F` / `G` + direction flip / grab · `Shift+F` Halo Spin · `Space` hop or timed landing brace. On the right-hand wall, `D` climbs and `A` descends; the left-hand wall reverses them. A clean landed trick chain gives a timed drive bonus.

## Files

| File | Role |
|---|---|
| `index.html` | Redirect to the current lab (006) |
| `hoverboard-physics.js` | UMD physics module (`HoverboardPhysics`, also CommonJS) |
| `rooftop-course.js` | Course terrain, roofs, ramps, hills and wall facade (`RooftopCourse`) |
| `cinematic-audio.js` | Procedural Web Audio engine (`HoverboardAudio`, browser and CommonJS) |
| `lab.js` | Dev lab UI, renderer, wake, sparks and camera |
| `lab.html` | Dev lab page |
| `Carving-Freeride-Lab-006.html` | Current self-contained prototype page |
| `HBL-006-Integration.md` | 006 design notes, carving, trick resonance and reuse guide |
| `HBL-006-baseline.json` | 006 baseline tuning export |
| `physics-results.txt`, `ui-results.txt`, `audio-results.txt` | Test result logs from the 006 ZIP |
| `Cinematic-Freeride-Lab-005.html` | Previous self-contained prototype page |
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

See `HBL-006-Integration.md` for the carving parameters, trick resonance rules and
integration notes.
