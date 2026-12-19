# Build 0.002 RC8 — Resonant Personalities

A focused local-playtest candidate based on RC7. No public deployment.

## Implemented
- Player-facing name **Sticky Ghosts Arcade**, including procedural exterior/interior signs, loading screen, room labels, dialogue and journal. Internal IDs and memory-card keys are unchanged.
- Individual character & emotion voices enabled by default (including existing preferences without the new toggle). Settings retains the global audition texture and can disable individual voices for a uniform texture. Fiji: Tiny creature chatter; Keeper: Petal chimes, switching to Signal syllables during the storm; Signal Seeker: Soft computer glitch, Glass echoes for shared-discovery wonder; raccoon interaction narration: Bubble clicks; other narration: Glass echoes. These are provisional original synth profiles, not recorded dialogue. Existing optional device speech remains.
- Two new audition textures: Bubble clicks and Glass echoes. All six preview options remain available.
- Post-key, pre-clear Keeper reminder: “Is the key working okay? Did you figure out what the noise back there is? I'm scared out of my pants.” Does not re-award the key. Existing post-storm dialogue is unchanged pending approval of new lines.
- Separate ocean synthesis with six-second asymmetric wave swells, foam wash, low rolling body, and quieter constant wind. Thunder peak envelope increased ~77%; bass component increased 80%. Tuning carrier gain increased ~60%. These are source gain changes, not measured perceived loudness. Audio limiter, individual preferences, and original room music remain intact.
- Close, front-facing receiver invitation with a temporary Fiji visibility override, using the actual 3D button. Additional dialogue branches can still be explored and return to the invitation. Camera aim adjusted after screenshot review to keep the screen and button above the dialogue panel. Existing optical image and return to wide reaction timing are preserved.
- Existing weather geometry, offshore lightning, wet-ground/puddle implementation and narrative progression preserved. Only sign text changed in environment construction.

## Verified in this candidate
- JavaScript syntax; expansion-unit.cjs: geometry, gate, saves, model construction, camera projection, rings and offshore lightning checks.
- Chromium inline-source harness (in-memory storage): both key prerequisite orders passed up to gate crossing; full run of rc7-progress-browser.py was interrupted by execution timeout before final completion message. No claim of full completion of that script.
- rc8-audio-browser.py passed: character/mood routing, six previews (digital peak approximately 0.35–0.47 full scale, music/environment muted), volume/mute, live dialogue for Keeper/raccoon/Signal encounter, no uncaught audio errors.
- rc7-encounter-space-browser.py passed: intro, item inspection, A/D navigation, separate branches, actual button interaction, Scene IV, normal capture, optical viewport, excitement and farewell; storm cleared and Encountered persisted. Reviewed the 1000x700 rendered invitation and optical screenshots.

## Still needs local playtest
Actual surf/thunder/carrier balance and perceived quality, all aspect ratios and camera angles, animation transitions, overload route in RC8 (not rerun for this pass), and real device speech. Voice texture assignments are proposed defaults, adjustable via Settings. The optical screen may retain the software renderer's diagonal seam. The new post-storm Keeper scene is intentionally deferred for dialogue approval.
