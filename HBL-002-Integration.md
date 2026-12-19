---
title: "Hoverboard Dynamics Lab 002 — Rooftop Research"
aliases: [HBL-002, Rooftop Mobility]
status: experimental
tags: [angelmech, mobility, game-physics, laboratory]
---

# HBL–002 ⟡ Rooftop Research

> [!abstract] Design intent
> Fiji rides the contours of Angel City rather than treating its streets as a flat floor. Downhill gravity feeds momentum, magnetic braking preserves deliberate control, and skilled edge launches unlock vertical routes.

## Playtest protocol

1. Open `Hoverboard-Dynamics-Lab-002.html` in a browser (self-contained, no network).
2. Select **Roof approach**. Hold W down the central ramp. Press and hold Q when **Q NOW** appears; release Q after the jet fades. Continue toward the roof. As soon as **Rooftop reached** appears, hold W+S for magnetic polarity lock. 
3. Select **Hill start**. Coast downhill to measure gravity alone; reset the hill and hold W to compare. Adjust Downhill gravity and Target speed.
4. Reset ride. Hold Q from the flat deck. As soon as **HALO READY** appears, press Shift+F with Shift held first. The board rises overhead, spins twice, then returns to the soles. A good touchdown awards 400 points.
5. Export the tuning JSON and ride CSV for the next iteration.

> [!note] Controls
> W propulsion · A/D turn · S brake · S+A/D brake carve · W+S polarity lock · Space hop · F + direction board flip · G + direction grab · Q vertical thrust/edge impulse · Shift+F Halo Spin.

## Parameter study — baseline (Coast)

| Parameter | 001 → 002 / default | Meaning |
|---|---:|---|
| topSpeed | 24 → 40 m/s | Thrust falloff target (144 km/h), not a hard cap. Drag lowers sustained speed; hills can contribute extra speed. |
| slopeGain | 1.15× | Scales gravity projected onto sloped deck, active during suspension contact. |
| boostSpeed | 7.8 m/s | Minimum initial upward velocity for Q. |
| boostAccel | 16 m/s² | Additional upward acceleration while Q remains held. |
| boostDuration | 0.34 s | Maximum sustained burn. One burst per flight. |
| cornerBonus | 3.5 m/s | Additional edge impulse, plus approach-speed bonus capped at 1.2 m/s. |
| cornerMinSpeed | 8 m/s | Minimum edge approach speed. |
| cornerGrace | 0.15 s | Buffer after last valid launch-lip contact. |
| overheadMinHeight | 2.4 m | Required clearance above target hover height, not world altitude. |
| overheadTime | 1.05 s | Halo Spin choreography time. |

Halo eligibility additionally requires 0.20 s of airborne time, at least `overheadTime + 0.09` predicted airborne seconds remaining, and no conflicting active trick. Two turns complete at the top of the animation. A new Q thrust cannot be triggered until contact resumes. Use a directional F or G for previous moves without Shift.

### Course geometry

- Central launch ramp: x = −6…6, z = 12…24 m, height rising at 0.235 gradient; designated edge timing region z = 20.5…24, facing +Z.
- Solid roof: x = −12…12, z = 36…102 m, height 7.2 m. Approach with enough elevation to clear the wall. Roof touchdown has a dedicated event.
- Two continuous hill ridges: 11 m maximum surface height, 24 m cross-section width per ridge. Analytic X/Z slopes drive coasting acceleration. 
- Magnetic rail and low-grip drift zones remain available.

## Reuse in AngelMech

The module is DOM-free UMD JavaScript exposing `HoverboardPhysics` in a classic browser script and CommonJS exports in Node. This is a game-feel simulator, not real magnetic-levitation engineering. The lab renderer is a schematic Canvas perspective view with a placeholder Fiji; it is not the production game model.

```html
<script src="hoverboard-physics.js"></script>
<script src="rooftop-course.js"></script>
```

```js
const P = window.HoverboardPhysics;
const tuning = { ...P.defaults };
const rider = P.createState(tuning, { x: 0, z: -28 });
// Call once each frame from the host update loop:
P.advance(rider, {
  w: keys.w, a: keys.a, s: keys.s, d: keys.d,
  q: keys.q, f: keys.f, g: keys.g,
  hop: keys.space, overhead: keys.shift && keys.f
}, Math.min(deltaSeconds, 0.1), tuning, window.RooftopCourse.terrain);
// Render rider.x, rider.y, rider.z, rider.yaw, rider.roll, rider.pitch.
// For the board, add rider.overheadLift and rider.overheadYaw.
// For the avatar, keep the torso independent of overhead board transforms.
// Process rider.events immediately after advance.
```

Coordinates: +Y up, +Z forward when yaw=0. `advance` uses maximum 1/120 s physics substeps. Time is in seconds; positions in meters; angles in radians. Use one call per animation tick; `events` is cleared at the start of each call.

### Adapt the terrain contract

Supply your own function `terrain(x,z,rider)` returning:

```js
{
  height: groundY,
  slopeX: dHeightDx,
  slopeZ: dHeightDz,
  magnet: 1,
  grip: 1,
  name: "Coastal roadway",
  // OPTIONAL designed takeoff lip:
  launch: true,
  launchDirection: [0, 1],
  // OPTIONAL simple raised solid roof at this world location:
  roofHeight: 7.2,
  roofName: "Workshop rooftop",
  solidRoof: true
}
```

Only mark approved edges/launch surfaces as launch zones. For complex building geometry, substitute the game's actual swept character/board collision system for this single-heightfield + simple solid-roof collision. The lab does not perform wall climbing, multi-floor collision, true body ragdoll, mesh collision, or route generation. It does not change the current AngelMech build.

### Animator and feedback hooks

- `boost` event (corner boolean): vertical jet, capacitor flash, distinct corner impulse audio.
- `roof-landing`: roof touchdown feedback; increase traversal progress if relevant.
- `overhead`: Halo Spin choreography starts.
- `trick-denied`: show a concise need-air cue.
- `landing`: clean flag, points and tricks.
- `telemetry.cornerReady`, `telemetry.overheadReady`: gate input cue.
- `overheadLift` (meters), `overheadYaw` (radians), `overhead.progress`: drive the raised deck separately from the body.
- `telemetry.slopeAccel`, `telemetry.boost`: tune grade response and thrust.
- `qUsed`, `burn`: capacitor UI.
- `roofLandings`, `onRoof`: test instrumentation.

## Test evidence

Run `node test-physics.cjs` and `node test-lab-smoke.cjs` from the extracted source folder (Node only, no dependencies).

- Original hover, inertia, brakes, carving, grabs and flips regression tests passed.
- Coast profile completed both marked roof approaches and stopped on the deck using polarity lock; peak heights ~17.4 m and ~17.1 m above world datum.
- Flat wall approach does not pass through the roof.
- A ridge start reached 5.18 m/s after two seconds of coasting; flat ground remained stationary.
- Sustained flat W for ten seconds reached 117.3 km/h, with 40 m/s thrust-falloff target.
- Shift+F is denied on ground; held Q enables it; tested clean landing for 400 points.
- Q cannot repeat during the same flight; it recharges at landing.
- Simulated DOM/canvas test exercised roof warning/timing cues, keyboard and hill shortcut.
- Actual browser rendering and human input feel remain to be playtested; numerical and mock UI tests are not a visual review.

> [!important] Next implementation decision
> Treat this tuning as experimental rather than locked canon until Fiji's actual city scale, collision meshes, and camera are validated. Preserve HBL–001 as the comparison baseline.

## Suggested Obsidian home

`AngelMech / 04 – Systems & Mechanics / Mobility / Hoverboard Dynamics / HBL-002 — Rooftop Research.md`

Link to [[HBL-001 — Hoverboard Dynamics]], [[Fiji]], [[Coonglove & Glass]], and future [[Angel City — Traversal Routes]]. Keep source and versioned tuning exports next to the note, not inside a narrative canon folder.
