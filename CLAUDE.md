# Project

Tonal UI sounds: a landing page and docs page for a library of 3,000 UI sounds (60 categories) plus 150 keyboard sounds (3 categories, kept separate), made from code with the Web Audio API. 450 sounds ship as code and 2,700 as MP3 previews (ADR 0004). Pre-production, `tier.json` only labels 150 as free; every sound plays (ADR 0005). Visitors browse sounds by category, play them, and copy a `playSound("<category>.<id>")` snippet. Runs as a Next.js App Router monolith in `web/` (ADR 0006); no backend API or database yet.

This is the main instruction file for all AI agents. Claude Code loads it automatically. Codex and other agents reach it through `AGENTS.md`.

# Rules

Follow every file in `.claude/rules/`. Claude Code loads them automatically. Other agents: read them at the start of each task:

- `.claude/rules/plan-before-bigger-tasks.md`
- `.claude/rules/keep-it-simple.md`
- `.claude/rules/skills-and-plugins.md`
- `.claude/rules/git.md`
- `.claude/rules/check-work.md`
- `.claude/rules/plain-language.md`
- `.claude/rules/graphify.md`

# Docs

Read the doc a task needs before changing that area. Full map: `docs/README.md`.

- Architecture: `docs/architecture/overview.md`
- Data flow: `docs/architecture/data-flow.md`
- Decisions (ADRs): `docs/architecture/decisions/`. Do not undo a decision without a new ADR.
- API: `docs/api/README.md`, spec `docs/api/openapi.yaml` (source of truth)
- Database: `docs/database/schema.md`
- Guides: `docs/guides/` (setup, testing, deploy)
- Glossary: `docs/glossary.md`

When code changes behavior, update the matching doc in the same change.

# Structure

```text
web/               # Next.js 16 (App Router) + React 19 + Tailwind 4, Glaze UI components
web/src/app/               # App Router routes (/, /sounds, /playground, /docs, /docs/[slug], /pricing) + root layout
web/src/components/sound-provider.tsx  # Client audio + prefs context (localStorage)
web/src/components/app-shell.tsx       # Persistent header, Grainient backdrop, MiniPlayer, SettingsSheet
web/src/lib/catalog.ts     # Category groups, tones CSS, flat sound list, usage snippet
web/src/lib/ui-sounds.js   # Public entry: engine-core.js (no recipes) + sounds-free.js; tier.json lists free keys
web/src/lib/previews.ts    # Plays premium sounds from web/public/previews (generated with premium.json)
sounds-premium/            # PRIVATE premium recipes + composer. Never import from web/src
web/src/components/ui/     # Glaze UI components, copied from D:\Personal Files\Projects\WebApps\glazeui-template
web/src/components/sound-glow.tsx  # Click glow (3D tunnel bloom), the one custom component
web/src/sections/          # Page sections, incl. mini-player.tsx, library.tsx (/sounds), playground.tsx (/playground), docs.tsx (/docs), and pricing.tsx (/pricing)
.claude/rules/     # Rules all agents follow (one topic per file)
.claude/skills/    # Project-only skills for Claude Code only
.agents/skills/    # Project-only skills, shared by all agents
docs/              # Architecture, API, database, guides
prompts/           # Original task prompts (not code)
```

# Commands

```bash
# Dev (run inside web/)
npm install                    # Install dependencies
npm run dev                    # Next.js dev server on http://localhost:3000
npm run build                  # Type-check (tsc --noEmit) and build to web/.next
npm run start                  # Serve the built Next.js app on http://localhost:3000
npm run check:bundle           # Build, then fail if premium code or source maps are in public output (CI runs this)
npm run test:e2e               # Run Playwright E2E suite against built Next.js server
npm run render:previews        # Re-render premium MP3s (needs sounds-premium/ and Playwright Chromium)
```

No unit test or lint script exists. `npm run check:bundle` and `npm run test:e2e` are the automatic checks. See `docs/guides/testing.md`.

# Setup

- All app code lives in `web/`. Run npm commands there. Steps: `docs/guides/setup.md`.
- Path alias `@/` maps to `web/src/` (`web/tsconfig.json`).
- User settings are saved in the browser's `localStorage` under `tonal-ui-settings`.
- Deploy: Next.js app built to `web/.next/` and served via `npm run start`. See `docs/guides/deploy.md`.

# Where things go

This file is an index, not a manual. Keep only what agents need in every session.

| Content | Location |
|---|---|
| Project summary, structure, main commands | This file |
| Rules (how to work) | `.claude/rules/<topic>.md`, listed above |
| Skills (reusable workflows) | Global; which to use: `.claude/rules/skills-and-plugins.md`. Project-only skills: `.agents/skills/<name>/` (all agents) or `.claude/skills/<name>/` (Claude only) |
| Notes for one folder only | `<folder>/CLAUDE.md`, plus `<folder>/AGENTS.md` pointing to it |
| Architecture, API, database, guides, decisions | `docs/`, listed in `docs/README.md` |
| Claude Code hooks and settings | `.claude/settings.json` |
| Pointer for Codex and other agents | `AGENTS.md` (do not put content there) |

# Keeping this file small

- Hard limit: 200 lines for `AGENTS.md` and `CLAUDE.md`. Claude Code checks this after every edit (`.claude/hooks/check-claude-md.js`).
- Before adding a line, ask: does every agent need this in every session? If not, put it in the table's other locations.
- New rule: add a file to `.claude/rules/` and list it under Rules.
- New folder with its own conventions: add a `CLAUDE.md` inside that folder, and an `AGENTS.md` pointing to it.
- Link to details instead of copying them.
- Delete lines that are outdated or no longer true.
