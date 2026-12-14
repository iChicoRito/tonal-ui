# Pricing page: Free, Premium, Ultra (prompt-06)

## Context

`prompts/prompt-06.md` asks for a modern pricing page with three cards: Free (standard card), Premium (gold, high-end), Ultra (glowing, "mythic"). Text must stay readable on the gold and glow styles. User chose: a new `/pricing` page, prices Free / $10 / $20 (monthly, no billing toggle). Stack is the existing Vite + React 19 + Tailwind 4 + Glaze UI. No backend, so paid buttons cannot check out yet.

## Approach

### 1. `web/src/sections/pricing.tsx` (new)
- `Pricing` component: heading + short intro, then a 3-column grid (`md:grid-cols-3`, stacks on mobile), `max-w-6xl` like other sections.
- One `TIERS` array: `{ id, name, price, note, blurb, features[], cta }`. Content:
  - **Free** — $0, forever. 150 free sounds, `playSound` snippets for free code sounds, Playground, personal use. CTA "Browse free sounds" links to `/sounds`.
  - **Premium** — $10 / month. All 3,000 sounds, keyboard switch packs + typing pad, code for every sound, commercial use. CTA "Get Premium".
  - **Ultra** — $20 / month. Everything in Premium, unlimited commercial projects, team seats (up to 5), early access to new packs, priority sound requests. CTA "Get Ultra".
- Paid CTAs show `toast.add({ title: "Checkout opens at launch" })` (reuse `@/components/ui/toast`), since there is no backend.
- Same layout inside every card so hierarchy matches: tier name + small badge ("Most popular" on Premium, "Mythic" on Ultra) → price (largest text) → one-line blurb → CTA → divider → feature list with `Check` icons (lucide-react, already used).
- Free uses the Glaze `Card` from `@/components/ui/card` as is. Premium and Ultra wrap content in a div with the classes below. Inner content uses a solid dark fill so text never sits on the gold or the glow.

### 2. Card styles in `web/src/index.css` (small block)
- `.tier-gold`: 1px gold gradient rim (padding-box/border-box gradient: `#f6dc8f → #b8862b → #fbe9b0`), warm near-black fill (`#16120a`), soft gold outer shadow. Name and price use gold gradient text (large text only). Body text warm off-white (`#f1e8d2`), muted text `#c9b98f`. CTA: gold gradient fill with dark brown text (`#2a1c04`) — like a gold "Premium" button.
- `.tier-mythic`: rotating conic-gradient rim (violet / cyan / pink) via `@property --tier-angle` animation, outer blurred glow (box-shadow + a blurred `::before` behind the card), deep indigo fill (`#0c0a1d`). Text white / `#c4c0e6`. CTA: light fill with dark text. `@media (prefers-reduced-motion: reduce)` stops the rotation.
- Colors are fixed (not theme tokens) so the cards look the same under every Finish (solid/glass/frost/aurora).

### 3. Wire the route
- `web/src/App.tsx`: add `"pricing"` to `Page`, path check for `/pricing`, `document.title = "Pricing · Tonal UI sounds"`, render `<main className="flex-1"><Pricing /></main>`.
- `web/src/sections/header.tsx`: add `"pricing"` to the `page` prop type and a "Pricing" nav button (same pattern as Sounds/Docs).

### 4. Docs (same change)
- `CLAUDE.md` structure + deploy lines, `docs/guides/deploy.md`, `docs/architecture/overview.md`, ADR 0003 page list: add `/pricing` (same decision, one more path; not a new ADR).

## Skipped on purpose
Billing toggle, real checkout, comparison table, FAQ.

## Files
- New: `web/src/sections/pricing.tsx`
- Edit: `web/src/App.tsx`, `web/src/sections/header.tsx`, `web/src/index.css`, `CLAUDE.md`, `docs/guides/deploy.md`, `docs/architecture/overview.md`, `docs/architecture/decisions/0003-path-check-instead-of-router.md`
- Save this plan to `.claude/plan/2026-12-13-pricing-page.md` before code.

## Verification
- `npm run build` and `npm run check:bundle` in `web/`.
- `npm run dev`, open `http://localhost:5192/pricing` with Playwright MCP: screenshot desktop + mobile width, check all three Finishes, check header link and page title.
- Contrast: compute ratios for body text, price, and CTA text on the gold and mythic fills (target ≥ 4.5:1 body, ≥ 3:1 large text).
- Check reduced-motion stops the Ultra rim animation (`browser_emulate_media`).
- `graphify update .` if `graphify-out/` exists.
