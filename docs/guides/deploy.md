# Deploy

Release steps.

1. In `web/`, run `npm ci`, then `npm run check:bundle` (Next.js build plus leak check). The built Next.js app is written to `web/.next/`, and premium previews live in `web/public/previews/`. Do not upload or expose `sounds-premium/` to clients.
2. Deploy `web/` to a Node.js host supporting Next.js (`npm run start`, serving on port `3000` or `$PORT`), including `web/.next/` and `web/public/previews/`.
3. CI: `.github/workflows/ci.yml` runs `npm run check:bundle` and `npm run test:e2e`. TODO: which host is used, its URL, and any deploy config.
