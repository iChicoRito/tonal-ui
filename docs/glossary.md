# Glossary

| Word | Meaning |
|---|---|
| Sound key | `"<category>.<id>"`, for example `"cta.like"`. Passed to `playSound`. Premium keys never appear in the public site. |
| Free sound | A sound listed in `web/src/lib/tier.json`. Its recipe ships in `sounds-free.js` and plays from code. |
| Premium sound | Any sound not in `tier.json`. Its recipe stays in the private `sounds-premium/` folder; the site plays its preview and shows a lock. |
| Preview | A pre-rendered MP3 of a premium sound, `web/public/previews/<id>.mp3`. `<id>` is the first 16 hex characters of sha256(key). |
| Composer | The premium code that generates most sounds from a seeded plan (`plan`, `matPlan`, `GEN`, `SALT`, `ACTIONS`). |
| Category | A set of sounds, such as `cta` or `ai`. 60 in total; listed in `GROUPS` in `web/src/lib/catalog.ts`. |
| Group | A heading in the library side panel that holds categories, such as "Core UI" or "Styles". |
| Tone | A category's own color, `cat-<id>`: each of the 63 categories (60 main + 3 keyboard) gets its own color from a fixed list in `catalog.ts` (`CAT_COLORS`), picked so no two look alike, set with the same CSS variables as Glaze's five named tones (`iris`, `fern`, `clay`, `sun`, `ocean`), which the playground still uses. Colors its glow and badge. |
| Loop | A sound that repeats until stopped (`playLoop` / `stopLoop`). Its cycle length is the `loop` field. |
| Switch | A keyboard sound set for `playKey`, such as `holy-panda`. 30 in total (`switches`): 20 real mechanical switches (10 linear in `keyboard`, 10 tactile and clicky in `switch2`), each a bank of tuned resonators (`strikeBank` in `engine-core.js`), plus 10 other keyboards. `playKey` plays press and release; `playKeyUp` plays the release only. |
| Spatial | Placement mode: `"off"`, `"stereo"` or `"3d"` (HRTF panning around the head). |
| Humanize | Tiny random changes to timing, tone and level on every play. |
| Mastering chain | The shared EQ, saturation, echo, room and limiter every sound passes through in `engine-core.js`. |
| Glow | The light effect on a card when its sound plays (`SoundGlow`, built on the Glaze `VoiceOrb`). |
| Mini player | The bottom dock that shows the last played sound and opens its code dialog. |
| Glaze UI | The component set and theme copied from the local Glaze UI template into `web/src/components/ui/` and `web/src/glaze.css`. |
| Artifact | The Claude artifact the sound engine and categories were copied from. |
| Prefs | User settings in `App.tsx`, saved in `localStorage` under `tonal-ui-settings`. |
