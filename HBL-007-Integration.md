---
title: "HBL–007 — The Freedom of Movement"
aliases: [HBL-007, The Art of Reversal, Nacre Reversal, Pearl Pirouette, Freedom of Movement]
status: experimental
tags: [angelmech, mobility, hoverboard, laboratory, carving, flow, resonance]
---

# HBL–007 ⟡ The Freedom of Movement
## The Art of Reversal // Black Sand Cove

> [!abstract] Design intent
> Fiji's board should feel like a musical instrument: guiding, redirecting and carrying energy from one gesture to the next. A turn can become a trick; a wall can become a rail; an elevated route can become a playground. The player's movement choices are expressive, not separate minigames.

## 01 — The Art of Reversal

> [!example] Nacre Reversal · 180°
> Press Z when the ground spin cue lights. Hold A or D at initiation to choose left or right (otherwise the previous spin direction is reused, initially right). Fiji's actual horizontal velocity rotates continuously through a U-turn, instead of being negated in a single frame. Yaw follows the redirected velocity, and the board overshoots slightly in the animation to communicate magnetic edge-slip. The camera follows the real turn, not a sudden reverse-gear flip.
>
> In the baseline flat test at 22.18 m/s entry speed, the exit speed is 21.83 m/s (98.4% retained). No W thrust acts during the rotation; speed can change on slopes or in collisions.

> [!example] Pearl Pirouette · 360°
> Press X while moving on the ground. Hold A or D at initiation to select direction. Fiji and the deck make a full traveling pirouette while the trajectory continues forward. Ground-spin visual yaw is independent of the physics heading and chase camera. A 360° spin ends facing the original travel direction; it is intentionally not a reversal.
>
> Baseline flat test at 22.18 m/s: 21.81 m/s on exit (98.3% retained). The camera does not make a full revolution with the board.

> [!success] Perfect magnetic lock
> The animated ring and corner HUD track spin progress. Tap Space when LOCK NOW lights near the last 27% of the rotation. A clean completed spin earns the existing +26% W propulsion bonus for 2.5 seconds; a perfect lock earns +42% for 3.125 seconds. There is no forced launch, additive stacking or repeated trigger from holding Z/X. A failed/interrupting spin earns no reward. S, Q, F/G, or entering a magnetic surface can interrupt the ground rotation. Spins require ground contact, forward motion and minimum speed; there is a short recovery interval between spins.

> [!note] Proposed parameters
> | Key | Baseline | Description |
> |---|---:|---|
> | spinMinSpeed | 7.5 m/s | 27 km/h eligibility |
> | spin180Time | 0.88 s | Base turn duration, increases by 1.8% per m/s above 12 m/s |
> | spin360Time | 1.08 s | Traveling spin duration |
> | spinDrag | 0.12 × | Fraction of normal coast drag during spin |
> | spinLockWindow | 0.27 | Final fraction eligible for Space lock |
> | spinCooldown | 0.75 s | Time before another spin |
>
> This is a game-feel approximation of active magnetic redirection, not a real vehicle simulation. The turn has finite travel distance and retains magnitude, not the vector direction. It does not guarantee retention on slopes, obstacles or interrupted maneuvers.

## 02 — The Freedom of Movement

> [!tip] Flow circuit · five-stage beginner line
> Choose **Flow circuit**. Hold W + E continuously without steering.
>
> Vesper Arc wall → Vesper transfer spine (gold rail) → Tideglass annex roof → Moonspire transfer bridge (lavender rail) → Moonspire Overlook roof.
>
> The first rail catches the glide from the curved facade. The annex is lengthened northward to create a usable landing/run-out and a second elevated connection. Release E to skip the next rail; brake, carve, or vault to improvise. The two original shortcuts and all other 006 practice routes remain.
>
> The measured baseline run reaches both rooftops in 9.36 simulated seconds. Wall-exit to first rail capture takes 0.167 s. Both soft roof landings retain 98% of horizontal speed; the first landed wall+grind chain earns a buff. The second grind and landing renew it. The real-time duration depends on frame rate and player input.

> [!tip] Flow circuit · six-stage advanced line
> From the same start, initially hold W alone. When the slide cue lights (roughly 8–9 m/s), briefly hold Shift + D with W (approximately 0.24 seconds in testing). Release Shift and D, then hold W + E. This adds a powered carve ahead of the five linked stages.
>
> Try branching off with Q on a rail or wall, F/G in the air, and E to reattach nearby; land or choose another direction. A ground spin can follow a clean exit where sufficient space exists. Perfect locks and landings retain the same earned-boost system.

> [!info] Continuous contact transitions
> - Airborne rail capture uses an enlarged, local 3D reach and requires alignment with the rail, speed, completed rotations and held E. A fraction of the safe tangential redirection preserves speed rather than discarding all lateral components. Rail capture does not erase completed airborne trick entries.
> - Airborne wall capture finds a compatible analytic wall pose within reach, verifies approach/normal velocity and rejects unfinished flips/halo rotations. Completed airborne trick entries persist through the latch.
> - Transfers between different rails can use a shorter recovery interval; the same rail retains its normal re-capture cooldown.
> - Low-impact, aligned rail/wall-to-deck landings within a 1.2 second exit window retain up to 98% baseline speed. Rough/hard grades still lose momentum and end the flow.
> - All transfers require deliberate E. There is no map teleport or automatic capture of distant surfaces. Existing wall reserve and overload rules remain.

> [!note] Proposed transfer tuning
> | Key | Baseline |
> |---|---:|
> | transferReach | 2.10 m |
> | transferRedirect | 0.65 |
> | transferLandingRetention | 0.98 |
> | airWallReach | 1.55 m |
> | flowWindow | 4.00 s |
>
> Flow tracks unique linked move/surface stages (carve, each spin type, wall ID, rail ID, roof ID, vault, and clean aerial trick landing). Sustained contact or carving refreshes the grace window. Stopping or rough/hard landings end the current chain; a gap greater than the grace window ends it unless actively performing a sustained move. Best line and total unique links remain until reset. Repeating the same stage in an active line does not inflate the count. Flow is a practice metric, not an additional score multiplier.

## 03 — Controls

> [!summary] Complete keyboard map
> | Input | Action |
> |---|---|
> | W | Propel; use earned buff |
> | S | Brake → reverse when stopped |
> | A / D | Carve, choose spin direction |
> | Shift + A/D | Powerslide |
> | S + A/D | Brake slide |
> | W + S | Polarity lock |
> | Z + optional A/D | 180° reversal |
> | X + optional A/D | 360° traveling pirouette |
> | Space | Hop, timed landing brace, or timed spin lock |
> | Q | Propel up, timed lip boost, wall/rail vault |
> | E held | Wall/rail guide, latch or transfer |
> | F / G + direction | Flip / grab |
> | Shift + F | Halo Spin |
> | R | Reset ride |
> | P | Pause |
>
> New touch buttons mirror Z and X. All 006 controls remain. The Space lock applies only while spinning; outside the spin it retains its 006 behavior.

## 04 — Cinematic feedback

> [!example] Vesper Drive
> 90% camera motion and 75% sound volume remain the defaults. In reverse gear, the view does not turn 180° just because travel velocity is negative. For Z, the camera smoothly follows the actual U-turn; X leaves the chase axis independent of the visual spin.
>
> A luminous segmented ring communicates spin progress, and the crystal tone sequence marks the lock and completion. Flow links produce an ascending resonant chime. A gold wake identifies earned thrust; ice-blue/violet arcs and sparks identify ground spins. The live Flow panel below the minimap displays the line and remaining link grace. Existing reduced-motion preference, FX toggle, sound/mute control, camera mode and graphical parameters remain.

## 05 — Implementation contract

> [!abstract] Source package
> Open Freedom-of-Movement-Lab-007.html directly in a browser, or load hoverboard-physics.js, rooftop-course.js, cinematic-audio.js, then lab.js (the example host). All visuals and audio are procedural, with no network dependency.
>
> ```js
> const P = window.HoverboardPhysics;
> const S = P.createState(P.defaults);
> function tick(dt, keys, terrain) {
>   P.advance(S, {
>     w: keys.w, s: keys.s, a: keys.a, d: keys.d,
>     shift: keys.shift, e: keys.e, q: keys.q,
>     f: keys.f, g: keys.g, hop: keys.space,
>     turn180: keys.z, turn360: keys.x,
>     overhead: keys.shift && keys.f
>   }, dt, P.defaults, terrain);
> }
> ```
>
> Use state.yaw for chase camera and physics course; render board and rider at state.yaw + state.groundSpinYaw (wall poses use existing wallHeading/wallTilt). For rail or wall entry, state transitions remain deterministic; state.groundSpin is null when inactive. Key state follows rising edges. New telemetry: spinReady, spinLockReady, flowCount, flowBest. New state: spinName, spinCount, spinPerfect, spinGrade, spinRetention, spinCooldown, groundSpin, groundSpinYaw, flowTags, flowBest, flowTotal, flowLastAt. Events: spin-enter, spin-lock, spin-exit, spin-denied, flow-link, plus existing events; route each through HoverboardAudio.Engine.event() if audio is enabled.
>
> Export settings and ride CSV include all new tuning and performance metrics. Source zip contains the test scripts and baseline JSON. Preserve HBL–006 separately; HBL–007 is an experimental branch, not an integration into the main AngelMech game.

## 06 — Validation & open questions

> [!warning] Playtesting required
> Deterministic physics tests passed: both spin directions, speed retention, clean/perfect buff, cancellation, no held-key retrigger, local airborne wall capture (including no E and unfinished flip rejection), five-stage line and six-stage carve entry. All pre-existing roof, wall, rail, reverse, slide, landing and buff regression tests passed. Mock DOM/UI keyboard tests verified timing and flow indicators. Mock Web Audio graph verified new event envelopes. Actual Canvas renderer snapshots were generated for a spin, first rail and final rooftop and inspected. A real headless browser executable could not launch in this workspace; live browser performance and headphone playback remain unverified.
>
> These controls, timing windows, route additions and retention values are new proposals. User playtesting will determine which become canonical.

## Suggested Obsidian home

> [!quote] Archive
> `AngelMech / 04 – Systems & Mechanics / Mobility / Hoverboard Dynamics / HBL-007 — The Freedom of Movement.md`
>
> Related: [[HBL-006 — The Art of Carving]], [[HBL-005 — Cinematic Freeride]], [[HBL-004 — Coastal Freeride Laboratory]], [[HBL-003 — The Art of Landing]], [[Fiji]].
