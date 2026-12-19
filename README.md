# angelboard-protolab

Prototype lab for AngelMech Hoverboard Dynamics. It holds the current HBL–003 prototype
(Vesper Arc & The Art of Landing): a DOM-free physics module, a course module, and two
browser labs. It also keeps the HBL–002 prototype and notes for comparison. No build step and no dependencies.

## Run the labs

Open `Hoverboard-Dynamics-Lab-003.html` in a browser. It works offline.

- `Hoverboard-Dynamics-Lab-003.html` — current self-contained prototype.
- `lab.html` — current development lab that loads `hoverboard-physics.js`, `rooftop-course.js` and `lab.js`.
- `Hoverboard-Dynamics-Lab-002.html` — previous self-contained prototype (kept for comparison).

## Run the tests

```sh
npm test
```

Or run each test directly:

```sh
node test-physics.cjs
node test-lab-smoke.cjs
```

`test-physics.cjs` checks the physics and course numbers. `test-lab-smoke.cjs` checks the UI wiring in a mock DOM. Neither test renders a real browser page.

## Controls (HBL–003)

`W` thrust · `A/D` turn · `S` brake · `S+A/D` brake carve · `W+S` polarity lock · `Space` hop · `F` + direction flip · `G` + direction grab · `Q` vertical thrust / edge impulse / wall vault · `E` magnetic wall latch · `Shift+F` Halo Spin. On the right-hand facade, `D` climbs and `A` descends. Tap `Space` when `LAND NOW` shows for a timed landing.

## Files

| File | Role |
|---|---|
| `index.html` | Redirect to the current lab (003) |
| `hoverboard-physics.js` | UMD physics module (`HoverboardPhysics`, also CommonJS) |
| `rooftop-course.js` | Course terrain, roof, ramp, hills and wall facade (`RooftopCourse`) |
| `lab.js` | Dev lab UI and renderer |
| `lab.html` | Dev lab page |
| `Hoverboard-Dynamics-Lab-003.html` | Current self-contained prototype page |
| `HBL-003-Integration.md` | 003 design notes, landing grades and reuse guide |
| `HBL-003-baseline.json` | 003 baseline tuning export (Coast profile) |
| `Hoverboard-Dynamics-Lab-002.html` | Previous self-contained prototype page |
| `HBL-002-Integration.md` | 002 design notes |
| `HBL-002-baseline.json` | 002 baseline tuning export |
| `test-physics.cjs` | Physics and course tests |
| `test-lab-smoke.cjs` | Mock DOM UI smoke test |

See `HBL-003-Integration.md` for the terrain contract, wall metadata, events and integration notes.
