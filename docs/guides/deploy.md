# Deploy

Release steps.

1. In `web/`, run `npm install`, then `npm run check:bundle` (build plus leak check). The static site is written to `web/dist/`, including the premium previews in `web/dist/previews/`. Do not upload `sounds-premium/`.
2. Upload `web/dist/` to a static host. The host must serve `index.html` for `/sounds`, `/docs`, every `/docs/<page>`, `/playground`, and `/pricing` too (single-page app fallback), because `App.tsx` picks the page from `location.pathname`.
3. CI: `.github/workflows/ci.yml` runs `npm run check:bundle`. TODO: which host is used, its URL, and any deploy config.
