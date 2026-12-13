# Implementation Plan: Product-Focused Hero & Footer Copy

## Proposed Changes

1. **Plan Persistence**: Save this plan to `.agents/plan/2026-12-11-hero-footer-copy.md` before editing.
2. **Modify `web/src/sections/hero.tsx`** (lines 105–107):
   - Replace the hero description with:
     `2,900 crisp, ready-to-use UI sounds across 58 categories — from subtle clicks and notifications to keyboards and ambient loops. Instant playback, natural variation, and 3D spatial audio built in.`
3. **Modify `web/src/sections/how.tsx`** (`Footer`, lines 39–40):
   - Left: `tonal/ui · Crisp UI sounds for modern products`
   - Right: `2,900 sounds across 58 categories · 400 free, 2,500 premium`

## Verification Plan
1. Run `npm run check:bundle` in `web/` (`tsc -b`, `vite build`, and bundle leak check).
