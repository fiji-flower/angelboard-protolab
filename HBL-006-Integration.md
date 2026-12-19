---
title: "HBL–006 — The Art of Carving"
aliases: [The Art of Carving, HBL-006, Trick Resonance, Carving Freeride]
status: experimental
tags: [angelmech, mobility, hoverboard, carving, resonance, laboratory]
---

# HBL–006 ⟡ The Art of Carving
## Vesper Drive // Trick Resonance

> [!abstract] Design intent
> Fiji should be able to sculpt a turn with her momentum, rather than lose control whenever the board changes direction. A well-landed trick returns energy to propulsion. The camera follows her board orientation, not the sign of its velocity.

> [!tip] Playtest sequence
> 1. Open the standalone HTML. Click the canvas or press a movement key to activate sound.
> 2. Choose **Carve practice**, accelerate with W, then hold W + Shift + D for a right powerslide. Try left as well.
> 3. Release Shift and use the opposite direction when the countersteer cue lights; release the steering key as the board straightens.
> 4. Try S + A/D for a slower braking slide.
> 5. From Reset, tap F, let the kickflip complete and land. The gold drive bonus appears; hold W immediately to use it.
> 6. Choose Wall approach, hold W + E. Magnetic guidance brings the board into the arc. Keep E held and W supplied to climb; D increases climb and A descends on the right-hand wall. The left-hand facade reverses those directions. Q vaults; release E to detach.

> [!info] Controls
> | Input | Result |
> |---|---|
> | W | Forward propulsion; amplified while drive bonus active |
> | A / D | Regular carve |
> | Shift + A/D | Powerslide at speed; W can remain held |
> | S + A/D | Brake slide at speed |
> | Opposite A / D | Countersteer; release Shift to restore grip |
> | S | Brake, then reverse after near-stop |
> | W + S | Polarity lock; no reverse |
> | Q | Vertical boost; timed corner launch; wall/rail vault |
> | Hold E | Magnetic wall guidance / wall or rail contact |
> | F / G + direction | Flip / grab, including automatic pop |
> | Shift + F | Halo Spin when airborne and cleared |
> | Space | Hop or timed landing brace |

## Chapter 01 — Expressive carving

> [!note] Dynamics
> Slip is the angle between board heading and velocity. A/D normally redirects travel through lateral grip. Shift + A/D lowers lateral grip and increases yaw response, allowing the board to turn across its velocity. S + A/D provides a braking slide; both require minimum forward momentum. Countersteering toward the velocity vector restores traction and redirects a portion of lateral momentum without adding kinetic energy. Slip-angle taper prevents excessive steering while the slide is already near its limit.
>
> | Parameter | Proposed baseline |
> |---|---:|
> | driftMinSpeed | 8 m/s (28.8 km/h) |
> | driftTurnGain | 1.65 × |
> | driftBrakeFactor | 0.38 × |
> | driftMaxAngle | 1.05 rad (~60°) |
> | driftRecover | 4.8 s⁻¹ |
> | counterGrip | 1.45 × |
> | driftMomentum | 0.65 |
>
> Peak slide angle is tracked in degrees; exit/entry speed is a ratio, not conserved momentum (W can accelerate during a slide). A test at 22.18 m/s reached 56.9° slip and recovered with a 93.8% exit/entry speed ratio. This is one deterministic test, not a universal outcome.

## Chapter 02 — Trick Resonance

> [!success] Earned propulsion
> A completed, clean trick chain activates a timed drive bonus. HARD or ROUGH landings, and jumps with no trick, do not award it. Wall or rail trick chains qualify when cleanly landed. The buff persists for a fixed interval; it amplifies W traction on the deck only, not reverse, rail/wall thrust, or airborne thrust.
>
> | Landing grade | Additional W thrust | Duration | Target-speed factor |
> |---|---:|---:|---:|
> | CLEAN | +26% | 2.50 s | 1.091 |
> | PERFECT / PRECISION | +42% | 3.125 s | 1.147 |
> | HARD / ROUGH / empty hop | none | — | 1 |
>
> Repeated qualifying landings refresh the timer without additive stacking. The stronger bonus is retained if still active. The target speed is a propulsion falloff parameter, not a hard speed cap. No automatic acceleration occurs when W is released. Gold wake, a crystalline chord, and the corner countdown mark an active reward. Tuning sliders: trickBuffTime, trickBuffPower, perfectBuffPower.
>
> Deterministic clean-flip test: after 0.5 s of W from stationary, the buffed board hit 5.77 m/s versus 4.58 m/s unbuffed.

## Chapter 03 — Magnetic wall guidance

> [!note] Entry and contact
> Hold E near the correct facade while moving along it. The guide applies bounded lateral acceleration instead of snapping the board from a distance; the HUD differentiates guidance and actual latch. The curve climbs automatically when W is supplied, with additional directional control. E remains mandatory, and field capacity, speed, overload, and facade end still govern release.
>
> | Parameter | HBL–006 |
> |---|---:|
> | wallMinSpeed | 5.5 m/s |
> | wallCaptureRange | 4.4 m |
> | wallCaptureAccel | 12 m/s² |
> | wallAutoClimb | 0.58 × |
> | wallHoldTime | 3.0 s |
> | wallFieldG | 5.6 g |
>
> Parallel tests arrived from both sides without manual steering (54.3° and 82.6° auto climb respectively). The old manually steered full 90° test still passes.

## Chapter 04 — Camera & Vesper Drive audio

> [!example] Cinematic tuning
> - Camera follows board yaw even in reverse. There is no velocity-driven 180° flip. Reverse stationary dwell is now 0.08 s, measured 0.083 s at the simulation step. W+S still locks.
> - Camera motion defaults to 90%, with speed-sensitive pullback, banking, forward look-ahead, FOV, boost lift, and landing response. Reduced-motion preference and survey mode retain the previous exceptions.
> - Sound volume defaults to 75%; drive base is raised into a more audible range, fundamental and crystalline harmonics strengthened, and the stereo glass chamber adds a ~1.8-second diffuse resonance tail. A separate compressor stages peaks. Actual loudness depends on device and browser.
> - New slide, countersteer and clean-trick events add spectral tones; contact sounds respond to drift. Existing Q/flip/grab/rail/wall/landing/halo sounds are preserved but amplified and lengthened.
> - Purple contact sparks and wakes identify sliding; gold signals the earned propulsion effect.

## Chapter 05 — Implementation

> [!abstract] Files and interface
> Use the standalone HTML directly, or import scripts in order: hoverboard-physics.js, rooftop-course.js, cinematic-audio.js, then lab.js (example host). The modules use original procedural graphics/audio and do not require a network connection. The 216 × 432 m district and its existing routes are preserved; the Carve practice shortcut adds a safe starting position.
>
> The physics module exposes HoverboardPhysics.createState, defaults, presets, terrainAt, advance, and step. Inputs now include `shift` separately from `overhead: keys.shift && keys.f`.
>
> ```js
> const P = window.HoverboardPhysics;
> const S = P.createState(P.defaults);
> function update(dt, keys, terrain) {
>   P.advance(S, {
>     w: keys.w, a: keys.a, s: keys.s, d: keys.d,
>     e: keys.e, q: keys.q, f: keys.f, g: keys.g,
>     shift: keys.shift, hop: keys.space,
>     overhead: keys.shift && keys.f
>   }, dt, P.defaults, terrain);
>   // Call audio.update and route each S.events to audio.event.
> }
> ```
>
> State hooks: slidePhase, driftBlend, slideCount, slideBest (degrees), slideExitRetention, counterCount, counterActive, wallGuiding, buffUntil, buffPower, buffCount. Events: slide-enter, slide-exit, countersteer, trick-buff, reverse-engage, and all previous events. During wall/rail branches, read the bonus directly from state.buffUntil - state.time.
>
> Camera integration: use board yaw as chase heading, never add π when signed forward velocity becomes negative. No full camera flip on reverse. HBL-006 tuning export records all new parameters, CSV includes slip, slide phase/count, countersteers and buff time/power. Existing audio APIs remain available; call unlock on a trusted gesture and setActive(false) when paused.

## Chapter 06 — Validation & next step

> [!warning] Experimental game-feel model
> Physics regression tests cover clean and rough landings, both wall approaches, 90° wall climbing, slides, countersteering, acceleration advantage, expiry, no buff for empty hops, all four rails, rooftops, reverse, and air restrictions. Mock DOM/Canvas and Web Audio tests exercise the interface and graph wiring. Actual browser rendering performance and acoustic playback must be validated on device. The tuning choices are experimental and have not been applied to the primary AngelMech build.

## Obsidian archive

> [!quote] Suggested path
> `AngelMech / 04 – Systems & Mechanics / Mobility / Hoverboard Dynamics / HBL-006 — The Art of Carving.md`
>
> Related: [[HBL-005 — Cinematic Freeride]], [[HBL-004 — Coastal Freeride Laboratory]], [[HBL-003 — The Art of Landing]], [[Fiji]], [[The Coastal Symphony]].
