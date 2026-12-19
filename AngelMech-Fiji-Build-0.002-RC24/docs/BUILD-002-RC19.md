# RC19 — Microterminal

Local cursor-only refinement from RC18, which remains intact. No online deployment.

- Reduced the native cursor asset and animated arrow's design bounds from 32 × 32 to 24 × 24 CSS pixels; retained the same tip hotspot (3, 2) and a familiar pointer outline.
- Living Spectrum colors scroll vertically through the clipped arrow interior on a seamless three-second cycle. Fixed horizontal CRT raster lines and a translucent transmission sweep create a miniature terminal look. No flashing or global display effects.
- Kept the four-point twinkles and short chromatic trail from RC18, bringing their spacing closer to the smaller arrow. Native static fallback retains the gradient and raster for reduced motion and when the animated overlay is inactive. No change to input targets, click handling, or interaction logic.
- Other gameplay, dialogue, sound, weather, assets and animations are unchanged.

Verification: Node cursor syntax check and existing expansion-unit suite passed. Targeted Chromium Software 3D game test verified stationary interior color animation, cursor activation, reduced-motion fallback, click-through overlay, and blur cleanup; no page errors. Inspected a magnified rendered cursor frame. Full campaign and WebGL were not retested for this cursor-only pass. Browser/OS cursor appearance may vary. The 24px size and scanline spacing are design choices for review.
