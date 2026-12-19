---
title: "HBL-007 RC1B — The Art of Reversal"
tags: [angelmech, mobility, hoverboard, controls]
cssclasses: [nacre-mobility-foundry]
baseline: HBL-007-RC1
status: release-candidate
---

> [!nmf-banner] THE ART OF REVERSAL
> **HBL–007 / RC1B — Directional intent patch**
>
> Preserve the approved movement system. Make the direction of each ground spin intentional.

> [!nmf-mechanics] I · Controls
> - **A + Z:** left 180° Nacre Reversal.
> - **D + Z:** right 180° Nacre Reversal.
> - **A + X / D + X:** left/right 360° Pearl Pirouette, keeping travel direction.
> - A or D may be tapped and released before Z or X. The intended side stays remembered, even while coasting.
> - One held steering key takes priority. With both held, the last deliberate keyboard/touch press wins; automatic key repeat does not steal the selection.
> - The corner cue displays LEFT or RIGHT before entry and during the spin.
> - During a spin, steering may set the next selection but cannot switch the active rotation. A new ride with no steering history starts with RIGHT.
> - Space at LOCK NOW still rewards a perfectly timed exit.

> [!nmf-implementation] II · Host integration
> The physics module remains DOM-free. Pass `input.a` and `input.d` as normal. Optionally pass `input.spinSteer` as -1 (left) or +1 (right) to carry the latest genuine steering intent, including key taps between simulation steps. The lab records keyboard press edges and touch pointer downs, excluding auto-repeat, and uses a single held steering key when applicable.
>
> `state.spinDirection` is the next spin's preferred side; `state.groundSpin.sign` is the immutable active rotation side. The new input selection runs before the original movement/contact simulation. Both Z and X share this rule.
>
> Install the patched `hoverboard-physics.js` and matching `lab.js` from the ZIP (or use the self-contained HTML). No numeric physics tuning has changed. Camera, course, audio, all shell geometry and material rendering are unchanged. Previous tuning exports are compatible.

> [!nmf-thorn] III · Thornscript — Lance's room
> **NMF–05 / Cybersigilism**
>
> Placement direction requested by the creator: Thornscript should appear in Lance's room. It is the current favorite design, with Moonmilk a close second.
>
> Proposed treatment: display it vertically in a magnetic suspension bracket, at a slight angle so the forked talons and mirrored silver tracery are visible. Give it a restrained acid-chartreuse standby glow against a darker wall. Allow close-up inspection of the original geometry and underside; no new lore about its ownership, origin, or whether Fiji rides it is assumed yet.
>
> This is a placement/design note, not an implemented room edit. The NMF–001 mesh remains the same original design.

> [!nmf-archive] IV · Regression and release
> Momentum, flip/grab timing, landing buffs, wall rides, rail grinds, reverse, carving, roof and flow routes retain the baseline mechanics. Tests target both turn directions, released steering, simultaneous input ordering, quick taps, active spin latching, and momentum retention. See packaged test results for the measured simulation outcomes. Mock DOM/audio tests are not full interactive browser or audio hardware tests.
>
> Keep RC1 as a rollback; use RC1B as the next playtest. Suggested note folder: `04 – Systems & Mechanics / Mobility / HBL–007`. Thornscript's room placement may also be linked from [[Nacre Mobility Foundry]] and Lance's room design note.
