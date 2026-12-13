# Plan: new artifact sounds + category side panel

Goal: sync the engine with the updated artifact (2,900 sounds, 58 categories, loops, 20 keyboards) and replace the category tabs with a side panel.

1. `web/src/lib/ui-sounds.js`: replace with the new `<script id="engine">` body from the artifact, verbatim. Export also `playLoop`, `stopLoop`, `stopAllLoops`.
2. `web/src/lib/ui-sounds.d.ts`: add optional loop length to `SoundRow`, the three loop functions, `loop` on `SOUNDS`.
3. `web/src/lib/catalog.ts`: `GROUPS` copied from the artifact UI (group label, categories). One Glaze tone per group; Core UI keeps its per-category tones. `CATS` = flattened list, `Sound` gains `loop`.
4. `web/src/sections/library.tsx`:
   - Tabs replaced by a sticky left side panel (Glaze ghost/secondary Buttons, group headings, counts), same pattern as the docs sidebar. Below `lg` a "Categories" Button opens the same list in a left `Sheet`.
   - Category title + count above the grid.
   - Loop sounds: card click starts/stops the loop (`playLoop`/`stopLoop`), "Loop" badge; loop stops on category change and unmount.
   - Search capped at 150 results, like the artifact.
   - Typing pad also for `keys2`.
5. Copy updates: hero, library intro, footer, docs (`switches` count) to the new numbers.

Checks: `npm run build`, engine sound count (2,900), Playwright: side panel switch, Sheet on mobile, loop start/stop, glow still works.
