# Implementation Plan — Auth UI, Legal Pages, Server-Gated Sound Delivery, and Pre-Production Docs

## Goal
1. **Frontend-only Authentication UI**: `/register` (email + password only) and `/login` (email + password + Google sign-in), built strictly with existing Glaze UI components, plus header navigation links.
2. **Complete Legal Pages**: Standalone `/legal/terms` and `/legal/privacy` pages with full, structured Terms of Service and Privacy Policy tailored to `tonal/ui`, linked from the auth agreement text and footer.
3. **Server-Side Sound Asset Gate (Dev-Playable)**: Move the 2,700 MP3 previews out of `web/public/previews/` into a server-only directory (`web/storage/previews/`) and serve them via `GET /api/sounds/[id]`. The 150 free sounds (`tier.json`) always return `200 OK`; locked sounds pass through a server policy seam (`web/src/lib/sound-access.ts`) that allows playback in development by default (`X-Tonal-Access: dev-bypass`) and enforces `403 Forbidden` when `TONAL_ENFORCE_LOCK=true` (and later against DB entitlements).
4. **Pre-Production Documentation & ADR**: Create dedicated pre-production docs (`docs/architecture/pre-production.md`), add ADR `0007`, and update existing architecture/API docs.

---

## Proposed Changes

### 0. Save Plan (per `.claude/rules/plan-before-bigger-tasks.md`)
- Save this approved plan verbatim to `.agents/plan/2026-12-17-auth-and-preprod-access-control.md` before the first code change.

### 1. Server-Side Sound Asset Delivery & Access Seam
- **Move `web/public/previews/` → `web/storage/previews/`** (`git mv`) so MP3s are no longer served statically from `web/public/` (direct `/previews/<id>.mp3` requests will return `404`).
- **[NEW] `web/src/lib/sound-access.ts`**:
  - Allowlists valid 16-hex preview IDs from `premium.json` (`isValidPreviewId`).
  - Identifies the 132 free preview IDs from `tier.json` (`isFreePreviewId`).
  - `checkSoundAccess(id)` returns `{ allowed: true, reason: "free" }` for free sounds; for locked sounds, returns `{ allowed: false, reason: "locked" }` when `process.env.TONAL_ENFORCE_LOCK === "true"`, otherwise `{ allowed: true, reason: "dev-bypass" }` so development playback keeps working. Marks the exact seam where DB entitlement checks will plug in.
- **[NEW] `web/src/app/api/sounds/[id]/route.ts`**:
  - `GET` handler (`runtime = "nodejs"`).
  - Validates `id` (`400` malformed / `404` unknown), checks `checkSoundAccess(id)` (`403` JSON `{ error, code: "SOUND_LOCKED", tier: "locked" }` when locked), and streams `web/storage/previews/<id>.mp3` with `Content-Type: audio/mpeg` and `X-Tonal-Access` header.
- **[MODIFY] `web/src/lib/previews.ts`**:
  - Fetch `/api/sounds/${id}` instead of `/previews/${id}.mp3`, throwing on `!r.ok` so failed/403 responses do not poison the buffer cache.
- **[MODIFY] `web/scripts/render-previews.mjs`**:
  - Point `OUT` to `web/storage/previews`.

### 2. Authentication Pages (Frontend Only)
- **[NEW] `web/src/sections/auth.tsx`**:
  - Shared Glaze UI `AuthForm` (`Card`, `CardHeader`, `CardContent`, `CardFooter`, `Input`, `Button`, `VoiceOrb`, `toast`).
  - `mode="register"`: **Email** and **Password** fields only (with client-side validation and pre-production toast on submit).
  - `mode="login"`: **Continue with Google** outline button (inline Google mark + pre-production toast), quiet divider, **Email** and **Password** fields, and submit button.
  - Agreement copy on both pages: `By continuing, you agree to our Terms and Privacy Policy.` linking to `/legal/terms` and `/legal/privacy`.
  - Footer cross-link between `/login` and `/register`.
- **[NEW] `web/src/app/login/page.tsx`** and **`web/src/app/register/page.tsx`**:
  - App Router pages with page metadata rendering `<AuthForm mode="login" />` and `<AuthForm mode="register" />`.

### 3. Legal Pages (`/legal/terms` & `/legal/privacy`)
- **[NEW] `web/src/sections/legal.tsx`**:
  - Structured editorial layout (`max-w-3xl`, clear `h1`/`h2` hierarchy, spacing, section anchors, last-updated date, cross-links).
  - Complete, real **Terms of Service** and **Privacy Policy** written specifically for `tonal/ui` (covering pre-production status, 150 free sounds, future paid plans, prohibited redistribution/resale/AI training, `localStorage` `tonal-ui-settings`, future account/Google sign-in data handling, security, and user rights).
- **[NEW] `web/src/app/legal/terms/page.tsx`** and **`web/src/app/legal/privacy/page.tsx`**:
  - Separate App Router pages with metadata.

### 4. Header, Shell, and Footer Integration
- **[MODIFY] `web/src/components/app-shell.tsx`**: Extend `Page` union and `pageFromPath` for `/login`, `/register`, and `/legal/*`.
- **[MODIFY] `web/src/sections/header.tsx`**: Add `Log in` and `Sign up` links to the nav bar using Glaze `Button` variants.
- **[MODIFY] `web/src/sections/how.tsx`**: Add `Terms` and `Privacy Policy` links to `Footer`.

### 5. Pre-Production Documentation & ADR
- **[NEW] `docs/architecture/pre-production.md`**: Dedicated **PRE-PRODUCTION** access-control plan (150 free / remaining locked via backend + planned DB tables `users`, `oauth_accounts`, `sessions`, `sound_tiers`, `user_entitlements`, `TONAL_ENFORCE_LOCK` dev toggle, and clear distinction from `prompts/PRODUCTION.md` and unfinalized business requirements).
- **[NEW] `docs/architecture/decisions/0007-pre-production-server-sound-gate-and-auth-ui.md`**: Amends ADR 0005.
- **[MODIFY]** `docs/README.md`, `docs/architecture/overview.md`, `docs/architecture/data-flow.md`, `docs/api/README.md` to reflect the new routes and `/api/sounds/[id]`.

---

## Verification Plan
1. `npm run check:bundle` (in `web/`) — TypeScript check, Next.js build, and bundle leak check.
2. `npm run test:e2e` (in `web/`) — Updated `web/e2e/app.spec.ts` covering:
   - `/login`, `/register`, `/legal/terms`, `/legal/privacy` status `200`, headings, titles, zero console/hydration errors.
   - `/register` email + password fields only, agreement links, validation, and submit feedback; `/login` email + password + Google button + agreement links.
   - `/sounds` playback fetches `/api/sounds/<id>` with `200 OK` (dev playback preserved).
   - Direct `/previews/<id>.mp3` returns `404`; invalid `/api/sounds/bad-id` returns `400`/`404`.
3. **Lock-enforcement smoke check**: Start `next start` with `TONAL_ENFORCE_LOCK=true` and verify a free preview ID returns `200` (`X-Tonal-Access: free`) while a locked preview ID returns `403` (`SOUND_LOCKED`).
