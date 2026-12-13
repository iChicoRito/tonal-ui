# Implementation Plan: 3D Tilted Card Hover Effect on Sound Cards

## Design & Physics (React Bits Tilted Card)

- **3D Perspective & Spring Tilt**:
  - Perspective container (`perspective: 800px`) around each `SoundCard`.
  - On mouse move (`pointerType === "mouse"`), computes cursor offset from the card center and drives a lightweight spring simulation (`rotateX`, `rotateY` up to `±12°`, plus subtle hover lift `scale: 1.03`) matching React Bits' spring feel (`stiffness`, `damping`, `mass`).
  - Stops its `requestAnimationFrame` loop automatically once settled at rest, so idle cards consume **zero** CPU.
  - On pointer leave, smoothly springs back to flat (`rotateX: 0, rotateY: 0, scale: 1`).
- **3D Depth & `SoundGlow` Integration**:
  - Uses `transformStyle: "preserve-3d"` so the card surface + `SoundGlow` tunnel tilt together as one physical object, while the sound title & description float subtly forward (`translateZ(20px)`) for genuine 3D parallax depth.
- **Accessibility & Touch**:
  - Automatically disabled for `prefers-reduced-motion: reduce` and non-mouse (touch) pointers.

## Proposed Changes

1. **Plan Persistence**: Save this plan to `.agents/plan/2026-12-11-tilted-sound-cards.md` before editing.
2. **Modify `web/src/sections/library.tsx`**:
   - Add a focused `TiltedCard` wrapper (zero-dependency spring RAF physics, `rotateAmplitude = 12`, `scaleOnHover = 1.03`) and wrap `SoundCard` with it — automatically applying the 3D hover tilt to all sound cards on both `/` (`SoundShowcase`) and `/sounds` (`Library`).
   - Lift the card's title/description container with `transform: translateZ(20px)` for crisp 3D depth on hover.

## Verification Plan
1. Run `npm run check:bundle` in `web/`.
2. Run Playwright against `vite preview` verifying hovering over a sound card applies a 3D `transform` (`rotateX` / `rotateY` / `scale`), resets on mouse leave, clicking still plays & opens `MiniPlayer`, and `0` console/page errors occur.
