# angelboard-protolab

Prototype lab for AngelMech Hoverboard Dynamics (HBL–002, Rooftop Research). It is a
DOM-free physics module, a rooftop test course, and two browser labs. No build step and no dependencies.

## Run the labs

Open either file in a browser. Both work offline.

- `Hoverboard-Dynamics-Lab-002.html` — self-contained prototype (physics, course and UI in one file).
- `lab.html` — development lab that loads `hoverboard-physics.js`, `rooftop-course.js` and `lab.js`.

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

## Controls

`W` thrust · `A/D` turn · `S` brake · `S+A/D` brake carve · `W+S` polarity lock · `Space` hop · `F` + direction flip · `G` + direction grab · `Q` vertical thrust / edge impulse · `Shift+F` Halo Spin.

## Files

| File | Role |
|---|---|
| `hoverboard-physics.js` | UMD physics module (`HoverboardPhysics`, also CommonJS) |
| `rooftop-course.js` | Rooftop terrain, ramp and hill course (`RooftopCourse`) |
| `lab.js` | Dev lab UI and renderer |
| `lab.html` | Dev lab page |
| `Hoverboard-Dynamics-Lab-002.html` | Self-contained prototype page |
| `HBL-002-Integration.md` | Design notes, tuning table and reuse guide |
| `HBL-002-baseline.json` | Baseline tuning export (Coast profile) |
| `test-physics.cjs` | Physics and course tests |
| `test-lab-smoke.cjs` | Mock DOM UI smoke test |

See `HBL-002-Integration.md` for the terrain contract, events and integration notes.
