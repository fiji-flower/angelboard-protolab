---
title: "HBL–005 — Cinematic Freeride"
aliases: [Vesper Drive, Chromatic Wake, Cinematic Freeride, HBL-005]
status: experimental
tags: [angelmech, mobility, hoverboard, audio, camera, laboratory]
---

# HBL–005 ⟡ Cinematic Freeride
## Vesper Drive // Chromatic Wake

> [!abstract] Design intent
> Movement should have an audible and visual identity. Fiji's board leaves luminous traces in the air, magnetic edges spark when the field presses against a surface, and camera motion reflects momentum without taking away control. HBL–004's course and all existing timing cues remain intact.

## Playtest

Open the standalone HTML file locally in a modern browser. Click the game canvas or press a ride key to activate the original procedural audio. Sound is armed by default and browsers may require a trusted interaction; the Sound button can explicitly activate or mute it. FX and audio settings are independent of the ride profile, so comparisons can be made on the same physics.

- **Longline speedway** — W, accelerate, coast, carve and brake. Compare the dynamic wake and increasing wind/pitch at higher speeds.
- **Pearl cable** — W+E to latch, inspect chromatic contact sparks, then Q to vault. F/G to chain tricks, Space at LAND NOW.
- **Roof approach** — W and Q NOW at the ramp lip; precision landing cues remain highlighted.
- **Reverse test** — W to move, release W and hold S. The board brakes to a stop, briefly holds, then enters R gear and travels backward without a 180° board turn. The chase camera eases toward the new travel direction. Tap or hold W to return to forward travel. W+S remains polarity lock; release S before accelerating forward.
- Compare FX On/Off and the Camera motion slider. Browser reduced-motion preference defaults camera motion to zero and disables peripheral streaks; survey mode also disables banking and FOV effects.

## Reverse drive — proposed parameters

| Field | Baseline | Meaning |
|---|---:|---|
| reverseSpeed | 6.5 m/s | Reverse propulsion falloff target (23.4 km/h, not a hard cap on downhill motion) |
| reverseThrust | 0.48 | Reverse thrust relative to profile |
| reverseDelay | 0.28 s | Continuous stationary dwell before shifting into R |
| reverseStopSpeed | 0.16 m/s | Stop threshold for dwell |

Reverse requires ground contact and S without W, Q, flip, grab, hop or Halo input. S brakes first. The stop timer resets if movement exceeds the threshold or S is released. Reverse traction is excluded while airborne and on magnetic wall/rail latches. W while traveling backward applies braking first, then forward propulsion; W+S always requests polarity lock. A/D steer in reverse according to backing direction. Reverse is a low-speed positional adjustment, not a separate high-speed travel mode. At low speed on a slope, gravity may still affect drift.

Test results: from a forward ride, the measured stop-to-reverse interval was 0.283 s; sustained reverse reached 21.9 km/h with the baseline. Pressing W returned to forward movement; W+S stopped and held the board without reverse. All previous movement, trick, rail and roof tests passed with the revised behavior.

## Cinematic layer — user controls

| Control | Default | Function |
|---|---:|---|
| Chromatic wake | 100% | Strength of luminous twin trails and peripheral speed veil |
| Trail persistence | 0.95 s | World-space wake history |
| Magnetic sparks | 100% | Contact and event particle rate/brightness |
| Camera motion | 65% | Ease, subtle bank, speed-sensitive FOV and boosts/landings; zero by default with reduced-motion preference |
| Sound volume | 55% | Master level of procedural soundtrack and effects |

- Wake: world-space samples from the board's twin edges, ~35 ms minimum interval, smoothly aging spectral hues and layered screen-composited glow. No tethered fixed-length ribbon; bends and air motion preserve actual travel history.
- Sparks: capped, short-lived particles from grinding, wall contact, braking, boosts, rail/wall latches, reverse shift and touchdown. Color varies by event (mint, lavender, pink, warm highlights).
- Camera: smooth chase heading in reverse, subtle banking, speed-responsive pullback and widening, forward look-ahead; gentle Q lift/recovery and landing dip. No forced shake. Survey disables cinematic banking/widening. FX can be disabled at any time.
- HUD: D/N/R/L gear, S brake/reverse dwell cue, existing corner/rail/flip/Halo/landing timing indicators.

## Vesper Drive audio palette

Original Web Audio synthesis, offline and without samples or external dependencies. The engine is in a separate reusable browser/CommonJS source file.

- **Drive fundamental:** triangle sub tone tracks speed, load and reverse; sine harmonic layers at 2.01× and 3.005× add crystalline resonance.
- **Flow noise:** filtered seeded noise responds to speed and vertical thrust.
- **Magnetic contact:** rail, wall and braking intensity modulate filtered texture and an extra harmonic rail tone.
- **Events:** ascending glass/triangle Q boost, paired latch tones, wall/rail vault chirp, flip/grab ticks, Halo glissando, low landing thump, consonant perfect/precision chime, reverse shift sound and shortcut chime.
- Smoothed AudioParam updates, restrained gain staging and dynamics compression keep the layer continuous. Stereo pan follows lean. Master mute, volume and pause/focus handling are independent from physics. No browser AudioContext is created until user interaction.

## Integration contract

The ZIP contains the source modules used by the standalone HTML. Preserve previous HBL–004 course data. The physical module remains DOM-free and original geometry metadata is unchanged. Load scripts in order:

```html
<script src="hoverboard-physics.js"></script>
<script src="rooftop-course.js"></script>
<script src="cinematic-audio.js"></script>
<!-- host frame/render script -->
```

```js
const P = window.HoverboardPhysics;
const S = P.createState(P.defaults);
const drive = new window.HoverboardAudio.Engine(window.AudioContext || window.webkitAudioContext);
// Invoke unlock from a trusted user gesture:
// await drive.unlock();
function tick(dt, keys, terrain, tuning) {
  P.advance(S,{w:keys.w,s:keys.s,a:keys.a,d:keys.d,
    e:keys.e,q:keys.q,f:keys.f,g:keys.g,
    hop:keys.space,overhead:keys.shift && keys.f},dt,tuning,terrain);
  drive.update(S,tuning);
  for (const event of S.events) drive.event(event,S);
}
```

Host hooks:
- `state.reverse`, `reverseHold`, `reverseAt`, signed `forwardSpeed`.
- `telemetry.driveGear`, `reverseReady`, `reverseProgress`.
- `reverse-engage` event when the timer completes.
- `HoverboardAudio.mixFor(state,params)`: pure parameter mapping for an alternate audio implementation.
- `Engine.unlock()`, `setEnabled(boolean)`, `setVolume(0…1)`, `setActive(boolean)`, `update()`, `event()`. Pause with setActive(false), resume with setActive(true). Audio graph is initialized once.
- Wake, sparks and camera examples live in lab.js; production can transfer the same world-space sampling and event hooks into its renderer. An engine with richer collisions and avatar rig is still required.

Export JSON now includes cinematic settings and reverse parameters, CSV includes signed forward speed and reverse flag. FX do not modify thrust, drag, speed, ground collision, or timing windows.

## Validation

Node physics regression tests passed including the new reverse dwell, cap, forward transition, steering, lock, airborne exclusion, all existing roof and rail routes and precision trick chains. Mock DOM/Canvas tests exercised the keyboard controls, new gear indicator, cinematic toggle, and old timing cues. Mock Web Audio graph tests exercised unlock/graph reuse, speed/load response, event envelopes, volume, mute and pause. Canvas renders were generated and visually inspected at cruise, rail contact and reverse. Real browser visual performance and acoustic playback were not available for verification; user playtesting of sound balance and final camera feel remains necessary.

HBL–005 is separate from HBL–001 through HBL–004 and has not been integrated into the main AngelMech build. The camera tuning, sound design, reverse rate, and FX styling are experimental selections.

## Suggested Obsidian home

`AngelMech / 04 – Systems & Mechanics / Mobility / Hoverboard Dynamics / HBL-005 — Cinematic Freeride.md`

Related: [[HBL-004 — Coastal Freeride Laboratory]], [[HBL-003 — Vesper Arc & The Art of Landing]], [[The Coastal Symphony]], [[Fiji]].
