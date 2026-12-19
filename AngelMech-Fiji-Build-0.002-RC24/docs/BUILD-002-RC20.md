# RC20 — Starlight

Local gift-ready polish of RC19. RC19 remains intact; no online deployment.

- Reduced the animated arrow and static fallback asset to a 20 × 20 CSS-pixel design box. Removed the black outline, retaining a fine pearl edge, scrolling Living Spectrum, transmission sweep and stationary CRT raster. The arrow tip remains the click location.
- The existing four-point stars now use individually phased scrolling gradients, fixed fine scanlines and a soft sweep inside their shapes. Preserved the existing sparkle envelope and short bounded particle trail. Native static cursor remains available with reduced motion.
- First inward crossing of the unlocked service passage displays a non-modal upper-left control tip for eight seconds: “Tap R if the controls get stuck.” It is saved as a one-time hint, not an objective. It does not trigger on unlocking alone, moving elsewhere or exiting. R still recenters the exploration camera and now also clears held movement, scroll travel and drag state. No change to the item-inspector R reset.
- No changes to dialogue, sound, weather, character meshes, world geometry, friendship progression or journals. No new story content.

Verification: all JavaScript syntax checks and the expansion-unit suite passed. Chromium Software 3D checks passed for entry-triggered hint, persisted flag, eight-second dismissal, R clearing held movement, animated arrow and star-region pixels, overlay click-through, blur cleanup and reduced-motion fallback. Inspected the corner-tip screenshot. Full campaign and WebGL not retested for this focused polish pass. Cursor dimensions, star raster spacing and hint duration are design choices.
