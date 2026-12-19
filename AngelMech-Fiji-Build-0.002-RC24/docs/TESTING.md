# Playtest notes — Disc 01, Build 0.001

## Tested paths

| Check | Observed result |
| --- | --- |
| Desktop boot and navigation | Chrome on Windows booted the local HTML file. Keyboard movement, sideways stepping, wheel walking, orbit drag and recenter moved the same 3D character. |
| Arcade entry | Fiji picked up the signal while walking. Keeping on walking returned control to the alley. Entering turned her toward the storefront and opened the door. The loading ghost could be skipped with Enter. |
| Interior traversal | Walked from the arcade to the merch room, up to the lounge, onto the rooftop, then back through the arcade to the alley. A reload restored the saved room. |
| Memory encounter | Examined the clipped photograph, memory cabinet and little ghost through proximity prompts. The third observation opened the resonance entry. Turning the cup upright, recording an interpretation and writing a personal note survived reload. The alternate upside-down choice also saved. |
| Items | Collected the free tideglass token. Rotated both merchandise models by pointer and by keyboard, zoomed and reset. Both acquisitions updated inventory and credits. Buying each once reduced 127 credits to 54. Already-owned items had a disabled acquisition button. |
| Cabinet and rooftop | Tide Tuner accepted the three-tone sequence and retained a best of 3/3. The rooftop raccoon and butterfly were reachable. The butterfly became a Hidden-layer map entry. |
| Map and memory card | Opened the four layers and verified the current location. Manual save, Load Memory, canceling a new game, and confirming a fresh game worked. Earlier prototype data imported its token, observations and written note. |
| Audio and presentation | Enabled and disabled the audio context from Settings, changed render resolution and reduced motion, and switched to a measured 4:3 frame. |
| Touch emulation | At 390 × 844, held the movement pad, collided with a solid prop, stepped around it, dragged the camera, tapped the map after the drag and selected a layer. |
| Failure handling | With WebGL disabled, the software renderer drew the same room and supported walking and the journal. A malformed card allowed a fresh start. With browser storage denied, the journal and inventory survived a return to title and a reload from the in-session card. |

## Repeating the tests

The game itself runs from the extracted files. The optional scripts in `tests/` use Node.js, Playwright and a locally available Chrome channel. With those available, run `node tests/disc-playtest.cjs` and `node tests/disc-compat.cjs` from the game's root. They use fresh browser contexts, write screenshots and result JSON to the tests folder, and leave the player's normal memory card alone.

The desktop run drives movement and interactions through normal controls. The compatibility script creates targeted fixtures for earlier saves, malformed data, storage denial and the camera threshold. The WebGL checks used Chrome's SwiftShader backend. Touch checks used browser emulation.

## Limits of this build

This disc contains five compact, navigable spaces and one complete memory encounter. The character and room art are executable low-poly interpretations of the supplied designs. Coonglove & Glass appears in the original pocket photograph. The distance, route and commercial relationship between the two establishments remain open.

The software renderer uses depth-sorted triangles, flat surface colors and textured sign lettering. WebGL provides the richer materials, sky, colored light and water reflections. Physical phone hardware, Safari, Firefox, assistive technology and public hosting still need independent playtesting. Frame rate depends on the device.

The local memory card operates within one browser origin. Audio starts with a player action. The merchandise uses fictional credits and the charm's physical edition is a concept.

