# Implementation Plan: Remove Sound Explorer

## Proposed Changes

1. **Plan Persistence**: Save this plan to `.agents/plan/2026-12-11-remove-sound-explorer.md` before editing.
2. **Delete `web/src/sections/playground/sound-browser.tsx`**: Remove the Sound Explorer component.
3. **Modify `web/src/sections/playground.tsx`**: Remove the `SoundBrowser` import and 2-column wrapper so `<SynthPad />` sits cleanly full-width below `<RoomSpectrum />`.

## Verification Plan

1. Run `npm run check:bundle` in `web/`.
2. Run the Playwright smoke test against `vite preview` confirming Sound Explorer is removed, `Room & Sound`, `Control Pad`, and `Mechanical Keyboard` work cleanly, and `0` console/page errors occur.
