# Objective: Prevent Client Exposure of Premium Sound Code in tonal/ui

## Goal:

Ensure premium Web Audio API sound recipes and composer code are never shipped to the client while keeping every premium sound previewable in the UI.

## Success Criteria:

- An anonymous browser's page source and network requests contain no premium sound keys, recipes, or composer code.
- Every premium sound can still be previewed by ear in the public site.
- A CI build test fails if any premium sound key, recipe, or composer code appears in the public JavaScript output.
- Production builds do not emit source maps.

## Constraints:

- Do not build payments or accounts yet.
- Never bundle `sounds-premium` for the client.
- Do not ship source maps in production.

## Context:

- Project `tonal/ui` is a UI sound library where each sound is defined as a Web Audio API JavaScript recipe, currently housed inside a single `index.html`.

## Tasks:

- **Split the codebase and tier configuration:**
- Separate `engine-core` (public) to hold settings, mastering chain, primitives, spatial router, and player with no recipes.
- Separate `sounds-free` (public) to hold recipes and gains for free sounds only.
- Isolate `sounds-premium` (private, excluded from client bundles) to hold all other recipes, their gains, and the composer (`plan`, `matPlan`, `GEN`, `SALT`, `ACTIONS`).
- Use `tier.json` as the single source of truth listing free sound keys to determine free vs. premium status.

  
- **Generate static previews for premium sounds:**
- Render each premium sound once during a build step using a headless browser and `OfflineAudioContext` with humanize and random pitch disabled, outputting short OGG/MP3 files.
- Play free sounds from code and play premium sounds from the pre-rendered OGG/MP3 files on the public site.

  
- **Update UI copy and lock controls:**
- Remove "Copy ui-sounds.js".
- Restrict the copy button to free sounds only and display a lock on premium sound cards instead.

  
- **Enforce build safety:**
- Disable source maps in production builds.
- Add a CI test that builds the site and fails if any premium sound key, recipe, or composer code is present in the public JS output.

