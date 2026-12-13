# Implementation Plan: Match `/sounds` Sidebar Layout to `/docs`

## Proposed Changes

1. **Plan Persistence**: Save this plan to `.agents/plan/2026-12-11-sounds-docs-sidebar.md` before editing.
2. **Modify `web/src/sections/library.tsx`** (`Library`):
   - Switch the outer wrapper to the same full-bleed 2-column grid as `/docs`: `grid lg:grid-cols-[15rem_minmax(0,1fr)]`.
   - Style the desktop category sidebar to match `DocsSidebar` (`sticky top-14 hidden h-[calc(100dvh-3.5rem)] self-start border-r border-border/60 lg:block` with Glaze `<ScrollArea className="h-full overscroll-contain">` and `px-3 py-6`).
   - Give the right content column `<section id="library" className="min-w-0 scroll-mt-20 px-4 pt-10 pb-16 sm:px-8 lg:px-10">` (retaining the mobile `Sheet` drawer for small screens).
3. **Modify `web/src/sections/header.tsx`**:
   - Use `lg:px-6` (full-width) for both `page === "docs"` and `page === "sounds"` so the header aligns cleanly with the left-edge sidebar.

## Verification Plan
1. Run `npm run check:bundle` in `web/`.
2. Run the Playwright smoke test against `vite preview` verifying `/sounds` sidebar alignment, category switching (`More keyboards`), and `0` console/page errors.
