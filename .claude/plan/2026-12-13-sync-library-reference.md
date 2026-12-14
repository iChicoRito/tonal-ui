# Sync the sound library with reference/tonal-ui.html

## Goal
Make the project's sounds match the user's latest library (reference/tonal-ui.html, saved from the artifact): 60 main categories x 50 = 3,000, plus 3 keyboard categories x 50 = 150, kept separate. Copy recipes, settings and loudness gains exactly. Keep structure, styling and the security split (premium recipes never in the browser bundle).

## What the comparison found (reference vs project, run in Node)
- Engine (engine-core.js): no change.
- New: 3 categories, 150 sounds: vcall (Video calls), browser (Browser), health (Health and medical). All composer-generated (GEN), so premium.
- Composer: SALT changed. GEN gains the 3 new categories.
- Recipes changed: celebrate.goal-reached, wear.micro-snap (premium). Text changed: 1 pos row, 5 keyboard rows.
- Gains changed: 125 (collab 1, loop 1, wear 1, keyboards 122) plus gains for the 150 new sounds.
- Keyboards: all 30 switches retuned (KB/KK block).

## Changes
1. `sounds-premium/index.js` (private): replace SALT and GEN from the reference; replace the changed library rows; replace GAINS with the reference gains for every premium key. Done by script, copying text from the reference, not by hand.
2. `web/src/lib/sounds-free.js`: replace the keyboard block (KB through kb()) and changed rows from the reference; replace GAINS with the reference gains for the free-code keys (6 Core UI categories + 3 keyboard categories). By script.
3. `web/src/lib/catalog.ts`: GROUPS follow the reference order; add the 3 new categories; move the 3 keyboard categories into their own "Keyboards" group, separate from the main library. Extend CAT_COLORS to 63 distinct colors.
4. Previews: `npm run render:previews` re-renders premium MP3s and rewrites premium.json (new 150 + changed sounds).
5. `web/scripts/check-bundle.mjs`: category count check 60 -> 60 main + 3 keyboard (63 total). No other security change.
6. Docs: overview / glossary / ADR notes where counts are stated.

## Check
- Script: main 60 x 50 = 3,000; keyboards 3 x 50 = 150; every key's recipe text and gain equals the reference.
- `npm run build`, `npm run check:bundle`.
- Play every sound with no errors: free code sounds in headless Chromium; premium previews: every row in premium.json has an MP3 that decodes.
