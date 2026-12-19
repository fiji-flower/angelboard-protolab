# Fiji’s Tuesday — continuity and expansion

## Confirmed character and world direction

Fiji is the existing AngelMech character the player controls in Build 0.001. Follow the provided character references when changing her mesh. Her silhouette depends on broad, angular pink and violet locks, a tropical flower, an expressive face and layered alternative streetwear. Her dark straps, off-shoulder lavender sleeves and small wing-marked pack stay readable from behind. Lance appears with Fiji in her personal counter photograph.

Coonglove & Glass and Sticky Ghosts Arcade have distinct identities, interiors, ownership and histories. Fiji and Lance have an established connection to Coonglove & Glass. This build locates their supplied photograph in Fiji’s pocket. The field map covers only the playable alley and the arcade's rooms. The geographical relationship between the two establishments stays open.

The memory cabinet holds memories of someone gone. A little ghost has begun adopting that person's mannerisms. The player may interpret what inherited memory means. Everyday habits, shared objects and a recognizable door carry the opening.

## Build proposals

| Part of this Tuesday | Current treatment |
| --- | --- |
| Coastal approach | A rain-bright alley with an open ocean edge, tide rail, market raccoon and the arcade on Fiji's right |
| Arcade encounter | The chipped six-sided cup, worn START button, clipped photograph, two taps and empty stool |
| Quiet activities | A playable cabinet, a tape in the lounge, a raccoon on the rooftop and an enamel butterfly |
| Objects and economy | Tideglass token, 127 starting credits and the two display prices stage a self-contained visit |
| Dialogue and keepsake caption | Original lines for the prototype express familiarity. The confirmed relationship between Fiji and Lance supplies the context. |

The original owner of the cup, the ghost’s identity, the token's purpose and the route below the Butterfly Gang emblem remain open. Neither ritual choice establishes a universal answer. Future playable characters, the full district geography and the future of a physical Moté edition remain creator decisions.

## Making a small change

**Add an interaction.** Choose a room in `data/disc.js`, add a uniquely named anchor, and place the matching object at the same x and z in the environment. Coordinates are in metres. Y is up. A factor of one is one metre. Fiji moves toward negative Z at the start. Give the anchor a reachable radius and use its y value to frame the close-up. Add dialogue to `things`, a first-person note to `entries`, and an entry in `fieldmap.js` if Fiji should record it on a map layer. Walk up from both sides and check that furniture leaves space inside the reach radius.

**Add a room.** Create a room record with bounds, a spawn point, obstacles and interactable anchors. Register a geometry builder in `environments.js` and a passage in `interface.js`. Define the return spawn for each connecting room. Cross each threshold in both directions and reload a card from inside the room.

**Add merchandise.** Define its name, availability, fictional price and examination text in `data/disc.js`. Create a true 3D mesh in `models.js`. Include back or underside details. Place the same model on a shelf and in the inspector. Supply an inventory thumbnail and route its anchor to the inspector. Check the purchase, duplicate handling and saved balance. Keep physical-product development status separate from the credit economy.

**Change Fiji.** The head, torso, arms and legs are articulated groups in `models.js`. The back of the model faces +Z. Keep a reference portrait and a rear-view screenshot side by side during silhouette changes. Review the face from an orbit and the flower under warm and cool light.

**Change the evidence.** The encounter resolves after the cabinet, photograph and ghost observations. Keep the cup usable before and after resolution. Read both choices, change an interpretation in the journal, then load the written memory.

The title image and personal photograph are display derivatives of artwork supplied for this project. The navigating environments, character, props, moonlit sky and object turntables render locally from meshes and code.

