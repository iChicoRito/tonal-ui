# Testing

Run and write tests.

There is no unit test runner and no lint script in `web/package.json`.

1. Type-check and build: in `web/`, run `npm run build` (`tsc --noEmit && next build`).
2. Leak check: `npm run check:bundle` builds, then runs `web/scripts/check-bundle.mjs`. It fails if `web/.next/static`, prerendered `.html`/`.rsc` files in `web/.next/server/app`, or `web/public` hold a source map, a `"<category>.<id>"` key not in `tier.json`, composer data, or (when `../sounds-premium` is present) any premium key or recipe row. CI runs it on every push (`.github/workflows/ci.yml`).
3. E2E suite: in `web/`, run `npm run test:e2e` (Playwright Chromium against `next start`, testing routes, hydration/console errors, search/categories/favorites, MP3 previews, `localStorage` persistence, playground, docs, and pricing). Requires `npx playwright install chromium` once.
4. Check by hand: run `npm run dev`, open http://localhost:3000, play sounds, and check `/docs`. Sound output can only be checked by listening.

## Admin panel

Run these commands in `admin/`.

```powershell
npm.cmd run build
npm.cmd run check:bundle
npx.cmd playwright install chromium firefox webkit
npm.cmd run test:e2e
```

Playwright starts a local production server on port 5194. For development-only controls, set `$env:DEV_TEST="1"` and `$env:ADMIN_URL="http://localhost:3001"` in a separate terminal with the dev server already running. Run the test command again. For Chrome, Edge, Firefox and WebKit, set `$env:CROSS_BROWSER="1"` in a fresh terminal. Chrome and Edge must be installed. WebKit gives engine coverage. Check native Safari on Apple hardware.
