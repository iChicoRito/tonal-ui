# Docs: multi-page documentation like nexus-ui.com/docs

## Goal
Replace the single short /docs guide with a real documentation site, same layout idea as nexus-ui.com/docs/introduction:
left sidebar with grouped pages, article with breadcrumb + H1 + lead + H2 sections, right "On this page" list, Previous/Next links at the bottom.

## Changes
1. `web/src/sections/docs-pages.tsx` (new): `PAGES` array `{ slug, group, title, desc, sections: { id, title, body }[] }`. Content written from the real API in `engine-core.js` / `sounds-free.js` (no invented features).
   - Getting started: Introduction, Quick start, Installation
   - Using sounds: Playing sounds, Loops, Keyboard sounds, Settings and feel, Custom tones (playSynth)
   - Reference: API, Settings, Sound keys (category table built from `GROUPS`/`COUNT`), Free and premium, FAQ
2. `web/src/sections/docs.tsx`: rewrite layout. Pick page from `location.pathname` (`/docs` = introduction, unknown slug = introduction). Sidebar links are plain `<a href="/docs/<slug>">`. Right TOC uses the existing IntersectionObserver hook on the page's section ids (xl screens only). Prev/next from `PAGES` order.
3. `web/src/App.tsx`: `/docs` and `/docs/*` both open the docs page; title uses page title.
4. Docs: `docs/guides/deploy.md`, `CLAUDE.md`, ADR 0003 mention `/docs/*` fallback.

## Not doing
Search box, package-manager tabs, live previews, copy-page button.

## Checks
`npm run build`, `npm run check:bundle`; Playwright: open /docs, /docs/api, a bad slug; click sidebar + next; screenshot desktop and mobile.
