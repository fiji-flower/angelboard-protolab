# angelboard-protolab

Prototype lab for AngelMech Hoverboard Dynamics. It holds the current HBL–005 prototype
(Cinematic Freeride — Vesper Drive // Chromatic Wake): a DOM-free physics module, a
course module, an audio engine, and browser labs. It also keeps the HBL–002 and HBL–003
prototypes and notes for comparison. No build step and no dependencies.

## Run the labs

Open `Cinematic-Freeride-Lab-005.html` in a browser. It works offline.

- `Cinematic-Freeride-Lab-005.html` — current self-contained prototype.
- `lab.html` — current development lab that loads `hoverboard-physics.js`, `rooftop-course.js`, `cinematic-audio.js` and `lab.js`.
- `Hoverboard-Dynamics-Lab-003.html` — previous self-contained prototype (kept for comparison).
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

## Controls (HBL–005)

`W` thrust · `A/D` turn · `S` brake, hold at a stop for reverse (R gear) · `S+A/D` brake carve · `W+S` polarity lock · `Space` hop · `F` + direction flip · `G` + direction grab · `Q` vertical thrust / edge impulse / wall vault · `E` magnetic wall latch · `Shift+F` Halo Spin. On the right-hand facade, `D` climbs and `A` descends. Tap `Space` when `LAND NOW` shows for a timed landing. The lab also has controls for chromatic wake, trail persistence, magnetic sparks, camera motion and sound volume.

## Files

| File | Role |
|---|---|
| `index.html` | Redirect to the current lab (005) |
| `hoverboard-physics.js` | UMD physics module (`HoverboardPhysics`, also CommonJS) |
| `rooftop-course.js` | Course terrain, roofs, ramps, hills and wall facade (`RooftopCourse`) |
| `cinematic-audio.js` | Procedural Web Audio engine (`HoverboardAudio`, browser and CommonJS) |
| `lab.js` | Dev lab UI, renderer, wake, sparks and camera |
| `lab.html` | Dev lab page |
| `Cinematic-Freeride-Lab-005.html` | Current self-contained prototype page |
| `HBL-005-Integration.md` | 005 design notes, reverse drive, audio and reuse guide |
| `HBL-005-baseline.json` | 005 baseline tuning export |
| `Hoverboard-Dynamics-Lab-003.html` | Previous self-contained prototype page |
| `HBL-003-Integration.md` | 003 design notes, landing grades and reuse guide |
| `HBL-003-baseline.json` | 003 baseline tuning export (Coast profile) |
| `Hoverboard-Dynamics-Lab-002.html` | Older self-contained prototype page |
| `HBL-002-Integration.md` | 002 design notes |
| `HBL-002-baseline.json` | 002 baseline tuning export |
| `test-physics.cjs` | Physics and course tests |
| `test-lab-smoke.cjs` | Mock DOM UI smoke test |
| `test-audio.cjs` | Mock Web Audio graph test |

See `HBL-005-Integration.md` for the reverse drive parameters, cinematic layer, audio
palette and integration notes.
