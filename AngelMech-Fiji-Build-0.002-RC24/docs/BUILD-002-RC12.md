# Build 0.002 — RC12 / Signal Invitations

Focused RC11 refinement. No new dialogue, friendship criteria, research, geometry, weather or audio changes. RC11 archive preserved.

## Recording readiness
- Three independently rising segmented Living Spectrum halos originate at the receiver antenna tip, looping while the actual Record transmission control is enabled. The button uses a luminous animated gradient and soft glow. Both stop immediately on tuning loss (next simulation frame), reset, capture or closing the activity.
- The existing 3-second carrier stability, gain and overload thresholds are unchanged. A disabled capture cannot be invoked through the click handler.
- Reduced motion presents static rings and a static button outline.

## Return invitation
- Two chromatic rings rise from Nullo's existing halo while Fiji is within 4.5 m, free to move, and eligible for the return/name conversation. Eligibility derives from the existing gate, completed encounter, departure and unrevealed name flags; no new save schema. A return dialogue interrupted before the name can be resumed via the same eligibility cue.
- The nearby prompt prioritizes the ghost when the new conversation is available, without spoiling the personal name. After capture the receiver prompt no longer says its activation button is illuminated. The invitation stops during dialogue and permanently after the name is revealed; NE-003 and the existing milestone blooms are unchanged.
- No forced camera movement, notification or automatic conversation. The cue is separate from recognition itself.

## Tests
- JavaScript syntax checks and expansion-unit.cjs passed, including source-level animation/lifetime and static reduced-motion checks with stub renderer.
- Chromium inline test (rc12-cues-browser.py) passed from a seeded already-introduced receiver: disabled/ready/lost/reacquired/captured state; complete normal discovery and farewell; seeded return state, prioritized prompt, cue suppression during dialogue, Familiar and Trusting/name persistence, no repeated invitation. Software 3D still-frame screenshots reviewed. Local storage shim and reduced-motion preference used. No full-motion browser capture or WebGL-specific visual verification in this pass; local visual playtest recommended. Optional discharge and full opening progression were not independently replayed in this pass.

No public deployment.
