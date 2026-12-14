# 0003. Pick the page from the URL path instead of a router

- Status: accepted
- Date: TODO: date of the decision

## Context

The site has five pages: the landing showcase (`/`), the full sound library (`/sounds`), the playground (`/playground`), the docs (`/docs`), and pricing (`/pricing`).

## Decision

`web/src/App.tsx` checks `location.pathname` once. `/docs` shows the docs page, `/playground` shows the playground page, `/sounds` shows the full sound library, `/pricing` shows the pricing page, and any other path shows the landing page. No router library. The code marks this as a shortcut: fine for a few pages.

## Consequences

- No extra dependency.
- The host must serve `index.html` for `/sounds`, `/docs`, `/docs/*`, `/playground`, and `/pricing`.
- `/docs/<page>` uses the same path check: `docs.tsx` reads the page slug from `location.pathname` (added 2026-12-13).
- Adding more pages should bring in a router (a new ADR).
