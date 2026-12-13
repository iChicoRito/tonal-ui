# Data flow

How one typical request moves through the system. There is no server request: a "request" here is a user clicking a sound card.

1. On load, `App.tsx` reads saved settings from `localStorage` key `tonal-ui-settings`. It keeps only known keys with the right type and falls back to `DEF` for anything else.
2. When settings change, `App.tsx` copies the engine fields (volume, pitch, randomPitch, variation, humanize, spatial, width, space, muted) into `settings` in `engine-core.js` (through `ui-sounds.js`) and saves all settings back to `localStorage`.
3. The user clicks a sound card in `sections/library.tsx` (or a hero "Try" button). It calls `play(key)` from `App.tsx`. For a free sound `key` is `"<category>.<id>"`, for example `"cta.like"`. For a premium sound it is the opaque preview id from `premium.json`.
4. If sounds are muted, `play` shows a toast and stops. Otherwise it calls `playAny(key)`, or `startLoop(key)` for loop sounds (`previews.ts`). Free keys go to `playSound` / `playLoop`; premium keys play their MP3.
5. Free: `engine-core.js` creates the `AudioContext` on first use, then builds the sound from oscillators and noise, sends it through the mastering chain, and plays it. Premium: `previews.ts` fetches and decodes `/previews/<id>.mp3` once, then plays it into the post-limiter volume node with the pitch setting and random pitch. Both return the random pitch shift in cents, or `null` for an unknown key. A premium loop file holds three copies of one steady cycle. `previews.ts` loops one cycle's span that starts at the cycle's quietest 10 ms, so the jump is not heard. While a loop runs, its card keeps the glow and pixel shimmer lit (`SoundGlow` `hold`).
6. `App.tsx` stores the played sound in `now` and sets `playing` for 900 ms. The card's `SoundGlow`, the hero orb and the bottom `MiniPlayer` react to this.
7. In the mini player, free sounds show "Copy code"; premium sounds show a lock and "Premium" instead. "Copy code" opens a dialog with the usage snippet from `catalog.ts` (`usageCode`). `CopySnippet` writes it to the clipboard.
