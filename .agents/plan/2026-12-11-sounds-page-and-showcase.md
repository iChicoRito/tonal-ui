# Implementation Plan: 20-Sound Landing Showcase & Dedicated `/sounds` Page

## Proposed Changes

### 0. Plan Persistence
- Save this approved plan to `.agents/plan/2026-12-11-sounds-page-and-showcase.md` before editing.

### 1. Routing & Navigation (`App.tsx`, `header.tsx`, `hero.tsx`)
- `App.tsx`: Add `/sounds` to `Page` (`"home" | "sounds" | "playground" | "docs"`). On `/`, render `<Hero />`, `<SoundShowcase />` (20 random sounds), and `<HowItWorks />`. On `/sounds`, render `<Library />` (full category sidebar + search + sound cards).
- `header.tsx`: Point the existing **Sounds** nav link to `/sounds` and highlight it when `page === "sounds"`.
- `hero.tsx`: Point **Browse sounds** button to `/sounds`.

### 2. 20-Sound Random Showcase & Dedicated `/sounds` Library (`library.tsx`)
- Export `SoundShowcase` reusing `SoundCard` (20 random sounds on every visit + `Shuffle` button + link to `/sounds`).
- Update `Library` for its dedicated `/sounds` page (`<h1>` heading, `py-10`).

### 3. Documentation Updates
- Update `overview.md`, `0003-path-check-instead-of-router.md`, `deploy.md`, and `CLAUDE.md` to include `/sounds`.

## Verification Plan
1. Run `npm run check:bundle` in `web/`.
2. Run Playwright against `vite preview` verifying 20 showcase cards on `/` (no sidebar), fresh random set on reload, `/sounds` category sidebar + cards + Typing Pad, and `0` console/page errors.
