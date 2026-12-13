# 0003. Pick the page from the URL path instead of a router

- Status: accepted
- Date: TODO: date of the decision

## Context

The site has four pages: the landing showcase (`/`), the full sound library (`/sounds`), the playground (`/playground`), and the docs (`/docs`).

## Decision

`web/src/App.tsx` checks `location.pathname` once. `/docs` shows the docs page, `/playground` shows the playground page, `/sounds` shows the full sound library, and any other path shows the landing page. No router library. The code marks this as a shortcut: fine for four pages.

## Consequences

- No extra dependency.
- The host must serve `index.html` for `/sounds`, `/docs`, and `/playground`.
- Adding more pages should bring in a router (a new ADR).
