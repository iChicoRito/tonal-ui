# Plan: fill agents-md-kit placeholders

Goal: replace every [PLACEHOLDER] in the kit docs with facts from the code. No code changes, no commit.

1. `CLAUDE.md`: project description, setup notes, add `npm run preview`, note no test/lint scripts, add `catalog.ts` to structure.
2. `docs/architecture/overview.md`, `data-flow.md`: static Vite SPA; engine `ui-sounds.js`, catalog, sections, Glaze UI; flow = click to Web Audio, prefs to localStorage.
3. `docs/api/README.md`, `openapi.yaml`: no HTTP API ("Not used in this project."), empty `paths`, real title.
4. `docs/database/schema.md`: no database; mention localStorage key `tonal-ui-settings`.
5. `docs/guides/setup.md`, `testing.md`, `deploy.md`: real steps from `web/package.json` and `vite.config.ts`; TODO for unknowns (Node version, host, tests). Keep "AI agent skills" and Graphify sections.
6. `docs/glossary.md`: sound key, category, group, tone, loop, switch, spatial, glow, mini player, Glaze.
7. ADRs 0001 (synthesize with Web Audio, no audio files), 0002 (Glaze UI components only, glow is the one custom component), 0003 (path check instead of a router); list in decisions README.

Checks: grep for leftover `[` placeholders, CLAUDE.md line count.
