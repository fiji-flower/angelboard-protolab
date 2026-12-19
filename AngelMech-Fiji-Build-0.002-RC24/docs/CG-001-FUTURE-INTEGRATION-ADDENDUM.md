---
cssclasses:
  - ghost-dossier
  - chromatic-resonance
record-id: CG-INT-001
project: AngelMech
baseline: Build 0.002 RC21
status: Source-reconciled implementation specification
implementation-status: Not implemented
date: 2026-12-18
tags:
  - angelmech
  - jelly-ghost
  - meridian
  - coastal-symphony
  - encounters
  - build-contract
---

# THE COLOR OF COMING HOME
`CG-001 // ENCOUNTER + COASTAL SYMPHONY INTEGRATION`

Read with [[AngelMech - Coonglove & Glass - Build Implementation Contract]], [[Coonglove & Glass - Source Geometry Addendum]], [[Coonglove & Glass - Architecture]], [[JG-001-Nacre-Droplet]], and [[The Coastal Symphony]].

> [!important] Scope and precedence
> The supplied RC21 ZIP remains the protected baseline. Creator's approval to remove the central blocking section of the East Pier railing is confirmed for the next build. The remaining rail wings, old deck, arcade, previous encounters, controls, and saves are preserved. This addendum specifies implementation; no code, audio source, or original archive has been modified. Exact script and protected lore in the implementation contract remain authoritative. Rhythm balance, new inlet detail, positional parameters and voice profile below are playtest defaults, not new canon.

## 01 // Source audit and integration rules

| RC21 source | Existing behavior | CG-001 adaptation |
| --- | --- | --- |
| data/disc.js, data/quiet-after.js | Room anchors, item records, independent dialogue data | Add self-contained CG data; keep arcade room id `shop` unchanged |
| interface.js say/drawLine/stopSpeech | Fast dialogue, focused object, independent choices, E/Space/Enter, W/S/A/D/arrows | Give CG stable line/cue IDs, safe scene checkpoints, explicit close/escape handler. Nonblocking Phase 01 uses a small ambient subtitle, not say() which locks movement |
| interface.js findNear hook/interact | E interaction and Q cycling | Register jellyGhost, meridianDisplay, west/north portals; dynamic ghost reach, filtered per encounter stage |
| interface.js inspect | Full WASD/arrow hold, mouse/touch rotation, zoom/reset | Reuse real turntable; add explicit continuation callback to gift and noninventory shard. Existing received path closes to exploration and receiver alone supports conversation continuation |
| interface.js milestone/toast | Existing 200%-saturated friendship treatment; one toast slot | Queue distinct relationship and location notifications; no replacement race or simultaneous overlap |
| explorer.js | Movement/360° orbit, near check chiefly on travel, actor root Y0, camera focus | Update moving ghost position + reach at bounded frequency even when Fiji stands still. Separate two-shot and dance camera; restore free orbit and position |
| models.js, engine.js | Procedural geometry, dynamic objects, two renderer paths | New Jelly ghost, glass shard, crystal; contained internal currents, sorted alpha surfaces. Preserve old model and material behavior |
| sound.js | One AudioContext, tone synthesis, world surf/thunder, character voice, ambience duck | Add spatial stem and local sound buses inside same context. Select JG voice by object identity, not ??? (which currently invokes Nullo TTS) |
| memory.js, expansion.js | Format-2 memory, IDs filtered against data catalog | Add validated CG state defaults/migration and transactional unique item; preserve old keys and item ids |
| fieldmap.js | Room and discovery-related pins | Cove/shop/discovery pins, no premature identity reveal; no quest marker |

Use exact existing controls; no separate app or new disconnected quiz. Legacy renderer fallbacks and sound/motion preferences remain valid. The Chromatic Echo HTML is a morphology/audio visual reference. **Its old multiple-choice quiz and automated walking are superseded.**

## 02 // Encounter state machine

The main story outcome is the accessible glasshouse. Entry to the eastern pier is free as in RC21; the service-gate key, Nullo friendship, Keeper re-entry, completed dance and crystal are never predicates of this route. Respect current weather (including an active storm) and existing thunder/wetness; CG must not set the Nullo storm-cleared flag or fabricate a previously completed encounter.

Stage checkpoints are written at safe boundaries, not during rendering. The player can leave at every optional hub or interrupt a conversation and return. Save only completed observations; interrupted dialogue resumes from its most recent safe stage when re-engaged. No continuous forced scene retriggers on room reload.

| Phase | Activation | Player/scene result | Safe checkpoint |
| --- | --- | --- | --- |
| 01 Other end | First crossing new pier toward the cove; near X43 on run | Small subtitle “Oh.” / “That looks so bizarre...” with active walking, distant shop silhouette, passive cyan trench markings | approachSeen |
| 02 Something in water | Reach landing, center of interest near (51.7,22.55) | JG rises, stops in response to Fiji, expands peach and releases bubbles, existing exact Fiji lines | sighted |
| 03 Contact | E / interact with JG when in reach | Reciprocal head/body tilt, mirrored posture, exaggerated second tilt, no speaking by ghost | contacted |
| 04 Topics | End of contact | 3 independent branches, completed markers, leave/continue available without exhausting them | topics |
| 05 Traveling light | Continue from hub | Cyan pulse in actual Meridian marking/display; JG responds with a related, not identical, color/pulse movement | travelingLight |
| 06 Chromatic Echo | E inspect physical Meridian display, then exact exchange | Passive electrical route / timing reference / local report. No network operation, no exam | observed |
| 06b Dance invitation | After observation | First spoken line, yes/no choices. No if/until-win gating | invited |
| 07 Familiar fragment | Continue / decline / return from dance | JG offers viewing of her own retained glass; 3D turntable; return to conversation | fragmentSeen |
| 08 Path | Finish fragment | Walk at player's own pace, companion swims nearby and waits | escort |
| 09 Glasshouse | Approach west entry after required observation/fragment beats | Familiar latch; unlock both portals permanently, enter west | accessUnlocked |
| 10 First return | First accessible crossing | Ghost stays in inlet; Fiji enters, ocean muffles, looks at two workstations, straightens object, “...Okay.” | firstVisitComplete |

Use the approved dialogue verbatim from §07–08 in the contract, including “Okay. You're definitely fucking with me.”, “We used to make this color.”, and the pause in Phase 10. No flashback or explanation of Lance's fate. Scene directions are animation metadata, not additional narrator chatter.

At Phase 04 each completed branch returns to selection; A/B/C optional. A introduces submerged piece; Phase 07 introduces it if skipped. Same fragment model and ownership. On later visits, do not replay the first-time surprise or full story. Default interaction leads to the recurring invitation. If user abandons first scene before Phase 09 and approaches west door directly, give a contextual return-to-inlet affordance, not “locked gate” or a dance requirement. Do not block adjacent path or garden exploration.

### Dialogue/animation mapping

- Phase 02: mint rest → attention → peach effervescent delight. Body follows then pauses, internal color moves before release of few rising bubbles.
- Phase 03: Fiji tilt cue → JG tilt within bounds → return neutral → exaggerated mirror; allow movement and expression to be readable. No Nullo-style glitches or antenna halo.
- Topic A: dive, illuminate fragment, rotate it in body, two pulses. B: drift toward shelter, lavender outward ripple. C: held stillness, mischievous head tilt, colorful bubbles.
- Phase 05: local display cyan, ghost's internal cyan band followed by lavender and warm yellow, quiet focus; not identical or confirmed language.
- Phase 06b: anticipatory nod, first spoken invitation; expressive rising color along membrane. Phase 07: interior fragment illumination, turn toward light, soft settle.
- Phase 08: autonomous swim followed by waiting; Phase 09–10: soft nacre shimmer, quiet recognition, watch Fiji pass into shop.
- Stage directions should run concurrently with E/Space dialogue, using stable cue IDs instead of string matching. Short animation hold only as needed for first response; no extended forced waiting. Respect prefers-reduced-motion.

### Voice assignment (proposed)

Fiji uses existing chatter. JG-001 has a distinct **Bubble syllables** profile with occasional gentle Glass chime harmonics when calm or delighted. Silent color/tilt responses before first spoken line. After first line, phonetic chatter supports the written utterance, not the Nullo synthetic voice. Existing global character-voice and dialogue settings still apply. In RC21 both voiceStyle and dialogue() map ??? to Nullo; pass stable character identity and restrict Nullo's spoken robotic TTS to signalGhost. Keep displayed name `???` during dialogue and `Unknown Jelly Ghost` in relationship/map records; no name reveal. Nonconversational observations use previously approved quieter thought sound.

## 03 // The Chromatic Echo dance

This is a small **optional, in-world musical exchange**, not a memory quiz or lesson. The gesture is the point, not demonstrating proficiency. At the approved first speech cue:

**Fiji:** Do you wanna dance with me?

**`???`:** the pleasure is mine, my lady. would you like to dance tho?

Fiji wording is the proposed line already in the contract. JG line exact creator wording; once initial encounter is available, repeat as default invitation on later visits. Choice: Yes / Maybe another time. Declining resumes Phase 07 (or exploration on revisit). Name remains unknown.

### Round schedule and scoring

Derive the exchange from actual source timing (39.90, 40.35, 41.25 s in Rail & latch, gaps 0.45 / 0.90). One round = 16.5 seconds, 12 target beats, 4 phrases at base times 2, 6, 10, 14 seconds. Cue first phrase before first tap, clear ring motion and marker. Phrase shapes alternate by completed-round index; round 2 reverses intervals as a fictional improvisation by JG, not another recovered recording.

| Phrase form | Offsets from each base | Absolute first phrase |
| --- | --- | --- |
| Echo | 0, 0.45, 1.35 | 2.00, 2.45, 3.35 |
| Answer | 0, 0.90, 1.35 | 2.00, 2.90, 3.35 |

Add these offsets to each of the four bases. Window ±0.18 s; one accepted hit per target; pass with ≥9/12 hits and ≤3 stray taps. Proposed stray-tap cap prevents mashing through the exercise while allowing misses; show both counts gently, no individual harsh buzz. Reject key repeat, held-key carryover and duplicate pointer/click. 90 ms debounce (shorter than minimum beat gap) for repeated input. Timing targets do not overlap. Difficulty numbers are test values, not mandatory permanent balance. Optional wider 0.24 s window in assisted timing mode with nearest-unmatched target rule; visual equivalent always available, no reward difference. Never use color alone to communicate hit state.

- Begin only after Yes and input release; two-second lead-in. Start the next round only on explicit E/Space/click Continue, then release-to-arm.
- Space / tap or click the actual beat target during the active round. E or visible Leave opens a pause/leave choice; Escape leaves/pause safely. Confirm/continue after results uses E/Space/Enter without also scoring a beat.
- World camera stays on Fiji and JG; use one compact nonmodal game surface (analogous to frequency404), no full-screen disconnected quiz. Movement pauses but environment, water, JG and ambient sound continue. Target pulse can be drawn near ghost/on water with UI marker visible on small screens. Reduced-motion uses accumulating/static timing marks with a gentle color change, no rapid flashes.
- Use a monotonic shared transport. If audio available, schedule brief musical events on existing AudioContext and map timestamps via getOutputTimestamp when supported (or estimated latency; no double subtraction). Visual and input use same audible timebase. When muted or audio unavailable, use performance.now timeline. No reliance on setInterval precision or frame count. On blur, visibility loss, modal interruption or audio suspension cancel scheduled notes and mark round interrupted; retry from start without counting a loss or duplicate win. Do not treat lost focus as a completed round.
- Target timing cue uses soft taps using original motif or isolated excerpts from that recording; add a new melodic answer using D/A/E palette, avoid replaying entire 72s stems. Duck only score layers ~40% during dance, retain low surf and room continuity. Feedback soft chime on success, quiet ripple for miss. End by relaxing back into ambient mix.

### Reward logic

Cumulative two completed successful rounds across visits (wins never reset when player fails, declines or leaves). Per invitation/retry block, after three completed failures offer **Keep dancing / Move on**. Keep dancing resets failure counter only; Move on resumes story/exploration. Voluntary abort is not a loss. After prize, continue unlimited optional dance and score for fun; no second prize.

On second win: grant inventory item and `crystalGranted` together in a single serialized save, set receipt pending. Display actual gift, exact speech:

**`???`:** this came out of the meridian one day... keep it...

**ITEM RECEIVED · UNIDENTIFIED MERIDIAN CRYSTAL**. Original 3D object designed as a small irregular translucent iridescent mineral-like shard; material depiction is fictional, no definitive composition. Use existing item-received panel, full rotation via W/A/S/D, arrows, drag, zoom, reset, touch. No price or credits changes. Continue explicitly resumes Phase 07 or free exploration from repeat dance. Esc/back does the same safe continuation; do not bypass state update. Never trigger another item grant on reopening receipt. If interrupted after grant but before acknowledgement, resume receipt once on next JG interaction, not automatically on unrelated room load.

The familiar creamy pink glass fragment is a **separate prop** from the prize. Inspect in 3D without adding to inventory or showing ITEM RECEIVED. The Jelly keeps it. Dedicated inspector metadata avoids exposing it as a collectible.

## 04 // Persistent state and recovery

Use existing format:2. New nested state is scoped, versioned if needed, validated on restore; never reuse Nullo's `friendshipStage`, prior `best`, `serviceGateUnlocked` or other flags.

```text
cg001:
  stage: enum (approach → contacted → topics → observed → invited → fragmentSeen → escort → accessUnlocked → complete)
  approachSeen, firstSpeechSeen, jellyEncountered: booleans
  topicsSeen: array of unique A/B/C
  dance:
    successfulRounds: integer clamped 0..2
    crystalGranted: boolean
    receiptAcknowledged: boolean
coonglove:
  accessUnlocked, discovered, firstVisitComplete: booleans
```

Optional additional explicit checkpoint for sighted/travelingLight if useful. Transient attempt failures, stage-local input timers, audio graph nodes, animated position and camera not saved. Persist region checkpoint rather than exact moving ghost position. Sanitize unknown fields; if prior inventory contains unique crystal, restore grant flag/wins safely; if grant flag committed but inventory lost, restore unique item once. If older card lacks CG fields, defaults only; retain all prior RC21 fields and original format. Closing title/reload must not replay completed rewards, speech cues or unlock notifications.

Relationship + location completion: after Phase 10, set Encountered milestone and discovered flags once. Queue two separate notifications using approved chromatic lettering/rings: NEW CONNECTION ESTABLISHED / Unknown Jelly Ghost / ENCOUNTERED and LOCATION DISCOVERED / Coonglove & Glass. Do not show the second over the first; keep reduced-motion fallback. Distinguish permanent latch access (Phase 09) from completed first visit (Phase 10); if reload inside, finish brief return on next appropriate interaction rather than leave player stuck. No forced new journal text beyond approved archive content.

## 05 // JG-001 morphology and environmental behavior

Canonical visual direction: Nacre Droplet, not an invented redesign. Local available `JG-001-Echo.json` preserves width127, height100, asym95, thick91, clear37, iris94, light73, speed146, turb94, bubbles67, intensity99, response178, recovery4, innerSize95. Screenshot reconstruction remains approximate; real reviewed look is authority. Camera zoom135 and yaw0.4 are preview parameters. Hesitation is preview expression, not permanent mood.

Use an illustrative 3D base height ~0.55 m, nominal width ~0.70 m before expression deformation, adjust against original morphology and Fiji framing. Preserve gently undulating translucent body, creamy pastel outer membrane, internal colored current filaments, and bubbles. JG is water-associated, not permanently tethered to Fiji; no pet acquisition, no Nullo-inspired glitch or halo. For every frame:
1. Define shared deforming volume in normalized coordinates (envelope R(theta,phi,t), local ellipsoid), including squash/stretch, asymmetry and tilt.
2. Transform all internal curves, bubbles, fragment and highlight centers using same local deformation and rotation; bound geometry plus its own thickness to inner signed distance. Inner-size setting .95 is a preference, not a guarantee of containment.
3. Clamp or shrink internal geometry using at least small membrane safety margin (start ~5% normalized radius plus primitive radius, verify). Use GPU clipping if available or bounded CPU vertices with conservative margin for both renderers, not 2D clipping applied after constructing an unbounded 3D object. Keep fragment silhouette inside membrane at maximal contraction. External released bubbles deliberately enter water/air and fade; they are not protruding internal mesh.
4. Animate internal currents more slowly at rest, brighter and faster during interest, coherent bands at concentration, brief compress-expand for laugh, waves synced to dance. Saturation selectively applied to internal current/halo of light on water — no excessive global flash, no bright warning coloration for normal emotions.

### Water route / proposed coastal inlet

The shop's west door is about 4.6 m inland from the existing shore; without a water pocket, the Jelly cannot remain within conversation distance without traversing land. Add a shallow tidal notch along north side of approach, subtract from cove's dry polygon and keep connected to ocean. This is a **small proposed geometry refinement** to §03 of CG-GEO-001, not change to building location.

World X/Z vertices (metres):

```text
(53.10,16.80) (54.60,16.70) (56.70,17.10)
(56.80,18.00) (54.90,18.15) (53.10,17.90)
```

Water plane remains Y≈−1.05. Dark tidal rocks/plants frame notch, but no prop collider enters path. Approved shop path is (53.389,23.21) → (58,19.21). Inlet nearest vertex to that path is ~1.70 m; retain 3 m clear approach, and avoid carving underneath the shop. Proposed Meridian device at (54.9,24.0), passive low-profile mount on southern land side; its center is 1.59 m from path center, so keep physical mount flush/embedded outside main walking footprint. Previous display position (56.7,21) was too close to the route. Reach about 2.0–2.5 m from adjacent safe ground, never requires stepping into water.

| Behavior / point | World X,Z | Notes |
| --- | --- | --- |
| Initial water contact | 52.05,21.20 | Visible from quay, Fiji stop near 51.7,22.55 |
| Following bend | 52.60,20.65 | Ghost stops near display side |
| Inlet approach | 52.60,17.40 | Swim along coast |
| Inlet mouth | 53.40,17.35 | Continuous connected water |
| Inlet middle | 54.80,17.35 | Pause / follow |
| West entrance resting pocket | 56.35,17.55 | About 2.3 m from door; future repeat dance here |

These are water centerlines, not dry navigation targets. Ghost root may rise from Y−0.95 at submerge to ~−0.35 while interacting, so her silhouette and Fiji's downward attention read in two-shot. Raise or tilt camera to see her near waterline, not camera inside water. Use ghost visual width ~0.7 m and reduce width modestly on passage if needed. Actual shape deformation and particle containment require visual testing.

Follow: select next reachable wet waypoint based on Fiji's progress, speed target 1.2–1.8 m/s with easing and brief anticipation (Fiji 2.85 m/s). No constant pursuit, no fixed chase timer. If player pauses, JG pauses, investigates a rock or glass, or softly bobs. If player retreats, she waits at nearest appropriate water pocket and later rejoins. No instant visible teleport or moving ghost through solid cove; use off-camera submerge/re-emerge only when sensible. At door, wait outside; return invitations always reachable without entering water. Pool relocation deferred. During storm, weather responds normally; JG may shelter closer to inlet rocks, no invented lightning-danger state or forced reset. 
Numerical test of dry path with notch and approved land apron: 1 m-radius sampled circumference remained dry along original walking centerline. Proposed wet waypoint chain sampled every .025 m: radius .30 and .35 m remained in water; .40 m failed at final point, so use the conservative width or widen just wet pocket if modeling demands. This is design geometry checking only, not collision, animation or actual playtest.

## 06 // Coastal Symphony — actual source integration

The six MP3s in local source correspond byte-for-byte to the six embedded base64 tracks in `Coastal-Symphony-Lab.html`. Verified decoded duration 72.0 s (MP3 container ~72.048 s); use decoded sample-relative timing. Reference stereo mix is `The-Coastal-Symphony.mp3`. Do not loop the complete mix on top of its component tracks.

| Index | Source layer | Source crop (s) | Spatial use |
| --- | --- | --- | --- |
| 0 | Surf | 14–23, crossfade loop | Existing coast surf gradually crossfades to this on new pier; lower/darker behind headland |
| 1 | Arcade | 0–12, feathered loop / excerpts | Very local muffled exterior doorway; original RC21 indoor music unchanged |
| 2 | Harps | 36–48, musical loop | Offshore to Tide Head; fade to sparse distant tail in cove |
| 3 | Rail & latch | 39.65–43.50, one-shot | Play once near local sill on approach; motif at 39.90/40.35/41.25. No repeated loop |
| 4 | Overtones | 48–60, crossfade loop | Behind headland, soft supporting harmonics |
| 5 | Glass | 61.80–72, one-shot | First view/entry of glasshouse; A/E/higher A at 62.00/62.45/63.35 |

Source crop endpoints are initial proposals, inspect audio tails and audition seam before shipping. 0.5–0.8 s overlap/crossfade on ambient loops (equal-power, stagger voices), preserve musical phrase and do not cut ringing notes; actual source clips retain pitches. Original D/A/E open harmony; F-sharp belongs to arcade passage, fades away approaching shop. Motif relationship is an observed quotation, **not proof of a paranormal cause**.

### Mixer and spatial zones

Existing audio: RC21 uses one AudioContext, master gain (~0.4 × volume), compressor, separate dialogueBus and ambienceBus; current synth scheduler plays a generic melody for any nonshop/nonupstairs room. Extend same graph rather than launching another music player. Add `coastalMusicBus` and `coastalEnvironmentBus` upstream of ambienceBus, with Music/Environment controls respected independently; existing dialogue duck and global mute remain authoritative. Stop scheduling legacy exterior synth notes as coastPresence rises, fade already active music; leave arcade/lounges and legacy storm audio intact. Do not duplicate synthetic surf and recorded surf at full level. Crossfade at seam and return in reverse. Preserve existing thunder level even if score volume lowered.

| Region | Approx source locator | Audio behavior |
| --- | --- | --- |
| Arcade exterior | actual door (2.83,−4) | Quiet muffled Arcade reference near door only, crossfade with old outdoor tone bed; no double score. Inside preserve original arcade and lounge music |
| Legacy pier → new run | (26,13.71) | Change gradually over X24–33, restricted to east pier (not Nullo alley); recorded surf enters, arcade long gone by seam |
| Extended run | X33–47, Z≈13.71 | Harps gradually audible, quieter than surf close to seam; allow silent gaps |
| Tide Head | X47.56–51.33, Z15.68–22.07 | Strongest offshore harps, first rail/latch one-shot near local sill, visible pulse if appropriate |
| Quay/cove | X53.39+, near path | Filter surf and lower harps behind rock; bring overtones gently up |
| Glasshouse approach | around (58,19.21) | Local glass phrase once per approach/entry episode; do not double play at entry |
| Inside | coonglove room | Muffled retained surf coherent with outside; separate low waterfall, tank pump and greenhouse leaf/water sounds; no looping exterior musical phrase |
| Conservatory | main partition at Z25.71+ | Local waterfall tail, canopy/rustle, Moon Pool soft splash, subtle airy resonance; no constant wall-of-music |

Use listener at Fiji world X/Z (not camera) to keep rotating camera from radically changing loudness. For localized sound use world-relative position and optional StereoPanner orientation from facing/camera yaw, gentle bounded stereo pan, lowpass for shelter and glass, spatial gain smoothsteps. Ramp gains over .3–1.2 s, update at approximately 10 Hz from movement and room transitions. Arm latch motif only on entering a small radius (~2 m), disarm until leaving outer radius (~5 m); a tail may finish naturally when leaving. Glass phrase similarly debounced for entire approach/entry, re-arm after fully leaving the shop vicinity rather than on every threshold tick. Retain surf source playing silently or at low gain across room transition instead of reset; indoor sounds include synthesized/local water and pump beds, not falsely label surf excerpt as a real waterfall.

Numerical starting gains relative to unmodified stem files before per-bus preference (audition and adjust): surf .85, arcade .30, harps .18–.28, rail .25, overtones .25, glass .16–.24. Decoded RMS and peaks verified per track; Harps and Glass have loud peaks (about −2.8/−2.4 dBFS in mono analysis), so retain conservative gain and avoid limiter pumping. These are proposals, not measured final game mix. The lab audio is genuine project source; packaging should name the assets by stem, keep source untouched and ship local files (no network requirement), lazy decode once on user gesture. If audio fails, game and visual motif continue silently. Preserve audio enabled/mute, master, music, environment, dialogue, notifications, browser gesture recovery. On tab hide pause transient rhythm and stop scheduler work; resume without restarting entire score or replaying one-shots.

## 07 // Acceptance tests

| Test | Required result |
| --- | --- |
| Fresh or legacy save | Old route, all arcade/Nullo flags/credits/inventory unaffected; new pier accessible with correct rail opening |
| All branch combinations | Each independently returns to menu; skipped topic A still yields shard scene |
| Decline/leave dance | Continue through shard, escort, door and entry; no failure counted on abort |
| 2 victories across reloads | One unique crystal, receipt resumes if pending, no duplicate after replay |
| 3 failures | Retry/move on choices; wins persist, no relationship loss or lock |
| Held Space, pointer and mobile | No double inputs, no tap from preceding dialogue, no skipped phase |
| Blur, mute, no WebAudio | Correct paused/aborted semantics, visual timing, safe scene continuation |
| Item inspection | Full continuous WASD/arrow/touch rotation for both props; only prize enters inventory; E/Space/Esc correct callback |
| Coast route | JG never clips membrane or shore, keeps distance/waits, remains reachable at inlet; player walks freely |
| Both renderers | Glass, currents, water and particle bounds distinguishable; reduced motion and manual camera restored |
| Sound | Stop/wait/turn back/door/reload; no doubled music or repeated cue triggers; legacy thunder/arcade unchanged |
| Milestone and lore | Ordered once-only notices, JG identity undisclosed, no new explanation of Meridian, Lance or Tuesday |

## 08 // Verification and limits

Completed this design audit: actual RC21 interface, explorer, save, model/renderer and sound code inspected; actual six Coastal Symphony embedded tracks confirmed by byte comparison and decoded durations/level analysis; Jelly prototype and latest saved preset inspected; exact rhythm gaps and mathematical route samples checked. No audio audition in this audit, no new live 3D model, no runtime changes or browser playtest. Unverified values and proposed adjustments remain starting points for implementation and creator playtesting, not shipped evidence.

The next step is constructing the playable release candidate from protected RC21, in this order: geometry + connected navigation → CG-001 state graph and two-shot → live JG + aquatic route → optional dance and item → spatial audio and environmental detail → full regression and playtest. Keep original ZIP and preserve old saves. No separate design detour is required.
