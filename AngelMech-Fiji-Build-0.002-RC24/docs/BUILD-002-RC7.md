# AngelMech — Build 0.002 RC7 / Liminal Voices

Baseline: RC6 Audio Hotfix, preserved separately. No public deployment.

## Changes
- Original synthesized vaporwave/liminal chord textures for the arcade and listening lounge, with slower, sparser melody upstairs and gentle bass downstairs. Existing exterior melody retained at a reduced level. Music / tape slider controls both.
- More audible distant thunder on the quay and rooftop while storm active: low-pass rolling noise and soft descending bass, staggered approximately every 8.4 seconds after an initial 2.8-second interval. Existing lightning geometry untouched; thunder is not synchronized to individual bolts.
- Original voiced electronic syllables in four selectable textures, with variable melodic contour and character pitch. Default for new preferences: Tiny creature chatter; existing saved style, mute, and volume settings preserved. Sustained syllables replace very short clicks, with a stronger independent dialogue bus, ambient ducking and master compressor. Optional Signal ghost device speech remains separate and device-dependent.
- Arcade Keeper: storm-dependent crouch, shaking, widened eyes, raised hands, open mouth, halo wobble and visible fear marks. Reduced-motion mode preserves frightened pose without trembling. Camera searches side-on compositions in the open room and subtly turns both faces toward the lens during conversation, without moving player or ghost positions. Free movement/orbit otherwise unchanged.
- E and Space continue the conversation-linked receiver inspection and dismiss the received service key inspector. Ordinary inventory/shop inspection retains its normal back and rotation controls.

## Validation
- All JavaScript syntax checks and expansion-unit.cjs passed.
- Chromium with inline source and simulated localStorage: both key progression orders, rooftop storm, key once, E/Space dismissal, gate crossing, receiver inspection via both E and Space (separate runs), A/D choice selection, branch separation, physical activation, normal capture, optical shot, excitement and farewell, overload cancellation/recovery. No uncaught errors in tested paths.
- Rendered screenshots from three Keeper approach positions at 1000x700 checked; both characters visible. No exhaustive mobile or arbitrary approach tests.
- Chromium audio output measured with music and environment muted, default master/dialogue volume: preview peaks approx. 35–42% full scale; Keeper 39.7%, raccoon 39.8%, initial Signal ghost line 34.6%. Digital signal verification is not a listening test. Room score/thunder audibility, sustained moving animation, device-specific speech and full mix need local playtesting. Music uses original real-time synthesis, not sampled or licensed music.

## Playtest
Extract to a new folder. Open index.html or serve locally. Check Audio output and Dialogue sounds are On; master and dialogue sliders above zero. Preview Tiny creature chatter in Settings. Try the other three textures; existing saves may retain Soft computer glitch. Listen to arcade and upstairs lounge separately, then watch/listen on rooftop during the storm. Talk to Keeper from different directions. Use E or Space after receiving key or inspecting receiver.
