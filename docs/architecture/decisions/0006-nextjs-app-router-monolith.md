# 0006. Use Next.js App Router inside `web/` for a monolith architecture

- Status: accepted
- Date: 2026-12-16
- Supersedes: [0003](0003-path-check-instead-of-router.md)

## Context

The app previously ran as a Vite single-page app in `web/` using a `location.pathname` check in `App.tsx` (ADR 0003). Moving toward a monolith architecture with future backend API routes, auth, and server-gated premium sound delivery requires a full-stack React framework without breaking `sounds-premium/` or the 2,700 pre-rendered MP3 previews.

## Decision

- Migrate `web/` in place from Vite to Next.js App Router in standard server mode (`web/src/app/`).
- Keep `web/src/lib/`, `web/src/components/`, `web/src/sections/`, `web/public/previews/`, and root `sounds-premium/` at their existing paths so `sounds-premium/index.js` and `web/scripts/render-previews.mjs` continue working unchanged.
- Keep audio playback, `localStorage` preferences, `Header`, `MiniPlayer`, and `SettingsSheet` inside a persistent `"use client"` shell (`SoundProvider` and `AppShell`) mounted in `web/src/app/layout.tsx`, so audio and dock state survive client-side route transitions.
- Disable browser source maps (`productionBrowserSourceMaps: false` in `web/next.config.ts`) and pin `turbopack.root` to `web/`.
- Update `web/scripts/check-bundle.mjs` to inspect `web/.next/static/`, prerendered `.html`/`.rsc` payloads in `web/.next/server/app/`, and `web/public/` (excluding `.mp3`).

## Consequences

- Each page (`/`, `/sounds`, `/playground`, `/docs`, `/docs/[slug]`, `/pricing`) has its own App Router entry, static prerendering, and metadata, plus a real HTTP 404 route (`not-found.tsx`).
- Future backend handlers can be added directly under `web/src/app/api/` with server-only isolation for `sounds-premium/`.
- Hosting now runs Next.js (`next start`) rather than static-only SPA hosting.
- An automated Playwright E2E suite (`web/e2e/app.spec.ts`) verifies all routes, hydration, preferences, previews, and navigation.
