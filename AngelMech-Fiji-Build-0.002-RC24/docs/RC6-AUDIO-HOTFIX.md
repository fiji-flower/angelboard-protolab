# RC6 — Audio Hotfix

Audio-only revision of RC6. No geometry, character models, story, weather, progression or save-card format changes. Original RC6 archive is untouched.

- Independent dialogue volume (85% default for existing and new preferences), boosted dialogue gain and brief ambient ducking.
- Preview always attempts to resume the AudioContext, provides inline status and explains muted dialogue or zero volume.
- Resume an already-enabled context on input if suspended. Respect explicitly muted audio.
- Preserves the four original synthesized dialogue textures and optional device speech.

Validation: JavaScript syntax checks; Chromium inline-source browser test sampled the signal at the master output with music and ambience disabled. Four previews passed (peak 0.0547 glitch, 0.0480 petal, 0.0448 chatter, 0.0401 signal); Keeper dialogue peak 0.0396. Zero-volume message and saved mute passed, no uncaught errors. Original isolated chatter sample peak approximately 0.0129. These are digital signal measurements, not acoustic listening tests. Raccoon-specific encounter, actual device output and full mix still require user playtest; shared dialogue renderer calls the same synthesis routine for all speakers.

Extract separately. Settings: Sound on, Master volume ~65%, Dialogue sounds On, Dialogue volume 85%, choose texture and Preview dialogue sound. If status says audio sent but silence persists, check tab/site mute, browser volume in system mixer and device output. No public deployment.
