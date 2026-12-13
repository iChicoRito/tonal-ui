# Implementation Plan: Distinct Sidebar Group Labels vs. Menu Items

## Proposed Changes

1. **Plan Persistence**: Save this plan to `.agents/plan/2026-12-11-sidebar-label-hierarchy.md` before editing.
2. **Modify `web/src/sections/library.tsx`** (`CategoryList`) & **`web/src/sections/docs.tsx`** (`DocsSidebar`):
   - **Group labels** (`Core UI`, `Product`, `Getting started`, etc.): style as clear section headers — `text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60` with a subtle top divider (`border-t border-border/50 pt-4`) between groups.
   - **Menu items**: brighten inactive items to `text-foreground/80 hover:text-foreground` (distinct from the muted uppercase group headers), keep active items crisp `font-medium text-foreground`, and soften the item counts (`50`) to `text-[11px] tabular-nums text-muted-foreground/60`.

## Verification Plan
1. Run `npm run check:bundle` in `web/`.
2. Run the Playwright smoke test against `vite preview` verifying `/sounds` and `/docs` render with `0` console/page errors.
