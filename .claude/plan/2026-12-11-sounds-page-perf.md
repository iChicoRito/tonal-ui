# Sounds page performance

## Context
`/sounds` lags and freezes. Root causes found in code:

1. **Hidden hover effects run all the time.** Every `SoundCard` (`web/src/sections/library.tsx:419`) always mounts its hover "galaxy" layer: 2 large `blur-xl/blur-lg` layers with infinite rotation, 12–18 star dots with infinite `galaxy-drift` + box-shadow, and a conic `animate-spin` border layer. They sit at `opacity-0` but the browser still animates them. 50 cards (Show all) = ~1,000 live animations; 150 search results = ~3,000. This is the main cause.
2. **Every card is its own GPU layer.** `TiltedCard` sets `willChange: "transform"` permanently on every card.
3. **Every play re-renders every card.** `now` changes on each play, `SoundCard` is not memoized and gets new inline callbacks each render.
4. **Search does heavy work per keystroke.** Builds a lowercase string for all ~3,000 sounds on each key, then renders up to 150 cards synchronously.
5. **Background shader at up to 2x DPR, 60 fps, on every page.** `Grainient` draws full screen behind an 85% opaque overlay; the header's `backdrop-blur` re-blurs it each frame.
6. Small: `useSimulatedLevels` (`web/src/components/ui/audio-waveform.tsx:71`) calls `setLevels(new array)` on mount even when idle, so every card's `SoundGlow` renders twice on mount.

Goal: same look, far less work at rest. No new libraries, no virtualization.

## Changes

### `web/src/sections/library.tsx`
- **Mount hover layers only while hovered.** In `SoundCard`, add `hot` state: set `true` on mouse `pointerenter`, set `false` 300 ms after `pointerleave` (timer in a ref, cleared on re-enter/unmount) so the existing fade-out still plays. Render the conic spin layer and the galaxy layer (nebula + sparks + `<style>`) only when `hot`. Add `animate-in fade-in duration-300` (tw-animate-css, already imported in `index.css`) so they fade in on mount. Keep the existing `group-hover` opacity classes for fade-out.
- **`TiltedCard`: `will-change` only while moving.** Remove the static `willChange`; set `el.style.willChange = "transform"` in `kick()`, clear it when `settled`.
- **Memoize cards.** Wrap `SoundCard` in `React.memo`. Change its callbacks to take the sound: `onPlay(s)`, `onFav(key)`, `onHover(s, on)`. In `Library` and `SoundShowcase`, make these with `React.useCallback` (deps: `loop`, `favs`, `prefs.hover`, `play`, `update`, which change rarely). Result: a play re-renders only the card whose `pulse` changed.
- **Cheaper search.** Precompute once at module level: `const HAY = new Map(ALL.map(s => [s, \`...\`.toLowerCase()]))`; filter with `HAY.get(s)!.includes(query)`. Use `React.useDeferredValue(query)` for the filtered list so typing stays smooth.

### `web/src/App.tsx`
- Pass `dpr={1}` to `Grainient`. Field is already half-res and under an 85% overlay; no visible change, up to 4x fewer pixels per frame on high-DPI screens.

### `web/src/components/ui/audio-waveform.tsx`
- In `useSimulatedLevels`, when inactive: `setLevels(l => l.every(v => v === 0) ? l : Array(bands).fill(0))` to skip the useless re-render.

Not changing: `SoundGlow` (already mounts light layers only while lit), card limits, layout, ADRs. No docs mention these internals, so no doc update.

## Steps
1. Copy this plan word for word to `.claude/plan/2026-12-11-sounds-page-perf.md`.
2. Make the edits above.
3. Verify (below). Run `graphify update .`.

## Verification
- `npm run build` and `npm run check:bundle` in `web/`.
- `npm run dev`, open `http://localhost:5192/sounds` with Playwright MCP:
  - Before/after: search `a` (150 cards) and run `document.getAnimations().length` — expect thousands before, near 0 after (only hovered/lit cards).
  - Hover a card: galaxy, stars, spin border and tilt still appear and fade out. Click: glow still works. Loop card: stays lit. Star toggle and toast still work.
  - Type in search quickly: results update, no stall.
  - Check the console for errors.
- Not measurable here: real FPS on the user's machine/GPU; user should confirm the feel.
