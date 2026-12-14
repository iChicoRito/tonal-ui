# Pricing: one wide card with tabs (Free / Premium / Ultra)

## Goal
Replace the three cards with one wide card, like the user's reference: left panel with tabs, price, blurb, button; right side with what the tier includes. Switching tabs changes the card's look (plain, gold, mythic) smoothly.

## Approach
- `web/src/sections/pricing.tsx`
  - Keep the `TIERS` data, icons and `Particles`. Remove the three-card layout, `TierBody`, `UltraCard`, and the `SoundGlow` wrapper.
  - Glaze `Tabs` (`@/components/ui/tabs`), controlled, default `premium`. Triggers show the tier icon and name. `TabsContent` holds the left panel (price + note + "Most popular" badge, blurb, button). Right column shows sound count, scope, the includes label and the feature list, re-keyed by tier so it fades in.
  - Root `.pc` has `data-tier`. Inside it: glow layers, then fill layers (free / gold / mythic), each `.pc-layer` cross-fading by opacity (gradients cannot transition).
  - Ultra effect: selecting the Ultra tab, or hovering the card while Ultra is shown, fires the click effect from the sound cards: `PixelBurst` (from `@/components/sound-glow`) in the iris tone plus a glow that lights and fades. Not the full `SoundGlow` tunnel, which hid the text.
  - Paid buttons still show the "Checkout opens at launch" toast. Free links to `/sounds`.
- `web/src/index.css`: replace the pricing block. Registered color variables (`@property`) for accent, name, price, muted, button, line, so text and icon colors fade between tiers. Keep the turning gold arcs and mythic rim, the particles, and reduced-motion handling.

## Check
`npm run build`; look at `/pricing` in Playwright on each tab, mid-transition, and at phone width; contrast of text on each fill; reduced motion.
