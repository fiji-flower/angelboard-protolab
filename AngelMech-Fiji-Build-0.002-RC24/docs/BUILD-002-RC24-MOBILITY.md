---
title: "The Freedom of Movement — Moonmilk & Thornscript"
aliases: [HBL-007 RC1B, Nacre Mobility Foundry / Coonglove & Glass]
cssclasses: [nacre-mobility-foundry]
tags: [angelmech, mobility, character-design, coonglove, hoverboard]
status: integrated-release-candidate
baseline: HBL-007-RC1B
---

> [!nmf-banner] COONGLOVE & GLASS ⟡ THE FREEDOM OF MOVEMENT
> **Build 0.002 / RC24 · NMF–04 & NMF–05**
>
> Two distinct personalities, one shared movement language. First native implementation of the approved Hoverboard Dynamics RC1B into the supplied AngelMech build.

> [!nmf-moon] I · Moonmilk / Fiji
> **Aerial Freestyle · The Tidal Halo**
>
> A creamy nacreolescent shell with luminous opal veins. A slender champagne-metal orbital mount, pastel filaments and suspension gems frame the board without concealing its silhouette. Its default practice route is Freestyle Kicker. Fiji's riding style favors exploratory motion, playful aerial combinations, grabs, flips and overhead halo spins.
>
> **Proposed tuning:** hop speed 7.6 m/s (base 7.1); vertical boost speed 8.4 m/s (base 7.8); boost acceleration 17 (base 16); air-control coefficient .42 (base .35). All other HBL–007 parameters remain at the frozen baseline. The original trick timing windows are unchanged.

> [!nmf-thorn] II · Thornscript / Lance
> **Magnetic Precision · The Sigil Reliquary**
>
> Lance's original cybersigil shell hangs inside blackened, forked silver suspension brackets. Acid-chartreuse nodes sit at their tips; the cradle follows the negative space of the board's talons. Lance's style is deliberate and technical: precise magnetic engagement, rail lines, clean reversals, controlled carving and momentum recovery. Its default course route is Vesper Wall → transfer rail → rooftops.
>
> **Proposed tuning:** grip 5.0 (base 4.6); countersteer grip 1.55 (base 1.45); rail capture reach 1.28 (base 1.18); rail drag .043 (base .048); wall capture range 4.55 (base 4.4). All other values retain baseline. Neither board is restricted to its specialty.

> [!nmf-overview] III · Two workstations
> The existing east-side artist tables are preserved. Moonmilk is assigned to the northern bench (world z=17.91), Thornscript to the southern bench (z=21.56). Both props sit above and behind their existing gem/tool arrangements at x=73.29, y=2.45, facing the central aisle. Their original silhouettes and material meshes are used; the mount geometry and in-world material adaptation are new.
>
> Approach a bench, press E, inspect the deck in 3D, select it for use on the coast, or launch directly to the Freeride Pier. Selecting is not a purchase and does not consume fictional credits.

> [!nmf-mechanics] IV · Native riding controls
> - B: mount/dismount on the dry, wide eastern coast; B in the Freeride Pier returns to the selected owner's bench.
> - W: propulsion; S: brake, then reverse at rest; A/D: carving.
> - Q: upward propulsion and corner impulses; F/G with steering direction: flips/grabs. Shift+F: overhead Halo Spin.
> - E: magnetic wall and rail latch; Shift+A/D: powerslide/countersteer.
> - Z/X: 180°/360° grounded spin. Tap or hold A/D to choose side; the latest steer is remembered. Space locks a perfect spin or braces a landing.
> - The HUD reports speed, trick readiness, direction, score/drive reward and flow links.
> - Practice route selector / R: restart the chosen practice route.
>
> Aerial tricks, clean propulsion buffs, reversal and flow mechanics remain shared. Coast riding uses the flat RC1B terrain model plus existing game collision checks; it cannot cross the shoreline, shop shell or solid boundaries. The full hills, ramps, magnetic walls, rails and rooftops reside in the new dedicated native Freeride Pier room, reached via the workshop or coast launch sign. They do not replace or reshape the previously authored shoreline/buildings.

> [!nmf-implementation] V · Source and baseline
> The original RC1B physics, route geometry metadata, procedural drive audio and foundry geometry module are copied **byte-for-byte** into `mobility/`. `mobility/integration.js` supplies the adapter, profile overrides, native geometry, camera, rider transform, wake segments and both display mounts. `mobility/mobility.css` styles only the new HUD and inspection background.
>
> The native game scene uses a uniform conversion of .28 world units per physics metre; decorative board meshes are sized to Fiji's existing character model. Native illumination uses the existing game renderer's material and emissive facilities with baked vertex-color iridescence rather than the foundry's separate view-dependent shader. The rider is attached to the wall-tilt hierarchy while board tricks transform the deck independently.
>
> The original version-2 memory card and preference keys are retained. New optional `mobility` fields contain board identity, route and best score. All ride-space reloads start safely on the saved route's launch area. Existing story flags, inventory, geography, artwork, audio stems, neon signs, storm layers, hologram and layouts are retained. No changes were made to source art, the original engine, coast geometry, character data, dialogue content or original CSS.

> [!nmf-archive] VI · Validation
> Both profile routes were simulated through a five-stage uninterrupted wall/rail/roof sequence (two rooftop landings, two rails), aerial tricks and directional spins. Automated native explorer and UI callback tests cover board choice, mount reach, persistence, keyboard direction memory, pause, route reset, return to the actual bench, dry-ground collision and dismount. The supplied campaign/geometry/expansion/audio unit checks were rerun. Actual software-rendered workshop and riding stills were inspected.
>
> Full live browser playtesting remains necessary. Chromium is unavailable in this execution environment, so browser-based regressions could not run; real WebGL appearance, runtime performance, keyboard feel, audible mixing and long sessions are not certified. Treat the two profile overrides and station assignment as initial implementation choices pending creator playtest. The original RC1B files remain a rollback baseline.
