# Implementation Plan: Center & Improve Readability on Glowing Sound Pads

## Proposed Changes

1. **Plan Persistence**: Save this plan to `.agents/plan/2026-12-11-sound-pads-centered.md` before editing.
2. **Modify `web/src/sections/playground/synth-pad.tsx`**:
   - Center the icon, pad name, and short feel vertically and horizontally (`items-center justify-center text-center gap-0.5`) so they sit directly inside `SoundGlow`'s dark center void, matching the main page's sound cards.
   - Move the `<Kbd>` shortcut badge (`1`–`6`, `Q`–`Y`) to `absolute top-2 right-2` with a subtle dark pill backing when lit (`group-data-[lit=true]/glow:bg-black/60 group-data-[lit=true]/glow:text-white`).
   - Add dark text contrast shadow on the centered title and subtitle when lit (`group-data-[lit=true]/glow:[text-shadow:0_0_14px_var(--tone-solid),0_1px_6px_rgba(0,0,0,0.95)]`) so both stay razor-sharp at peak bloom.

## Verification Plan
1. Run `npm run check:bundle` in `web/`.
2. Run the Playwright smoke test against `vite preview` verifying Sound Pads click + keyboard shortcut `1` + zero console/page errors.
