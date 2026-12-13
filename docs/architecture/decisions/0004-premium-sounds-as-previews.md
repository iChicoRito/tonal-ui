# 0004. Keep premium sound code off the client; play premium sounds from previews

- Status: accepted
- Date: 2026-12-11
- Amends: [0001](0001-synthesize-sounds-with-web-audio.md) (premium sounds now ship as audio files)

## Context

Every recipe was in one bundled file, so anyone could read all 2,900 recipes and the composer. Some sounds will be paid for later. Their code must not reach the browser, but visitors must still hear them.

## Decision

- `web/src/lib/tier.json` lists the free sound keys. It is the single source of truth for free and premium.
- The engine is split. `engine-core.js` (public) holds the settings, mastering chain, primitives, spatial router and player, and no recipes. `sounds-free.js` (public) holds the free recipes and their gains. `sounds-premium/` (private, repo root, outside `web/`) holds every other recipe, its gains and the composer (`plan`, `matPlan`, `GEN`, `SALT`, `ACTIONS`).
- `npm run render:previews` renders each premium sound once in headless Chromium with `OfflineAudioContext` (humanize and random pitch off) to `web/public/previews/<id>.mp3`. It also writes `web/src/lib/premium.json`, the catalog rows without keys or code. `<id>` is the first 16 hex characters of sha256(key), so file names do not show keys.
- The site plays free sounds from code and premium sounds from the previews (`web/src/lib/previews.ts`).
- `npm run check:bundle` builds the site and fails if `web/dist` holds source maps, premium keys, premium recipe rows or composer data. CI runs it.

## Consequences

- The site now ships about 37 MB of MP3 previews. It is no longer "0 audio files".
- Previews have the spatial and room settings baked in. Volume, pitch and random pitch still apply.
- After a premium recipe changes, run `npm run render:previews` and commit its output. This needs the private folder.
- Free and premium are split per file. Moving a sound to the other tier means moving its recipe and gain, updating `tier.json`, then rendering again.
- If the repository is ever public, `sounds-premium/` must move to a private repository or be git-ignored.
