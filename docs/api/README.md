# API conventions

Endpoints are defined in [openapi.yaml](openapi.yaml). That file is the source of truth.

In pre-production, the app exposes one server route (`GET /api/sounds/[id]`) alongside the client JavaScript API in `web/src/lib/ui-sounds.js` (`playSound`, `playKey`, `playLoop`, and others), documented on the `/docs` page (`web/src/sections/docs.tsx`).

- Base URL: Same-origin (`/api/...`).
- `GET /api/sounds/[id]`: Validates the 16-char hex preview id against `web/src/lib/premium.json` (`400` malformed, `404` unknown), checks `checkSoundAccess(id)` in `web/src/lib/sound-access.ts` (`200` `audio/mpeg` for the 150 free sounds or dev bypass; `403` `SOUND_LOCKED` when `TONAL_ENFORCE_LOCK=true`). See [pre-production plan](../architecture/pre-production.md).
- Auth: Frontend-only UI at `/login` and `/register`; server-side session auth not yet wired.
- Errors: JSON `{ error, code?, tier? }` with `400`, `403`, or `404`.
- Versioning: Not used in this project.
