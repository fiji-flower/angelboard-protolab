# RC17 — The Quiet After / Chromatic polish

Local extractable release; no hosting or deployment attempted. RC16 and the approved rehearsal are preserved.

## Requested changes

- SGA-011 phonetics: the RC16 channel gain compensated the dialogue bus but omitted the game's master attenuation. RC17 compensates both buses at default preferences (same effective nominal voice gain as the standalone rehearsal), with existing per-user volume controls respected. Arcade ambience temporarily ducks while a voiced line plays, returning on completion, skip or exit. Pending audio resume is guarded against stale dialogue. The original six melodic contours, syllable scheduling, waveform types, twenty-second voice crossfade, 32 ms/character pace and protected silence are unchanged. Other audio synthesis and default volume preferences are unchanged.
- Keeper topics show a mint checkmark when the branch is completed, remain selectable, and persist across saves. Legacy RC16 saves can recover the acoustics checkmark from its existing completed flag; other historical branch completions were not stored and cannot be reconstructed reliably.
- Taking the raccoon's tideglass token now opens the same chromatic item-received screen as the service key, labelled FOUND OBJECT, using the existing rotatable 3D token. No duplicate award on return; existing controls preserved.
- Native gradient cursor (32px, explicit tip hotspot), bounded 280ms rainbow afterglow for mouse motion in the playable scene/dialogue. Modal panels retain the custom cursor without the animated trail. Text/range controls retain their specialized behavior; reduced motion disables the trail.
- Projected cyberdeck button receives a brighter mint/teal hover/focus glow and a gentle expanding ring; reduced motion uses static glow. Activation, tuning and overload behavior unchanged.
- Nullo's existing dialogue, including “Yes. Move slowly.”, is unchanged. Proposed warning lines are separate until creator approval.

## Verification

- All 53 selected spoken/stage rows across opening, topics 1–3, both closings and repeat greeting were compared to the exact approved rehearsal HTML: text, speaker mapping, mood, hold duration and Tuesday hint metadata match. Both journal entries match in wording. `data/quiet-after.js`, `data/disc.js`, `keeper.js`, `models.js`, `environments.js`, `explorer.js`, `engine.js` are byte-identical to RC16. Rehearsal recovery curve, arm/stack parameters, teal palette, aura gradient and six melodic contour definitions were compared. Game rendering/camera and audio routing remain native game implementations, not pixel- or sample-identical to the standalone lab.
- `node --check` all game JS and `node tests/expansion-unit.cjs`: passed.
- `python tests/rc17-polish-browser.py`: Chromium Software 3D passed actual door-entry automatic voice, nervous/sarcastic/sincere digital signal, voice stop/mute, topic completion/persistence, token receipt/model rotation/continuation/no duplicate, projected receiver hover/activation and pointer trail draw/fade (trail canvas exercised independently of reduced-motion world render).
- Isolated final-output comparison with default master/dialogue volumes and music/environment disabled after allowing gain ramps to settle: RC16 peak ~0.00737; RC17 ~0.03338 (~4.53x). An initial measurement taken before ambience gains settled was inconclusive; corrected measurement passed. This is digital amplitude, not perceived listening quality.
- `python tests/rc16-quiet-browser.py`: passed opening, acoustics, protected hold, both endings, conditional journal, revisit aura and persisted completion.
- No full campaign replay, real-device cursor appearance or WebGL verification, and no human listening audition. Existing animation performance is protected; creator's playtest is the final check of the audio balance.
