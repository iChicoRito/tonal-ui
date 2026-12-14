# Pricing: moving glow border + particles on Premium and Ultra

## Goal
Premium and Ultra cards: a glow that moves around the border, small floating particles, and a dark fill (no yellow background). Stay in the site's dark theme.

## Changes
- `web/src/index.css` (pricing block):
  - Premium fill: neutral near-black with a faint gold tint at the top, not a warm brown.
  - Premium rim: faint static gold hairline plus a bright gold arc that turns around the border (same `--tier-angle` animation as Ultra). A blurred copy of the arc behind the card makes the soft outer glow.
  - Ultra fill: neutral near-black with a faint violet tint. Keep its multi-color turning rim and glow.
  - `.tier-particles`: dots that rise and fade inside the card, gold on Premium, violet/cyan/pink on Ultra. Low opacity, 2-3px, behind the text.
  - Reduced motion: stop the rim and hide the particles.
- `web/src/sections/pricing.tsx`: add a small `Particles` element (fixed positions from the index, no random) inside the Premium and Ultra cards; put the card body above it.

## Check
`npm run build`, look at `/pricing` in Playwright, check contrast on the new fills, check reduced motion.
