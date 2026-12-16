# Next.js App Router Migration Plan (Option A: In-Place Inside `web/`)

Migrate `web/` from Vite + React 19 SPA to Next.js App Router inside `web/` (`web/src/app/`) in standard server mode, keeping `web/src/lib/`, `web/src/components/`, `web/src/sections/`, `web/public/previews/`, and root `sounds-premium/` at their exact paths so `sounds-premium/index.js` and `web/scripts/render-previews.mjs` remain untouched.

## Standing Constraints
- Follow `CLAUDE.md` and all `.claude/rules/` files:
  - Do NOT commit (`git.md`: never commit unless user asks).
  - Keep `CLAUDE.md` strictly under 200 lines.
  - Save this plan word-for-word to `.agents/plan/2026-12-16-nextjs-migration.md` BEFORE the first code edit (`.claude/rules/plan-before-bigger-tasks.md`).
- Follow Director Test Policy:
  - `retries: 0`, `forbidOnly: true`, zero `.skip`/`.only`/`.fixme`, zero `waitForTimeout` or sleeps, zero soft asserts.
  - On test failure, fix root cause; never loosen assertions or mute tests.
- Follow sandbox rules: run commands sandboxed first; only use `BypassSandbox: true` on the single command that genuinely needs network/port binding (e.g. `npm install` if registry is uncached, or binding localhost if sandbox blocks it).

---

## Step 0: Branch & Persist Plan
1. Create a working branch from `main` without committing: `git checkout -b feat/nextjs-migration`.
2. Create `.agents/plan/2026-12-16-nextjs-migration.md` containing this exact plan before making any code edits.
3. Check if `web/.gitignore` exists (read it if present) so Next.js/Playwright artifacts are properly ignored.

---

## Step 1: Verify Current Baseline
1. Inside `web/`, install existing dependencies (`npm ci`) and run `npm run check:bundle` to confirm the untouched Vite baseline builds and passes the leak check cleanly.

---

## Step 2: Swap Build & Dependencies to Next.js (`web/`)
1. Update `web/package.json`:
   - Remove from `dependencies`/`devDependencies`: `vite`, `@vitejs/plugin-react`, `@tailwindcss/vite`.
   - Add to `dependencies`: `next` (latest stable supporting React 19), `@tailwindcss/postcss` (`^4`).
   - Add to `devDependencies`: `@playwright/test` (version matching existing `playwright`).
   - Note on `typescript: ~6`: test if `next build` + `tsc --noEmit` works cleanly with TS 6; if Next.js rejects TS 6 (peer dep or `next typegen`/TS error), switch `typescript` to `^5.8.3` and note it in the final report.
   - Update `scripts`:
     ```json
     "dev": "next dev -p 5192",
     "build": "tsc --noEmit && next build",
     "start": "next start -p 5192",
     "render:previews": "node scripts/render-previews.mjs",
     "check:bundle": "npm run build && node scripts/check-bundle.mjs",
     "test:e2e": "playwright test"
     ```
2. Delete Vite-only files:
   - `web/vite.config.ts`
   - `web/index.html`
   - `web/src/main.tsx`
   - `web/tsconfig.app.json`
   - `web/tsconfig.node.json`
3. Create `web/next.config.ts`:
   ```ts
   import type { NextConfig } from "next"

   const nextConfig: NextConfig = {
     productionBrowserSourceMaps: false,
   }

   export default nextConfig
   ```
4. Create `web/postcss.config.mjs`:
   ```js
   const config = {
     plugins: {
       "@tailwindcss/postcss": {},
     },
   }

   export default config
   ```
5. Replace `web/tsconfig.json` with a single Next.js-compatible config (`strict: true`, `noEmit: true`, `moduleResolution: "bundler"`, `resolveJsonModule: true`, `jsx: "react-jsx"` or `"preserve"` as Next prefers, `plugins: [{ "name": "next" }]`, `paths: { "@/*": ["./src/*"] }`, `include: ["next-env.d.ts", "src/**/*.ts", "src/**/*.tsx", ".next/types/**/*.ts"]`, `exclude: ["node_modules", "scripts"]`).
6. Update `web/components.json`: set `"rsc": true`.
7. Update `.gitignore` (or `web/.gitignore`): ignore `web/.next/`, `web/out/`, `web/next-env.d.ts`, `web/playwright-report/`, `web/test-results/`.
8. Run `npm install` inside `web/`.

---

## Step 3: Fix SSR / Hydration Hazards & Build Client Shell

### 3.1 Category Tone CSS (`web/src/lib/catalog.ts`)
- Replace the `if (typeof document !== "undefined") { ... document.head.appendChild(...) }` block (lines 109–116) with a pure exported string constant:
  ```ts
  export const CATEGORY_TONE_CSS = CATS.map(([c], i) => {
    const [L, C, h] = CAT_COLORS[i % CAT_COLORS.length]
    return `[data-tone="cat-${c}"]{--tone-solid:oklch(${L - 0.25} ${C} ${h});--tone-soft:oklch(0.97 0.02 ${h});--tone-ink:oklch(${L - 0.32} ${C} ${h});--tone-edge:oklch(0.85 0.09 ${h});--tone-on:#fff}` +
      `.dark [data-tone="cat-${c}"]{--tone-solid:oklch(${L} ${C} ${h});--tone-soft:oklch(${L} ${C} ${h} / 13%);--tone-ink:oklch(0.92 0.06 ${h});--tone-edge:oklch(${L} ${C} ${h} / 32%);--tone-on:oklch(0.25 0.08 ${h})}`
  }).join("")
  ```
- CRITICAL: Do NOT alter the formatting of `GROUPS` tuples in `catalog.ts`; `web/scripts/check-bundle.mjs` extracts all 63 category IDs with `/\["([a-z0-9]+)", "[^"]+"(?:, "[a-z]+")?\]/g`.

### 3.2 Sound Context & Persistent Shell
1. Create `web/src/components/sound-provider.tsx` (`"use client"`):
   - Export `Material`, `Prefs`, `DEF`, `Now`, `SoundProvider`, `useSound`.
   - Keep `load()` validation logic identical (`KEY = "tonal-ui-settings"`), guarding `typeof window === "undefined"`.
   - Hydration-safe state:
     - `const [prefs, setPrefs] = React.useState<Prefs>(DEF)`
     - `const [hydrated, setHydrated] = React.useState(false)`
     - Mount `useEffect`: `setPrefs(load()); setHydrated(true)`
     - Sync `useEffect([prefs, hydrated])`: sync engine `settings`, set `document.documentElement.dataset.material = prefs.material`, and ONLY call `localStorage.setItem(KEY, JSON.stringify(prefs))` when `hydrated === true` so defaults never overwrite saved user settings before hydration completes!
   - Own `now`, `dockNow`, `playing`, `settingsOpen`, `setSettingsOpen`, `update`, `play`, `playCard`, `setMuted` (exact same logic as `web/src/App.tsx`).
2. Create `web/src/components/app-shell.tsx` (`"use client"`):
   - Derive `page: "home" | "sounds" | "playground" | "docs" | "pricing"` from `usePathname()` (`next/navigation`):
     - `pathname === "/docs" || pathname.startsWith("/docs/")` -> `"docs"`
     - `pathname === "/playground"` -> `"playground"`
     - `pathname === "/sounds"` -> `"sounds"`
     - `pathname === "/pricing"` -> `"pricing"`
     - otherwise -> `"home"`
   - Render `<Toaster>` wrapping the layout wrapper (`Grainient` backdrop using `FINISH_GRAINIENT[prefs.material]`, `<Header>`, `<main className="flex-1">{children}</main>`, `<Footer>`, conditional `<MiniPlayer>` when `page !== "playground"`, and `<SettingsSheet>`).
3. Update imports from `@/App` -> `@/components/sound-provider` in all 7 files:
   - `web/src/sections/header.tsx`
   - `web/src/sections/hero.tsx`
   - `web/src/sections/library.tsx`
   - `web/src/sections/mini-player.tsx`
   - `web/src/sections/playground.tsx`
   - `web/src/sections/playground/room-spectrum.tsx`
   - `web/src/sections/settings-sheet.tsx`
4. Delete `web/src/App.tsx`.

### 3.3 Fix Section & Component SSR / Hydration / Navigation Bugs
Add `"use client"` to interactive components/sections and fix every SSR/hydration hazard:
- `web/src/sections/library.tsx` (`"use client"`):
  - `SoundShowcase` (line 85): replace `React.useState<Sound[]>(() => pickRandom(20))` with deterministic initial `React.useState<Sound[]>(() => ALL.slice(0, 20))` (shuffle button still calls `setItems(pickRandom(20))`).
  - `SoundCard` (line 435): replace `React.useState(makeSparks)` with `React.useState<Spark[]>([])` (sparks are generated on click via `setSparks(makeSparks())`).
  - Replace `<a href="/sounds">` and `<a href="/playground#keyboard">` with `<Link href=...>`.
- `web/src/sections/playground.tsx` (`"use client"`):
  - Remove module/render-time `initialTab()` reading `location.hash`/`location.search`.
  - Initialize `const [tab, setTab] = React.useState<PlaygroundTab>("playground")` and set `"keyboard"` inside a mount `useEffect` when `window.location.hash === "#keyboard" || new URLSearchParams(window.location.search).get("tab") === "keyboard"`.
  - Guard `switchTab` with `window.location.href` / `window.history.replaceState`.
- `web/src/sections/playground/keyboard-sim.tsx` (`"use client"`):
  - Replace `React.useState(() => buildPassage(55))` (line 157) with deterministic initial passage (e.g. `WORDS.slice(0, 55).join(" ")` or deterministic seeded `buildPassage(55, 1)` on initial render, keeping random on new test/reset).
  - Replace `React.useState(() => performance.now())` (line 161) with `React.useState(0)` (live timer updates via `requestAnimationFrame` / interval once typing starts).
- `web/src/sections/playground/room-spectrum.tsx` and `synth-pad.tsx`: add `"use client"`.
- `web/src/sections/docs.tsx` (`"use client"`):
  - Remove `location.pathname` usage from `currentDoc()`. Change `Docs` signature to `export function Docs({ slug }: { slug?: string })` and resolve `const page = PAGES.find((p) => p.slug === slug) ?? PAGES[0]`.
  - Replace `location.assign(\`/docs/\${e.target.value}\`)` with `router.push(\`/docs/\${e.target.value}\`)` using `useRouter()` from `next/navigation`.
  - Replace `<a href={\`/docs/\${...}\`}>` in `DocsSidebar` and `PrevNext` with `<Link href={\`/docs/\${...}\`}>`. Keep `#section` links as `<a href="#...">`.
- `web/src/sections/docs-pages.tsx`:
  - Keep free of `"use client"` (it is pure static JSX/data that imports client `CopySnippet`, so Server Components like `app/docs/[slug]/page.tsx` can import `PAGES` for `generateStaticParams` and `generateMetadata`).
  - Replace internal `<a href="/...">` links with `Link` from `next/link`.
- `web/src/sections/header.tsx`, `hero.tsx`, `how.tsx`, `mini-player.tsx`, `pricing.tsx`, `settings-sheet.tsx`:
  - Add `"use client"` to interactive sections (`header.tsx`, `hero.tsx`, `mini-player.tsx`, `pricing.tsx`, `settings-sheet.tsx`).
  - Replace internal `<a href="/...">` with `<Link href="/...">` (keep `/#how` as `<Link href="/#how">`).
- `web/src/components/Grainient.tsx`, `web/src/components/sound-glow.tsx`, and interactive UI components in `web/src/components/ui/`:
  - Add `"use client"` to `Grainient.tsx`, `sound-glow.tsx`, `audio-waveform.tsx`, `badge.tsx`, `button.tsx`, `copy-snippet.tsx`, `dialog.tsx`, `dropdown-menu.tsx`, `input-group.tsx`, `input.tsx`, `scroll-area.tsx`, `sheet.tsx`, `slider.tsx`, `switch.tsx`, `tabs.tsx`, `toast.tsx`, `tooltip.tsx` (check `voice-orb.tsx` too and mark `"use client"` if it uses hooks/client APIs).

---

## Step 4: Create Next.js App Router Routes (`web/src/app/`)
Create thin page wrappers using `useSound()` where needed:
1. `web/src/app/layout.tsx`:
   - `import "@/index.css"`
   - `import { CATEGORY_TONE_CSS } from "@/lib/catalog"`
   - Export `metadata: Metadata = { title: { default: "Tonal UI sounds", template: "%s · Tonal UI sounds" }, description: "3,000 UI sounds synthesized with the Web Audio API." }`
   - Render:
     ```tsx
     <html lang="en" className="dark" data-material="solid" suppressHydrationWarning>
       <head>
         <style dangerouslySetInnerHTML={{ __html: CATEGORY_TONE_CSS }} />
       </head>
       <body>
         <SoundProvider>
           <AppShell>{children}</AppShell>
         </SoundProvider>
       </body>
     </html>
     ```
2. `web/src/app/page.tsx`: renders client component `HomePage` (`Hero` + `SoundShowcase` + `HowItWorks`, wired to `useSound()`).
3. `web/src/app/sounds/page.tsx`: exports `metadata = { title: "Sounds" }`, renders client component wiring `useSound()` to `<Library prefs={prefs} update={update} play={playCard} now={now} />`.
4. `web/src/app/playground/page.tsx`: exports `metadata = { title: "Playground" }`, renders client component wiring `useSound()` to `<Playground prefs={prefs} update={update} play={play} now={now} setMuted={setMuted} />`.
5. `web/src/app/pricing/page.tsx`: exports `metadata = { title: "Pricing" }`, renders `<Pricing />`.
6. `web/src/app/docs/page.tsx`: exports `metadata = { title: \`\${PAGES[0].title} · Docs\` }`, renders `<Docs slug={PAGES[0].slug} />`.
7. `web/src/app/docs/[slug]/page.tsx`:
   - `export function generateStaticParams() { return PAGES.map((p) => ({ slug: p.slug })) }`
   - `export async function generateMetadata({ params }: { params: Promise<{ slug: string }> })` -> awaits `params`, resolves `doc = PAGES.find((p) => p.slug === slug) ?? PAGES[0]`, returns `{ title: \`\${doc.title} · Docs\` }`.
   - Default export awaits `params` and renders `<Docs slug={slug} />`.
8. `web/src/app/not-found.tsx`: clean 404 page matching Glaze theme with `<Link href="/">` and `<Link href="/sounds">`.

---

## Step 5: Update Bundle Leak Check (`web/scripts/check-bundle.mjs`)
1. Update `web/scripts/check-bundle.mjs` to inspect Next.js public output instead of `web/dist`:
   - Require `web/.next/static` to exist (fail with message to run `npm run build` first if missing).
   - Walk:
     - `web/.next/static/` (all files — check `.map` files and all text files `\.(js|mjs|cjs|css|html|json|txt|svg|webmanifest)$`)
     - `web/.next/server/app/` (prerendered `.html` and `.rsc` files only, so server-only route code added in the future is not conflated with browser payloads, while any HTML/RSC leak is still caught)
     - `web/public/` (skipping `.mp3` audio files)
   - Keep all 4 security assertions intact:
     1. Zero `.map` files and zero `sourceMappingURL`.
     2. Every `"<category>.<id>"` key must be in `free`.
     3. Zero composer action lists or tokens (`matPlan`, `Button press|t`, `maj:[0,2,4,5,7,9,11]`, `MSLIDE`).
     4. When `../sounds-premium/index.js` is present, zero premium keys and zero premium recipe rows.
2. Run `cd web && npm run check:bundle` and verify it passes with `sounds-premium/` present.
3. Verify `sounds-premium/index.js` still imports `../web/src/lib/engine-core.js` cleanly (e.g. `node -e 'import("./sounds-premium/index.js").then(m => console.log("premium keys:", m.keys.length))'` from repo root).

---

## Step 6: Playwright Full-Flow E2E Suite (`web/playwright.config.ts`, `web/e2e/app.spec.ts`)
1. Create `web/playwright.config.ts`:
   - `testDir: "./e2e"`
   - `retries: 0`
   - `forbidOnly: true`
   - `fullyParallel: false`
   - `use: { baseURL: "http://127.0.0.1:5192" }`
   - `projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }]`
   - `webServer: { command: "npm run start", url: "http://127.0.0.1:5192", reuseExistingServer: false, timeout: 60_000 }`
2. Create `web/e2e/app.spec.ts` covering the full user flow with strict web-first assertions (zero `waitForTimeout`, zero sleeps, zero `.skip`, zero soft asserts):
   - Attach `page.on("console", ...)` and `page.on("pageerror", ...)` in `beforeEach`/`afterEach` (or fixture) to fail on ANY `console.error`, `pageerror`, or hydration warning (`hydration`, `did not match`).
   - **Test 1 — All routes & HTTP status + titles:** `/`, `/sounds`, `/playground`, `/docs`, `/docs/quick-start`, `/docs/api`, `/pricing` return `200`, render expected `<h1>`/landmark, exact `<title>`, zero errors. `/does-not-exist-404` returns HTTP `404` and renders not-found UI.
   - **Test 2 — Landing page (`/`) showcase & MiniPlayer copy-code dialog:** Hero "Try" button works; `SoundShowcase` renders 20 cards; clicking a free card reveals `MiniPlayer` dock with sound name and `Copy code` button; clicking `Copy code` opens dialog containing `playSound("` snippet.
   - **Test 3 — Full Library (`/sounds`) search, categories, favorites, and premium MP3 preview:** Clicking a category updates visible sound list; `/` focuses search input and typing filters cards, `Escape` clears; clicking a card's favorite button persists it under Favorites; clicking a premium sound triggers a `GET /previews/*.mp3` request returning HTTP `200` and displays the locked `Premium` link (`/pricing`) in `MiniPlayer` instead of `Copy code`.
   - **Test 4 — Settings sheet & `localStorage` persistence:** Play a sound on `/sounds`, click `Adjust` in `MiniPlayer` to open Settings sheet, toggle `Mute all`, assert `localStorage.getItem("tonal-ui-settings")` has `muted: true`, reload the page, re-open Settings sheet and assert `Mute all` remains checked, click a sound card and assert the "Sounds are muted" toast appears; click `Reset settings` and assert `muted` returns to `false`.
   - **Test 5 — Persistent AppShell across client navigation:** Play a sound on `/sounds` so `MiniPlayer` is visible, click `Docs` in header (`next/link`), assert URL is `/docs`, header `Docs` link has `aria-current="page"`, and `MiniPlayer` stays visible across navigation.
   - **Test 6 — Playground (`/playground`) tabs & keyboard sim:** Default load shows Sound Playground tab; clicking Mechanical Keyboard updates URL hash `#keyboard` and renders keyboard simulator; typing a letter updates progress without error; direct navigation to `/playground#keyboard` and `/playground?tab=keyboard` opens Mechanical Keyboard tab automatically.
   - **Test 7 — Docs (`/docs`, `/docs/[slug]`) navigation & fallback:** `/docs` shows Introduction; clicking a sidebar item navigates to `/docs/api` and updates `<title>`; Prev/Next navigation works; visiting `/docs/nonexistent-slug` renders the first doc page without errors.
   - **Test 8 — Pricing (`/pricing`) tier switching:** Switching tabs between Free, Premium, and Ultra updates card `data-tier` and CTA links cleanly to `/sounds`.
3. Run `cd web && npm run test:e2e`. All 8 tests must pass on first run with `retries: 0`.

---

## Step 7: Update Docs, ADR & CI
1. Add `docs/architecture/decisions/0006-nextjs-app-router-monolith.md` documenting the move from Vite SPA + path check (superseding ADR 0003) to Next.js App Router inside `web/`.
2. Update:
   - `CLAUDE.md` (stay strictly under 200 lines!)
   - `docs/architecture/overview.md`
   - `docs/architecture/data-flow.md`
   - `docs/guides/deploy.md`
   - `docs/guides/testing.md`
   - `.github/workflows/ci.yml` (keep `working-directory: web`, run `npm ci`, `npm run check:bundle`, install Playwright Chromium + `npm run test:e2e`).
3. Re-run `cd web && npm run check:bundle && npm run test:e2e` as final verification after all doc/config edits.

---

## Re-plan if:
- Installing `next` or running `next build` fails due to `typescript: ~6`, React 19, Tailwind v4, or `@base-ui/react` incompatibility that is not resolved by pinning `typescript` to `^5.8.3`.
- `web/scripts/check-bundle.mjs` flags a `"<category>.<id>"` match inside Next.js framework/runtime chunks (never weaken security checks — hand back with exact matched file and string).
- Any Playwright E2E test fails and the root cause is not an obvious wiring/hydration fix covered in this plan (never retry, skip, sleep, or loosen assertions).
- `sounds-premium/index.js` or `web/scripts/render-previews.mjs` fails to resolve `web/src/lib/engine-core.js`.
- Sandbox blocks Playwright Chromium launch or localhost binding in a way that cannot be resolved cleanly.
