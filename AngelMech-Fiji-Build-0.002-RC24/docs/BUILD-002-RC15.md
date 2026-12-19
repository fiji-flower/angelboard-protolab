# Build 0.002 — RC15 / Quiet Tremors

Three targeted changes to RC14. RC13 and RC14 archives preserved.

- Direct Discharge: removed exactly the RC14 additional wrapping filament geometry and animation. The original RC13 strike, twisting/shrinking spark field, dumpster and Nullo reaction are retained; no offshore lightning or audio changes.
- Puddles: keep RC14 blended colors, liquid motion, glints, footprints and staggered 30–45 second drying. A separate persistent timestamp starts only on actual outward movement across the quay-side service gate threshold after weather clearing. Leaving the research nest alone does not begin the fade. Re-entry does not restart it. Legacy cleared saves already outside or marked as having left retain the previous clear-time drying behavior; legacy saves still in the alley wait for exit. Old completed saves without a timestamp are treated as dry outside. Drying uses real elapsed time, including time away from the game.
- Both existing cups and saucers on the counter rock and slide slightly with the Keeper's existing frightened tremor phase. They return to their exact original placement when the storm ends or reduced motion is enabled. No interaction or cup memory changes.
- RC14 shared full-revolution item rotation and other approved features retained.

## Validation
All JavaScript syntax checks and the complete `tests/expansion-unit.cjs` suite passed, including gate-crossing timing, migration, persistence, no re-entry restart, synchronized cup transforms, reduced motion, and restored RC13 spark lifetime. The dedicated `tests/rc15-gate-browser.py` inline Chromium test passed: a seeded cleared save just inside the gate remained wet until actual keyboard-driven outward crossing, then persisted the new timestamp, with no uncaught page errors. These are source-level and targeted browser tests, not a complete new visual or gameplay regression. The cup rocking and restored strike were not visually replayed end to end in this pass; local full-motion/GPU validation remains.

Nothing publicly deployed.
