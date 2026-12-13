# Implementation Plan: Show MiniPlayer Only for Sound Cards

## Proposed Changes

1. **Plan Persistence**: Save this plan to `.agents/plan/2026-12-11-miniplayer-cards-only.md` before editing.
2. **Modify `web/src/App.tsx`**:
   - Track `dockNow` state separately from `now` (where `now` still drives the hero orb tone and card glow pulse).
   - Add an optional `showDock = false` flag to `play(key, fire = playAny, showDock = false)` that updates `dockNow` only when `showDock` is `true`.
   - Pass `play={(k, fire) => play(k, fire, true)}` to `<Library />` so clicking sound cards opens/updates `<MiniPlayer now={dockNow} ... />`, while clicking the hero orb (or hero `Try` buttons / settings previews) plays the sound and animates the orb without popping up `MiniPlayer`.

## Verification Plan
1. Run `npm run check:bundle` in `web/`.
2. Run a Playwright check against `vite preview` on `/` verifying:
   - Clicking the hero orb plays and animates without showing `MiniPlayer`.
   - Clicking a sound card in the library shows `MiniPlayer`.
   - `0` console/page errors.
