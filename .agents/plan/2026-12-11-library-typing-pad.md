# Implementation Plan: Declutter Library Typing Pad Switch Selectors

## Proposed Changes

1. **Plan Persistence**: Save this plan to `.agents/plan/2026-12-11-library-typing-pad.md` before editing.
2. **Modify `web/src/sections/library.tsx`** (`TypingPad`, lines 195–228):
   - Replace the 20-button switch wall with a clean top header row:
     - **Left**: `Typing pad` title + active switch description (`e.g. Thocky — Deep, muted`).
     - **Right**:
       - A **Glaze `DropdownMenu` Switch Picker** (wrapped in Glaze `<ScrollArea className="h-72">`) grouping all 20 profiles cleanly under **Mechanical** (10) and **Classic & Fun** (10) with their feel descriptions. Selecting a switch plays an instant preview and focuses the typing box.
       - A subtle `Full simulator` link button pointing to `/playground#keyboard` for users who want the virtual keyboard & typing test.
   - Keep the typing textarea cleanly below with zero visual clutter.

## Verification Plan
1. Run `npm run check:bundle` in `web/`.
2. Run Playwright against `vite preview` on `/`, navigate to the `More keyboards` category, open the Typing Pad switch dropdown, pick a switch, type in the pad, and verify `0` console/page errors.
