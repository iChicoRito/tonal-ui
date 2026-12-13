# Implementation Plan: Remove Subtitles from Sound Pads

## Proposed Changes

1. **Plan Persistence**: Save this plan to `.agents/plan/2026-12-11-remove-pad-subtitles.md` before editing.
2. **Modify `web/src/sections/playground/synth-pad.tsx`**:
   - Remove the `hint` subtitle line (`Warm wood`, `Crisp tap`, etc.) from each Sound Pad so each pad cleanly displays the centered icon + pad name (with the `<Kbd>` shortcut at top-right).

## Verification Plan
1. Run `npm run check:bundle` in `web/`.
2. Run the Playwright smoke test against `vite preview` verifying `0` console/page errors.
