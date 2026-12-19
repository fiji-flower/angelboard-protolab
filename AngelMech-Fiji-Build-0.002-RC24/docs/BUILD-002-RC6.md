# AngelMech // Build 0.002 — RC6
## Resonant Intuition

Separate candidate based on RC5; original archive unchanged. No public deployment.

### Changes
- First perfect Tide Tuner run now activates the persistent storm independently of the Keeper conversation. Key requires first completed Keeper dialogue and a subsequent interaction after victory. Removed obsolete key location; key still directly entrusted and inspectable. Continuing cabinet rings preserved. Keeper intermittently trembles while storm active; reduced motion uses a static tilted pose. Keeper dialogue camera faces from open arcade floor, rather than depending on the approach-side orbit.
- Rooftop receives rain and offshore 3D lightning using the existing quay effect; outside audio uses the same storm state. Deck and rooftop have non-colliding stylized chromatic puddle facets. They shrink over 120 seconds of real elapsed time after capture; timestamp persists. Older already-cleared saves do not recreate puddles.
- E advances the receiver inspector's Continue conversation action. When unlocked, the deck refocuses after each independent dialogue branch, and its physical button is surrounded by a gently pulsing ring. No auto activation. Existing E/Space and mouse path retained.
- Audio starts on Start/Load user gesture by default; explicit Sound off persists. Four original synthesized dialogue textures, selectable and previewable in Settings: Soft computer glitch, Petal chimes, Tiny creature chatter, Signal syllables. Each line varies pitch and rhythm; device speech option remains. Added a quiet two-oscillator carrier that strengthens near the target frequency and fades on leaving the minigame. Existing source had ambient audio/chimes but no dedicated frequency-responsive sound. No external audio or copied game sounds.
- A compact morphing geometric field behind the existing chromatic waveforms, reduced-motion alternative. On capture the actual receiver screen displays a 128×70 raster of the existing optical reconstruction, letterboxed on a textured 3D plane. A close shot holds through the first six dialogue lines, then restores the wide scene before excitement. Fiji's render visibility is temporarily disabled in the tight optical shot to avoid camera/body intersection; position and gameplay state unchanged, immediately restored on shot exit. The original journal image remains.

### Validation
- All JS syntax checks passed; source-level expansion-unit tests passed (updated storm expectation).
- Inline Chromium browser tests: both Keeper/Tide Tuner orders, victory before Keeper conversation, storm on roof, key awarded once, gate crossing; full intro, E inspector continuation, A/D branch navigation, re-focus and physical deck activation, capture without overload, discovery/farewell; optional overload cancellation/strike/recovery and resume; four audio preview controls and saved mute; Keeper dialogue from three approach positions. No uncaught JS errors in these runs.
- Reviewed actual screenshots of the final screen close-up, excitement wide shot, and three Keeper approaches. The first close-up was obstructed, corrected in final revision. Software renderer may show a thin triangle seam across the image.

### Remaining checks
- Full-motion visual quality, actual sound output/mix and speech quality require local listening and playtesting. Browser tests use inline source, seeded positions, reduced motion and in-memory save rehydration, not a deployed URL. Puddles are stylized colored geometry, not physically accurate reflected scene imagery. Camera fixed composition checked at three Keeper positions and one receiver encounter position, not all possible camera approaches/aspect ratios. Existing content and geometry remain the baseline.
- Historical RC2–RC5 test scripts document older behavior; RC6-specific tests supersede their changed expectations.

Extract separately and open index.html. For the complete victory-to-key progression, use a new test memory card; preserve a copy of the previous save. Settings → Dialogue sound texture → Preview dialogue sound. Audio output and Dialogue sounds must be on to hear dialogue effects.
