# 0007. Pre-production: server-gated preview delivery and auth UI

- Status: accepted
- Date: 2026-12-18
- Amends: [0005](0005-label-only-tiers-pre-production.md)

## Context

Pre-production previously served all 2,700 MP3 previews directly from `web/public/previews/<id>.mp3`, which meant any locked sound could be fetched directly without a server check. Prompt 07 also introduces user registration (`/register`), login (`/login` with email/password and Google sign-in), standalone legal pages (`/legal/terms`, `/legal/privacy`), and a server-side access-control seam for the 150 free sounds vs. remaining locked sounds while keeping development playback working.

## Decision

- Move all 2,700 MP3 preview files from `web/public/previews/` to `web/storage/previews/` (server-only, not statically served).
- Serve previews exclusively through `GET /api/sounds/[id]` (`web/src/app/api/sounds/[id]/route.ts`) backed by `checkSoundAccess(id)` in `web/src/lib/sound-access.ts`.
- Free sounds listed in `web/src/lib/tier.json` (`previews`) always return `200 OK` (`X-Tonal-Access: free`).
- Locked sounds return `403 Forbidden` (`SOUND_LOCKED`) when `TONAL_ENFORCE_LOCK=true`, and return `200 OK` (`X-Tonal-Access: dev-bypass`) by default during development so all sounds remain playable until backend auth/database entitlements are connected.
- Add frontend-only `/register` (email + password only) and `/login` (email + password + Google sign-in) pages using Glaze UI components, plus `/legal/terms` and `/legal/privacy`.
- Document the pre-production access-control plan separately in `docs/architecture/pre-production.md`.

## Consequences

- Direct requests to `/previews/<id>.mp3` return `404`; all preview audio flows through `/api/sounds/[id]`.
- `web/scripts/render-previews.mjs` writes to `web/storage/previews/`.
- `web/src/lib/sound-access.ts` provides a single server-side seam to plug in database-backed `users` and `user_entitlements` checks later without changing client audio code.
- The 432 non-free recipes in `web/src/lib/sounds-free.js` (ADR 0005) still require migration to `sounds-premium/` before production launch.
