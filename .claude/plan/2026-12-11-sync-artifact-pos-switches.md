# Plan: sync project with artifact version 1796978033-26cc

1. `web/src/lib/sounds-free.js`: new switch table (`t` linear/tactile, retuned MQ80, Pulse, Cream Yellow Pro, Gateron Brown/Blue, Holy Panda; new Oil King, Boba U4T), `bumpHz` in `kb`, `keyboard` = linear switches, new free category `switch2` = tactile and clicky switches, Phone and Tablet keys2 changes, keyboard/switch2/keys2 gains from the artifact.
2. `web/src/lib/tier.json`: regenerate (Core UI + keyboard + switch2 + keys2 = 450 free).
3. `sounds-premium/index.js`: SALT from the artifact, Materials changes (fabric, ceramic, success), new `pos` GEN entry (Point of sale, 50 sounds, after musicapp), gains for pos, materials, loop.underwater, celebrate.goal-reached.
4. `web/src/lib/catalog.ts`: add `pos` "Point of sale" to App types; rename `keyboard` to "Linear switches"; add `switch2` "Tactile and clicky switches". UI switch pickers and typing pad must handle `switch2`.
5. `npm run render:previews` (2,550 premium), `npm run check:bundle`, keyboard render test.
6. Docs and counts: 3,000 sounds, 450 free, 2,550 premium. `graphify update .`
