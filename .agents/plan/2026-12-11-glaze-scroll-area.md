# Implementation Plan: Use Glaze UI `ScrollArea` Components

## Proposed Changes

1. **Plan Persistence**: Save this plan to `.agents/plan/2026-12-11-glaze-scroll-area.md` before editing.
2. **Modify `web/src/components/ui/scroll-area.tsx`**: Include `<ScrollBar orientation="horizontal" />` alongside `<ScrollBar />` in `ScrollArea` so horizontal overflow renders the Glaze scrollbar.
3. **Modify `web/src/sections/playground/keyboard-sim.tsx`**:
   - **Switch Picker Dropdown**: Replace `max-h-80 overflow-y-auto` on `DropdownMenuContent` with `overflow-hidden p-0` wrapping a Glaze `<ScrollArea className="h-72">` with `<div className="p-1">`.
   - **Virtual Keyboard Deck**: Replace `overflow-x-auto` on the recessed keyboard container with a Glaze `<ScrollArea>`.

## Verification Plan

1. Run `npm run check:bundle` in `web/`.
2. Run the Playwright smoke test against `vite preview` verifying the Switch Picker dropdown opens and selects a switch inside `ScrollArea`, the virtual keyboard renders inside `ScrollArea`, and `0` console/page errors occur.
