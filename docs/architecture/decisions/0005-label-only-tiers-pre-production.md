# 0005. Pre-production: tiers are labels; every sound plays

- Status: accepted
- Date: 2026-12-13
- Amends: [0004](0004-premium-sounds-as-previews.md)

## Context

The free tier is now 150 sounds: 36 categories with 3 sounds and 21 with 2. The 3 keyboard categories (Linear switches, Tactile and clicky switches, More keyboards) and the typing pad are Pro. The site is not in production yet, so every premium sound must still play. Moving about 450 recipes between `sounds-free.js` and `sounds-premium/` and re-rendering previews would be a large, risky change for now.

## Decision

- `web/src/lib/tier.json` is a label only. `free` lists the 18 free keys that ship as code. `previews` lists the preview ids of the 132 free sounds that ship as MP3, so premium keys stay out of the build. 150 in total.
- `catalog.ts` sets `premium` from `tier.json`, and `code` from where the sound ships. Premium sounds show the Pro badge and have no Copy code. Free sounds that ship only as MP3 show "Code coming soon".
- Playback does not change: code sounds play from code, the rest from previews (`previews.ts` uses `code`). The typing pad shows a Pro badge and stays playable.
- Recipes do not move. 450 sounds still ship as code and 2,700 as previews (2,550 before the 2026-12-13 library update added 150).
- `render-previews.mjs` no longer fails when a free-labelled key renders as a preview; it only checks that every free key exists.
- `check:bundle` check 2 now allows every key that ships as code, not only keys in `tier.json`.

## Consequences

- Premium-labelled code (core UI and keyboards) is readable in the public bundle until production.
- Before production: move recipes so code matches `tier.json` (see 0004), render previews again, and point `check:bundle` check 2 back at `tier.json`.
