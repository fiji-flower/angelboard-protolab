---
cssclasses:
  - ghost-dossier
  - chromatic-resonance
record-id: CG-GEO-001
project: AngelMech
baseline: Build 0.002 RC21
status: Source-reconciled specification
implementation-status: Not implemented
date: 2026-12-18
tags:
  - angelmech
  - architecture
  - coastline
  - build-contract
  - coonglove-glass
---

# COONGLOVE & GLASS
`CG-GEO-001 // SOURCE GEOMETRY ADDENDUM`

> [!important] Precedence
> Read with [[AngelMech - Coonglove & Glass - Build Implementation Contract]] and [[Coonglove & Glass - Architecture]]. This addendum reconciles the survey chart with the supplied executable source. It supersedes only conflicting geometry translations. Narrative, approved assets, scope, and deferred work remain governed by the contract. No game code has been changed.

## 01 // Protected baseline

Supplied archive: `angelmech-nacreous-horizons-main (3).zip` (archive comment: commit `932c3b1248a16a0462d49a790aa0e677d41b8717`).

SHA-256: `f92fb1316af82add5050daff579b69f8270009cbbcb0698ecd972c4551dad3ad`.

README, title screen, and docs identify Build 0.002 RC21 / After Dark, with Nacreous Horizon rainbow and Microterminal cursor. This is the supplied candidate baseline for the next build, not proof that no newer repository revision exists.

Preserve the original archive and extract a separate working copy when implementation is authorized. Retain the existing arcade, Pearl Reliquary / Side B, gate, research nest, storm, rainbow, controls, saves, and south corner-store opportunity.

## 02 // Source measurements and seam

Source: `environments.js` makeQuay; `expansion.js` regions and walls; `docs/BUILD-002-CONTRACT.md`.

| Existing physical mesh | Actual source X | Actual source Z |
| --- | --- | --- |
| Coastal alley slab | −3.235…3.435 | −16.20…12.20 |
| Southern extension | −3.235…3.435 | 12.20…23.98 |
| East deck | 3.435…26.000 | 10.375…17.045 |
| North passage | 3.40…15.93 | −10.84…−9.34 |
| Research nest deck | 13.33…15.93 | −9.34…−4.50 |

Existing east deck: 22.565 × 6.67 m, top Y=0, bottom Y=−0.48. Sea surface approximately Y=−1.05 (actual box top −1.055). Player-center region on east deck: X 2.79…25.48, Z 10.90…16.52. Existing end rail at X25.78, Z10.55…17.05.

The chart's existing 23.11 × 3.94 m pier is an illustrative approximation, not the real source mesh. The real deck has **no separately modeled gold seam**. Place the design seam at its actual eastern edge (26.000, 13.710). Do not rescale, shift, or rebuild the legacy deck.

Chart-relative (u,v) → source world:

```
X = 26.000 + u
Z = 13.710 + v
Y = 0 on all dry traversal surfaces
u = (chartPixelX − 635) / 18
v = (chartPixelY − 451.5) / 18
```

All future object geometry uses metres, +X east, +Z south, Y up. Interior local point (a,b) → (58+a, 13.71+b).

New 25.333 m run remains exactly triple the original 152-pixel survey run using unrounded pixel arithmetic. Actual combined east deck plus new run = 47.898 m (not 48.44 m); actual existing width is 6.67 m while new run width is 3.944 m. This preserves source priority. Do not chase the discrepancy.

## 03 // World mesh construction

Use unrounded endpoints from the transform; rounded figures below are readable references. For each rectangular deck use center of interval, width/depth difference, center Y=−0.24, thickness 0.48. Do not stack coplanar top faces at joints; weld or trim seams. Small under-deck structural overlaps are acceptable.

| Component | Source X | Source Z | Top |
| --- | --- | --- | --- |
| New run | 26.000…51.333 | 11.738…15.682 | 0 |
| Tide Head | 47.556…51.333 | 15.682…22.071 | 0 |
| Landing quay | 45.389…53.389 | 22.071…24.404 | 0 |
| Expanded shore (approx. bounds) | 53.14…77.00 | 5.293…36.738 | 0 on terrace |
| Main glasshouse | 58…74 | 13.71…25.71 | 0 |
| Conservatory | 58…74 | 25.71…33.71 | 0 |
| Moon Pool center | 68 | 29.71 | rim at floor level |

### Rail and pier connection
- Trim the existing end rail at X25.78 to keep the north and south wings only, aligned to the new deck sides near Z11.738 and 15.682. Remove posts, rods and any blocking footprint inside this opening.
- Add side rails along exposed water boundaries of the new joined deck union; not across internal joins or the land entry. Follow existing iron rail design. Keep edge posts outside clear path and use lamps selectively.
- Support new piers using the existing pile convention (e.g. 0.30 m posts down to about Y−2.4), with uninterrupted top at Y0. No step, bridge jump, new gate, key, or invisible seam.
- Keep existing legacy collision coverage unchanged except where the old eastern cap opens. Ensure a connected walkable transition from legacy max X25.48 through X26 onto new run. Avoid separately eroding adjoining rectangles, which creates false gaps.

### Black Sand Cove
Use the irregular polygon in the supplied expanded chart (pixel vertices below), transformed using §02. It is land, not an overwater shop deck.

```
(1138,315) (1553,300) (1545,450) (1553,620)
(1540,760) (1553,866) (1150,866) (1150,842)
(1168,800) (1160,760) (1178,720) (1160,692)
(1146,668) (1128,644) (1128,602) (1146,566)
(1140,545) (1127,500) (1132,450) (1143,400) (1152,345)
```

Union with a small flared land apron in source X/Z metres:

```
(53.14,21.40) (54.50,20.80) (56.00,20.40)
(56.00,25.50) (54.50,25.30) (53.14,25.00)
```

This overlaps the quay by approximately 0.25 m. Land top and threshold Y=0. Design a dry, approximately 3 m path after the landing's existing 2.33 m throat. Route centerline from (53.389,23.21) to (58,19.21). Clip decorative paving to the dry land. Slope decorative black-sand banks outside walkable terrace; do not introduce uneven player elevation at this stage (explorer pins avatar Y=0). Retain water and shaded rock pockets along the inlet; do not fill every void with land.

Use a reachable shore point around (56.7,21.0) for a passive Meridian display on the land side, and a nearby water pocket for JG-001. Exact prop center, ghost water depth and wait points are placement targets, to be determined against visible meshes; avoid placing an interaction inside a wall, forced water crossing or moving hazard. No added access barrier on the extended pier: old walkable function permits east pier before gate unlock. CG-001 has its own latch for shop access, not a mandatory Nullo/keeper/dance prerequisite.

## 04 // Collision and movement

Source explorer uses axis-separated 0.07 m substeps, player-root Y=0, speed 2.85 m/s, room-wall padding 0.13 m. The outdoor gate-specific dumpster walls use 0.32 m padding. Neither is a full body capsule calculation.

- Preserve legacy travel and gate conditions on legacy regions. Do not apply old `x<=2.83 || z>=10.90 || serviceGateUnlocked` predicate to new land; parts of the northern cove sit below Z10.90 and would otherwise require the arcade key inadvertently.
- New walkable area: dry joined deck + cove/apron union, minus exterior glasshouse footprint, physical props and water. Apply edge clearance to the outer union, not each rectangle individually. Start with 0.32 m outer margin and actual prop collision, validate against camera/avatar footprint.
- Expand quay bounds to X −2.79…77, Z −13.75…36.74; use polygon and walls, not merely rectangular bounds, for permitted positions. Preserve baseline collision boundaries outside the seam.
- Block both sides of all unopened glasshouse doors; enter through authorized door interaction. No clipping into tank, ocean or glazing.
- Extend invalid saved-position recovery, retaining old saves; use known safe route checkpoint if local search fails.

## 05 // Glasshouse shell and room portal contract

Retain 16 × 12 m main room and 16 × 8 m greenhouse (320 m² before chamfers). Main roof approximately 4.2 m; conservatory approximately 8 m. All four exterior glazed faces, part-glazed roof, visible structural mullions and low sill. Shop on mainland, not on new piles. A chamfer or rising-to-sea roof remains a compatible visual option, not a reason to reduce usable interior floor.

Use a separate `coonglove` room record for both main room and conservatory; use **absolute source X/Z** for that room and exterior geometry. Reuse the same structure/fixture layout and surrounding coastal view on both sides. This avoids a fake disconnected glass room and preserves the existing room/save mechanism. Conservatory is traversed continuously inside this room. No second-floor gameplay. Suggested spawn points:

| Portal | Position / opening | Enter | Exit |
| --- | --- | --- | --- |
| West | X58, Z18.31…20.11 | (59.0,19.21), yaw −π/2 | (57.0,19.21), yaw +π/2 |
| North | Z13.71, X66…67.8 | (66.9,14.71), yaw π | (66.9,12.71), yaw 0 |
| Conservatory | Z25.71, X71.2…73.2 | continuous, 2 m opening | continuous |

Both west and north exterior doors share permanent access flag; north cannot bypass first-return sequence. Only west used for initial latch encounter. Pass a portal ID to room transition so both doors do not return to the same spawn. Current `explorer.openDoor` is arcade-specific with endpoint (3.12,−4); never use it unmodified for these doors. Reuse flow or use local doorway animation; no wrong arcade camera pan.

### Local furnishing layout (a,b)
Retain approved sizes and arrangement, with minor circulation adjustments. Store fixture boxes separately from broad functional zones; don't mark an entire atelier or domestic zone as solid.

| Fixture | Local X | Local Z |
| --- | --- | --- |
| Shelves | 0.35…0.90 | 0.5…4.2 and 6.8…11.2 |
| Reef | 4.0…5.4 | 1.3…2.8 |
| Moon Jelly | 4.0…5.4 | 3.0…4.5 |
| Octopus | 4.0…5.4 | 7.0…8.5 |
| Large tank | 4.0…5.4 | 9.0…10.6 |
| Waterfall | center 8.4 | center 5.65; r0.8 |
| Counter | 12…15 | 0.5…1.8 |
| Atelier zone | 11.2…15.5 | 3.2…9.0 |
| Domestic fixtures | 7.5…12.6 | 10…11.6 |
| Reserved greenhouse approach | 13.2…15.2 | 9…12 |
| Moon Pool | center 10 | center 16; r2.5 |

Result: 3.1 m shelf-to-tank aisle, 2.5 m cross aisle between inner tank pair ends, 1.3 m nominal north end (vs 0.8), 1.4 m nominal counter/atelier separation (vs 0.8), 2.2 m / 2.0 m nominal horizontal clearance either side of waterfall. Small gaps between tanks are not paths. Keep labels reachable and do not alter approved names or assignments. Avoid placing stove, couch, radio or plant colliders in reserved passage. The actual bench and prop footprints remain subject to test.

Moon Pool radius includes physical rim on plan; dry exterior circulation. 1.5 m nominal north/south rim clearance before wall thickness; left 7.5 m / right 3.5 m available from pool to outer side walls. Prioritize wider east and west paths; keep north/south perimeter free of trunks and furniture. If full 1.5 m net clearance proves necessary around the entire pool, extend conservatory depth only by 0.4 m toward south and shift pool 0.2 m south (contingency, not yet approved). Do not shrink the 5 m pool casually.

## 06 // Ocean, camera and rendering

- Existing ocean slab X−69…35 and Z−81…51; new land extends to X77. Retain old sea coverage, extend continuously east to at least X110 (further if view tests require) and south to at least Z65. Preserve sea elevation, textures and local storm lighting; avoid z-fighting. Source sky box has width/depth 157 and edge X78.5. Expand sky enclosure to cover new 360° camera orbit, keeping near/far clipping safe (current far plane 180 m); do not move moon, castle or rainbow world anchors. Use coverage tests in both WebGL and Software 3D.
- Camera: retain old alley and arcade branches. New coast target 4.1–5 m boom, ~2.7–3.4 m elevation, frame Fiji with free orbit and pitch; new indoor boom adapts to glass, tank and tall canopy geometry. Occluding wall/roof must raise or shorten boom without hiding Fiji's head. No forced camera on ordinary walks; preserve manual drag, wheel and keys. CG-001 two-shot, wide view before shop reveal and inspect close-up must restore control.
- Current renderer opacity is per dynamic part in WebGL; static descendants batch together and material named glass alone is not transparent. Separate pane/volume parts; sort transparent parts back-to-front (current renderer does not sort transparent parts), avoid nested opacity double application, keep opaque frames/colliders separate. Canvas sorts faces by depth; inspect nested tank glass and membrane there too. Use actual world-consistent sky, water and silhouette through windows. Do not change old visual scenes globally; retain RC21 rainbow math at old camera positions.
- Roof is a separate local scene; add distant coastal landmark proxy only if source-to-roof transform verified. Do not relocate arcade, moons or castle to match survey drawing.

## 07 // Implementation touchpoints and validation

| Source | Required change |
| --- | --- |
| expansion.js | Outdoor dry union, coast/cove collisions, isolate existing gate check, story/save flags |
| environments.js | Extend deck, rail, piles, coast, sea/sky, shared glasshouse geometry; register room builder |
| explorer.js | New room/portal coordinates, camera/obstacle handling and reachable ghost/display interaction; preserve old logic |
| data/disc.js | Room, object anchors, portal labels, entries and items; existing shop identifier remains arcade |
| interface.js | Distinct west/north doorway routes, persistent latch, no arcade-specific opening path |
| memory.js | Backward-compatible format-2 restoration of new room, position and flags |
| fieldmap.js | Outdoor irregular land/deck union, building and both entrances, discovered layer and local interior map |
| sound.js | Position-driven coastal audio and room transitions, not separate fixed timing playlist |
| engine.js | Localized transparency/sky work as necessary; regression check both renderers |

### Checks completed in this audit
- Read source and baseline docs; verified source geometry, rail cap, collision limits, room/portal assumptions and water extent.
- Existing unit harness passed its first five checks: pier route and water block; gate/corner/dumpster route; migration; prerequisite orders and weather clearing; persistent flags. Then it aborted on missing NacreSideB imported by the actual browser. Attempting to include Side B in a temporary audit harness exposed missing browser Image/canvas primitives. This is a headless harness limitation, not evidence of a playable-game failure. Original tests and sources untouched.
- Numerical dry-region check of recommended route (25,13.71) → (49.444,13.71) → (49.444,23.21) → (53.389,23.21) → (57.5,19.644) sampled every 0.025 m with 32 circumference points at radius 0.32, 0.5 and 1.0 m: all sampled points remained in proposed dry geometry with apron. Radius 1.1 m failed at near-quay diagonal transition. This is a geometric clearance study, not a physical or collision playtest; rails, fixtures and interpolation not yet evaluated.

### Acceptance before release
- [ ] Exact old coordinates/meshes unchanged outside east end rail; restore RC21 saves.
- [ ] Walk from old alley through full pier, both turns, quay, shore, shop and back without snagging; test fresh save, storm, post-storm and returned save.
- [ ] No foot placement in water, through walls or behind latch; no source-gate side effects on new shore.
- [ ] Both portals have distinct correctly oriented spawns and return paths; north door cannot skip initial entry.
- [ ] Walk both sides of tank groups, around waterfall, through open greenhouse partition and around pool; inspect labels with usable camera.
- [ ] Verify free 360° views, new east horizon, roof sightline if implemented, moon/castle/rainbow continuity, storm/puddle preservation.
- [ ] WebGL + Software 3D, narrow/wide layouts, reduced motion, save/reload and baseline story/camera regression.
- [ ] Validate source performance and memory before full furnishing.

## Connected archives

- [[AngelMech - Coonglove & Glass - Build Implementation Contract]]
- [[Coonglove & Glass - Architecture]]
- [[Coonglove & Glass - Atelier]]
- [[Coonglove & Glass - Conservatory]]
- [[CG-001 - The Color of Coming Home]]
- [[The Coastal Symphony]]

Source ledger: supplied RC21 archive and embedded docs, expanded Coastal Field Chart HTML, creator-approved implementation contract and architecture note. New rail trim, apron, portal spawn and modest fixture shifts are recommendations from this source audit, not statements about implemented geometry.
