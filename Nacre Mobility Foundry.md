---
title: Nacre Mobility Foundry
aliases: [NMF-001, Mobility Shell Collection]
cssclasses: [nacre-mobility-foundry]
tags: [angelmech, mobility, foundry, design, hoverboard]
status: experimental-canon
baseline: HBL-007-RC1
---

> [!nmf-banner] NACRE MOBILITY FOUNDRY ⟡
> **NMF–001 / The Five Bodies of Motion**
>
> An interchangeable collection of sculptural hoverboard shells for Fiji.

> [!nmf-overview] I · The body of movement
> The collection separates the identity of the board from its engineering. Each deck has its own silhouette, magnetic capacitor housing, grip texture, inlays, wake color and reflection response. The approved HBL–007 movement system remains the release-candidate baseline.
>
> ![[Nacre-Mobility-Foundry-001.png]]
>
> *First sculptural studies. Names and material identities are proposed; final character associations are open.*

> [!nmf-vesper] II · NMF–01 — Vesper Reliquary
> **Gothic chrome**
>
> A miniature cathedral in motion. Blackened silver, pointed arches, raised tracery and an amethyst reliquary set within a lancet-shaped shell. A candidate for a board handcrafted in Lance's workshop.
>
> **Materials:** obsidian enamel `#282333` · silver `#CAD1E0` · violet phosphor `#DBBAFF`.
> **Wake:** lavender `#C5B1FF`.

> [!nmf-manta] III · NMF–02 — Nacrexis Manta
> **Xenobio**
>
> A symbiotic manta-like carapace with vertebral relief, fins, segmented ribs and seafoam vascular light. Its alien anatomy suggests mobility technology that has been grown rather than manufactured.
>
> **Materials:** petroleum `#22434A` · seafoam alloy `#90CBBF` · living phosphor `#9BFFCB`.
> **Wake:** `#91FFD6`.

> [!nmf-signal] IV · NMF–03 — Signal Rush
> **Urban Chromatic Resonance**
>
> Squared impact bumpers, bold lacquered panels, street-ready kicktails, phosphor circuits and an electric neon palette. A compact design with the visual energy of Angel City's coastal nightlife.
>
> **Materials:** petrol `#212641` · sakura `#F573CE` · turquoise `#6CF2EC` · lime `#CCFF79`.
> **Wake:** `#7EEAFF`.

> [!nmf-moon] V · NMF–04 — Moonmilk
> **Nacreolescent**
>
> A flowing mother-of-pearl shell, shaped like a moon-polished droplet, with delicate nacre veins and champagne-metal filaments. Iridescent highlights travel with the viewing angle.
>
> **Materials:** creamy pearl `#E8E2E3` · gold `#E8CDA4` · lilac `#E1BCE6` · aquamarine `#D5FFFF`.
> **Wake:** `#BFEAFF`.

> [!nmf-thorn] VI · NMF–05 — Thornscript
> **Cybersigilism**
>
> An original mirrored glyph cast into a deck. Forked talons, sharp silver strokes, an obsidian chassis and an acid-chartreuse spine create a silhouette suited to Fiji's darker wardrobe.
>
> **Materials:** black alloy `#1D202A` · silver `#C3CBD2` · chartreuse `#D7FF9C`.
> **Wake:** `#D8FFA2`.

> [!nmf-mechanics] VII · Immutable movement baseline
> Every shell uses the same approved movement core, course and audio engine. NMF–001 changes appearance only: geometry, material response and cosmetic propulsion/wake colors. The review candidate keeps all 007 mechanics and existing practice routes.
>
> - WASD: propel, brake/reverse and carve.
> - Q: vertical propulsion and timed corner vault.
> - F/G with direction: flips and grabs.
> - Shift+F: overhead Halo Spin when ready.
> - E: magnetic wall latch and rail grind.
> - Shift+A/D: powerslide; release into countersteering.
> - Z/X: grounded 180°/360° spins; Space on the timing cue.
> - Space: hop or landing brace depending on context.
>
> Clean-trick drive buffs and continuous flow transfers remain governed by HBL–007. Use the on-screen prompts to practice timings.

> [!nmf-implementation] VIII · Implementation
> Open **Nacre-Mobility-Foundry-001.html** for isolated inspection; drag the deck, zoom, select top or underside view and adjust reflection, iridescence and glow. Export a shell JSON to preserve your settings.
>
> Open **AngelMech-Mobility-RC1-NMF-001.html** to ride. The Board shell panel changes decks without replacing the physics state. Import a shell JSON or select the original 007 deck.
>
> **Source:** `nacre-board-foundry.js` exposes `NacreBoardFoundry.models`, `mesh(id, detail)`, `normalize(settings)` and `render(id, env, settings, detail)`. Use high detail for product inspection and low detail in motion. The renderer adapter uses the existing board-local coordinate transform.
>
> **Saved shell format:** `NMF-001` with a board ID and unitless reflection, iridescence and glow multipliers. Defaults 1.0; reflection and iridescence 0–1.6, glow 0–1.8.
>
> **Blender:** import the paired OBJ/MTL files from `blender-meshes/`. These are static Y-up geometry and material starting points, not the animated procedural reflection shader or final production rig. Check scale, axes, normals, material slots and rig placement after importing.
>
> **Verification:** original core byte hashes in `RC1-core-sha256.txt`; mock UI, geometry, audio logic and physics regressions passed; software-rendered image samples inspected. Full browser performance, sound playback and actual Blender import require further hands-on testing.

> [!nmf-archive] IX · Archive path
> Suggested location:
> `AngelMech / 04 – Systems & Mechanics / Mobility / Nacre Mobility Foundry / Nacre Mobility Foundry.md`
>
> Save the reference sheet next to this note. Install `nacre-mobility-foundry.css` in the vault's `.obsidian/snippets/` folder, then enable it in Appearance → CSS snippets. The styling is scoped to this note's CSS class. Reading view is recommended.
