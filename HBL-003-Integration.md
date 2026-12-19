---
title: "HBL–003 — Vesper Arc & The Art of Landing"
aliases: [Magnetic Wall Riding, The Art of Landing, HBL-003]
status: experimental
tags: [angelmech, mobility, hoverboard, game-physics, laboratory]
---

# HBL–003 ⟡ Vesper Arc & The Art of Landing

> [!abstract] Design intent
> Make Fiji's board feel like a creative extension of her body. The streets, curves and architecture should serve as invitations to choreograph momentum, not merely obstacles. A skillful rider can travel seamlessly from propulsion to a magnetic facade, vault into a trick chain, and preserve momentum on touchdown.

## Playtest — magnetic wall riding

1. Choose **Wall approach**. Hold **W + E** to accelerate along the guided diagonal approach.
2. After FIELD LATCHED appears, hold **D** to climb the bank and the vertical facade. Hold **A** to descend back into the lane. Keep E held while attached. The field meter drains as contact is maintained.
3. Once the board is high on the wall, press **Q** for a vault away from the face. Releasing **E** without Q is a softer dismount. A depleted/overloaded field, low momentum or the end of the facade also causes a release.
4. Press **F** or **G** in midair to continue the wall ride as a combo. When the final rotation has completed, use another F with a different direction, or attach a grab. **Shift+F** retains the previously established air-height requirement for Halo Spin.
5. As LAND NOW illuminates, tap **Space**. A well-aligned, completed trick with a timely brace receives perfect momentum retention.

> [!note] Wall approach
> The local prototype marks a right-hand facade. D climbs and A descends on that facade. The code supports a mirrored left-hand wall through `side:-1`; on the mirrored side those inputs mirror. This is not arbitrary mesh-surface attachment.

## Playtest — precision landing

1. Choose **Landing test**. The board starts rolling forward at 12 m/s.
2. Hold Q for about a third of a second, then release. The marked cream pad ahead is the target.
3. Press F, release it when the animation finishes, and press F again with a directional key to choose another flip. Hold and release G to add a grab. Don't begin a trick unless it can finish.
4. Wait for **SPACE · LAND NOW**, then tap Space. Do not hold Space from takeoff: this is an input-edge timing mechanic.
5. Compare the grade, retained horizontal momentum, score, and best chain. Try an untimed run, mistimed rotation, and brake-assisted approach.

## Landing grades

| Grade | Conditions | Default horizontal retention |
|---|---|---:|
| Precision | Well aligned, completed tricks, timed brace, marked landing pad | 100% |
| Perfect | Same as precision off a pad | 100% |
| Clean | Completed, aligned flight without perfect timing | 91% |
| Hard | Completed/aligned but high downward impact without a timed brace | 72% |
| Rough | Incomplete rotation or excessive heading mismatch | 53% |

The retention factor applies to the *horizontal velocity immediately before touchdown*. Drag, air control, braking and collisions still affect speed during the ride. Precision adds 200 points, perfect adds 100 points; additional distinct tricks apply a 15% per additional distinct name combo multiplier, capped at 1.75×. Wall ride points are awarded upon a clean touchdown after a sufficiently long ride with >30° bank. Halo Spin remains one per flight. A completed regular flip can chain into another; a grab can be released and performed again. Repeated tricks do not increase the distinct-name multiplier.

## Proposed parameters

| Wall parameter | Baseline | Purpose |
|---|---:|---|
| wallMinSpeed | 7 m/s | Minimum approach speed; release at 65% of threshold |
| wallClimbAccel | 17 m/s² | Tangential climb command |
| wallHoldTime | 2.4 s | Nominal field reserve duration; actual drain scales with load |
| wallFieldG | 4.8 g | Maximum normal-field demand |
| wallPopSpeed | 6.5 m/s | Q impulse away from the face (plus vertical assistance) |
| wallCaptureRange | 1.8 m | Entry-cue preview distance before the start of the curve |
| landingWindow | 0.39 s | Approximate predicted touchdown timing window |
| perfectRetention | 1.00 | Perfect / precision horizontal velocity multiplier |
| cleanRetention | 0.91 | Clean landing multiplier |
| hardRetention | 0.72 | Untimed high-impact landing multiplier |

Walls use a circular 9 m radius concave transition from ground to a 90° vertical facade, extending another 3 m upward. The board center follows the arc offset by hover clearance; gravity acts along the cross-section, and normal-field demand includes gravity, centripetal load, and a fictional adhesion preload. The wall is 57 m long (z 54…111), with extra runout after it. Magnetic reserve recharges on ground contact, not in the air. An optional short orientation recovery blends toward a level board following dismount. This is a game-feel simulation, not real magnetic-levitation engineering.

## Implementation package

Load the DOM-free UMD module `hoverboard-physics.js` before your own renderer. The course source is an independent reusable example. The full HTML is standalone and runs offline. The renderer is a schematic Canvas perspective implementation, not production Fiji art.

```js
const P = window.HoverboardPhysics;
const player = P.createState(P.defaults);
P.advance(player, {
  w: keys.w, a: keys.a, s: keys.s, d: keys.d,
  e: keys.e, q: keys.q, f: keys.f, g: keys.g,
  hop: keys.space, overhead: keys.shift && keys.f
}, deltaSeconds, tuning, terrain);
// Consume player.events immediately after each advance call.
// Render position: player.x/y/z; wall orientation and trick data below.
```

### Terrain metadata contract

Retain the HBL–002 heightfield and roof contract; add a wall descriptor inside the intended capture zone and precision pad labels inside the target area.

```js
return {
  height: groundY, slopeX: dHeightDx, slopeZ: dHeightDz,
  magnet: 1, grip: 1, name: 'Street',
  wall: nearFacade ? {
    id: 'vesper-arc', name: 'Vesper Arc facade',
    x0: 38, z0: 54, z1: 111,
    radius: 9, verticalHeight: 3, side: 1
  } : null,
  landingTarget: insideFloorPad ? 'Tidal precision pad' : null,
  // optional existing roof metadata
  roofHeight: insideRoof ? 7.2 : undefined,
  roofTarget: insideRoofPad ? 'Roof precision pad' : null
};
```

For the module's simple one-sided analytic collision and attachment, the wall is aligned along world Z and the arc rises toward +X (side=1) or −X (side=−1). Keep the descriptor available to the simulation along the whole approach/face. Use your game engine's swept collision and surface queries for arbitrary rotated, convex, compound, moving, or obstructed architectural meshes. Avoid mounting every wall indiscriminately; explicitly author valid magnetic surfaces with readable signage.

### Animation and telemetry

- `wall`: active contact state with surface, arc distance u, tangential velocities vu/vz, time, distance, max angle.
- `wallTilt`: signed angle in radians from up, including recovery after detach.
- `wallHeading`: facing in tangent plane while attached; use normal and tangent basis from `P.wallPose(surface,u,hoverHeight)` rather than simply twisting world yaw. Orient rider and board to the same contact plane while attached.
- `wallCharge`: normalized charge reserve; `wallRides`, `wallBestAngle` (degrees), `wallDistance` (completed ride meters).
- `telemetry.wallReady`, `wallAngle` (degrees), `wallLoad` (g), `wallCharge`; `telemetry.landingReady` for timed brace UI.
- `landingGrade`, `landingRetention`, `precisionLandings`, `perfectLandings`, `lastChain`, `maxChain`.
- `wall-enter` event: facade ID; `wall-exit`: reason, pop, angle, distance.
- `landing-brace` event: valid timing; `landing`: completion, points, grade, retention, target, impact, chain, multiplier.
- Old rooftop, corner, flip, grab, Halo Spin, magnetic control, tune import/export and CSV behavior remain.

## Verification and limits

Run `node test-physics.cjs` and `node test-lab-smoke.cjs` in the extracted source folder; no dependencies.

- Regression: existing HBL–002 suspension, propulsion, drag, brakes, hills, rooftop routes, flips, grabs, Halo Spin and recharge passed.
- Full facade ride reached 90.0° and 50.68 m of path before auto-release at the end.
- Intentional latch, not latching without E, Q vault into clean kickflip, voluntary release, low-speed release, field depletion and overload passed.
- Precision rolling-start route: Kickflip + Heel flip + Indy grab completed for 690 points, 100% retention. Equivalent untimed chain retained 91%.
- Mock DOM/Canvas route exercised keyboard input, wall and landing shortcuts, wall and landing cues, vault, aerial chain and precision feedback. Real browser rendering and human timing have not been visually verified.
- HBL–003 is separate from HBL–001/002 and not yet patched into the main AngelMech game. Parameters, key choice, and fictional wall naming are design proposals.

## Suggested vault home

`AngelMech / 04 – Systems & Mechanics / Mobility / Hoverboard Dynamics / HBL-003 — Vesper Arc & The Art of Landing.md`

Related: [[HBL-002 — Rooftop Research]], [[Fiji]], [[Angel City — Traversal Routes]].
