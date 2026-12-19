---
title: AngelMech — Eastern Coast Geometry Candidate
build: 0.002-RC22A
baseline: 0.002-RC21
status: Implemented geometry; creator playtest pending
tags:
  - angelmech
  - development
  - coonglove-glass
  - coastline
---

# RC22A // The other end of the pier

## Scope

RC21 is the protected baseline. This candidate adds the eastern coast and shop geometry only, before CG-001 and the Coastal Symphony integration. No new story progression, item, ghost identity, name reveal, dialogue tree or distribution-network control. The temporary door interactions are not the eventual story unlock.

## Walkable world

- The gold seam is at source X=26, Z=13.71 (survey origin). Remove only its central blocking railing; retain its flanking rail wings.
- New Eastern Pier: X 26–51.3333, Z 11.7378–15.6822; run 25.33 m, width 3.94 m. Existing source dimensions preserved rather than stretching the old pier to the diagram.
- Tide Head: X 47.5556–51.3333, Z 15.6822–22.0711.
- Landing Quay: X 45.3889–53.3889, Z 22.0711–24.4044. Connected directly to the widened shore apron.
- Boardwalk top Y=0, 0.48 m overall structural thickness. Ocean plane Y=-1.05. Rails on exposed edges, supporting posts, warm lamps and chromatic inset markers.
- Black Sand Cove: irregular triangulated shoreline with the actual outline shared by collision. Rocks, vegetation, a protected water indentation, sloping visual path markings and a passive Meridian indicator. Water is not walkable.
- The map and HUD track the new area. No enlarged arcade or modifications to the service gate and alley layout.

## Coonglove & Glass

- Source shell X 58–74, Z 13.71–33.71, 16 x 20 m: 16 x 12 m atelier/shop plus attached 16 x 8 m conservatory.
- Main roof rises from roughly 3.78 to 4.23 m. Conservatory rises to 8.20 m, with tall trees, glazed roof and glass partition with a 2 m circulation passage behind the seating corner. It is double-height, not a second playable floor.
- Transparent glazed panels, bronze/champagne frames, two illuminated signs and west/north entry thresholds. Both doors use the existing E interaction and spawn at their corresponding entrance.
- Four freestanding aquatic displays; shelves of low-poly glass sculptures moved to the perimeter. Shelf-to-tank aisle 3.10 m; wider central circulation around tanks and waterfall. Existing recovered names are presented as inscriptions without claiming unverified species mappings. Fish, jelly and octopus animations are ordinary aquarium inhabitants, not JG-001.
- Counter, two artist workstations, annealer, small domestic corner, couch and radio. These are proposed procedural models; no new narrative about Lance.
- Conservatory Moon Pool radius 2.50 m, protective collision, layered iridescent surface and gentle ripples. A central waterfall has animated water bands. Reduced-motion keeps aquatic details static.

## Technical verification

- Original ZIP SHA256: f92fb1316af82add5050daff579b69f8270009cbbcb0698ecd972c4551dad3ad (verified unchanged).
- JS syntax checks passed. Source and runtime-model checks in `tests/rc22-geometry-unit.cjs`; legacy regression and actual movement via stub renderer in `tests/expansion-unit.cjs`. Both passed.
- Tested coordinate continuity in both directions, off-deck water rejection, original gate/dumpster collision, room fixtures, both portal spawn pairs, conservatory passage, pool collision, finite geometry and save restoration. Actual explorer movement and camera orbit exercised with stub rendering.
- Eight Software 3D stills generated with the real game mesh and software renderer; inspected and corrected foreground floor layering and near-plane holes. Transparent WebGL glass and runtime frame rate are unverified. Browser executable was unavailable, so no live DOM, door click-through, audio or full-campaign playthrough is claimed. Software fallback rendering is comparatively heavy; validate performance on creator's desktop.
- Source changes to the existing exterior include the expanded water/sky envelope, only the approved railing removal, geometric navigation bounds, compatible UI/map routing and local camera adjustments. The original sound code and narrative data remain unchanged.

## Playtest

1. Extract the whole ZIP into a new folder. Open index.html in a browser as usual. Back up the RC21 memory card or use a different browser origin/profile.
2. Wave goodbye to Sticky Ghosts Arcade and walk east along the T-pier. Cross the seam, take the south turn at the tide head, then walk onto the shore. Check that the railing wings remain and no invisible barriers/water walking exist.
3. Enter the west door (E); circle all four tanks and browse the glass shelves. Walk behind the couch/radio into the conservatory. Try the north garden door and return to the pier.
4. Verify the camera at the entrance, behind each tank, around the Moon Pool and at the partition. Check glass visibility using your renderer; note any slowdowns or clipping.

## Not part of RC22A

CG-001's Jelly Ghost, the optional Chromatic Echo dance/retries, Meridian crystal, narrative location discovery, future hoverboard prompt/ride and Coastal Symphony/arcade stem spatial audio. Keep these in their approved addendum for the next phase. The six possible holding details are not enforced.
