# Pre-Production Access Control Plan

> **Phase:** PRE-PRODUCTION ONLY.
> **Production reference:** [prompts/PRODUCTION.md](../../prompts/PRODUCTION.md) describes the finalized commercial product and billing model.
> **Status:** Business requirements (pricing, checkout provider, license wording, and paid entitlement rules) are **not yet finalized**. Everything here is an initial pre-production plan and foundation, not a finalized business implementation.

---

## 1. Purpose and Context

- The repository is kept **public** during pre-production development.
- The initial offering designates **150 sounds as free** without payment (18 code sounds + 132 preview-backed sounds listed in `web/src/lib/tier.json`), while the remaining sounds are **restricted**.
- Relying on frontend UI locks alone is insufficient: any file placed in `web/public/` can be requested directly by URL, bypassing UI badges or disabled buttons.
- Therefore, preview audio assets must live outside `web/public/` and pass through a server-side access check before bytes are returned.

---

## 2. Current Pre-Production Implementation

### 2.1 Authentication UI (Frontend Only)

- `/register` (`web/src/app/register/page.tsx`) collects **email and password only**.
- `/login` (`web/src/app/login/page.tsx`) supports **email/password** and a **Continue with Google** option.
- Both pages link to standalone legal documents at `/legal/terms` and `/legal/privacy`.
- Currently, the auth forms are frontend-only and show pre-production status toasts on submission until the backend database and session endpoints are wired up.

### 2.2 Server-Side Sound Asset Gate

- All 2,700 pre-rendered MP3 previews are stored outside `web/public/` in `web/storage/previews/<id>.mp3`.
- Direct static requests to `/previews/<id>.mp3` return `404`.
- The browser client (`web/src/lib/previews.ts`) fetches previews from `GET /api/sounds/[id]` (`web/src/app/api/sounds/[id]/route.ts`).
- `web/src/lib/sound-access.ts` (`checkSoundAccess(id)`) enforces the initial rule:
  1. Validates `id` against `/^[a-f0-9]{16}$/` (`400` if invalid) and `web/src/lib/premium.json` (`404` if unknown).
  2. **150 free sounds** (`tier.json` `previews` + `free`): always allowed (`200 OK`, `X-Tonal-Access: free`).
  3. **Remaining restricted sounds**:
     - When `TONAL_ENFORCE_LOCK=true`, the server returns `403 Forbidden` (`{ error, code: "SOUND_LOCKED", tier: "locked" }`, `X-Tonal-Access: locked`).
     - When `TONAL_ENFORCE_LOCK` is unset (default in local development), the server returns `200 OK` with `X-Tonal-Access: dev-bypass` so developers can still audition every sound while building.

---

## 3. Planned Backend & Database Access Control

When backend authentication and database persistence are connected, `checkSoundAccess(id)` becomes the single enforcement point without changing client playback code:

```text
Browser -> GET /api/sounds/[id] (with HttpOnly session cookie)
        -> Validate id format & catalog allowlist (premium.json)
        -> Query sound_tiers(id):
             - tier = 'free' -> 200 OK (no login or payment required)
             - tier = 'locked' -> Read session cookie -> lookup sessions + users + user_entitlements
                               -> Active entitlement covers tier? -> 200 OK
                               -> Anonymous or insufficient plan -> 403 Forbidden (SOUND_LOCKED)
```

### Planned Database Tables (Initial Pre-Production Model)

| Table | Purpose | Key Columns |
|---|---|---|
| `users` | Registered accounts | `id`, `email` (unique), `password_hash` (nullable for OAuth-only), `created_at` |
| `oauth_accounts` | Google sign-in links | `id`, `user_id` (FK), `provider` (`'google'`), `provider_user_id` (unique per provider) |
| `sessions` | Server-side HttpOnly sessions | `id` (hashed token), `user_id` (FK), `expires_at`, `created_at` |
| `sound_tiers` | Authoritative server tier map | `preview_id` (PK), `sound_key`, `tier` (`'free'` \| `'locked'`) |
| `user_entitlements` | Account access grants | `user_id` (PK/FK), `plan` (`'free'` \| future tiers), `expires_at`, `updated_at` |

### Rules

- Never trust client headers, query params, or `localStorage` flags to determine sound access.
- Passwords must be hashed server-side (e.g., `scrypt` or `argon2id`); sessions must use `HttpOnly`, `SameSite=Lax`, `Secure` (in production) cookies.
- Keep `sound_tiers` synchronized with `web/src/lib/tier.json` so the 150 free sounds remain accessible without payment.

---

## 4. Known Pre-Production Gaps Before Launch

1. **432 non-free recipes still ship as client JS**: Per [ADR 0005](decisions/0005-label-only-tiers-pre-production.md), `web/src/lib/sounds-free.js` still contains 450 recipes (18 free + 432 Core UI / keyboard recipes). Before production, those 432 recipes must move into `sounds-premium/`, previews must be re-rendered to `web/storage/previews/`, and `check:bundle` check 2 must be pointed strictly at `tier.json`.
2. **Database & OAuth wiring**: Replace the frontend-only pre-production toast handlers in `web/src/sections/auth.tsx` with `/api/auth/register`, `/api/auth/login`, `/api/auth/google`, and `/api/auth/logout` once the database and Google OAuth credentials are provisioned.
3. **Finalized business rules**: Update `sound_tiers` and `user_entitlements` once commercial tiers, pricing, and licensing terms in [prompts/PRODUCTION.md](../../prompts/PRODUCTION.md) are finalized.
