# Data flow

See [admin data flow](admin.md#data-flow) for the staff demo. The steps below describe public playback.

How one typical request moves through the system. There is no server request: a "request" here is a user clicking a sound card.

1. On load, `SoundProvider` (`web/src/components/sound-provider.tsx`) hydrates with `DEF` and reads saved settings from `localStorage` key `tonal-ui-settings` in a mount effect. It keeps only known keys with the right type and falls back to `DEF` for anything else.
2. When settings change, `SoundProvider` copies the engine fields (volume, pitch, randomPitch, variation, humanize, spatial, width, space, muted) into `settings` in `engine-core.js` (through `ui-sounds.js`) and saves all settings back to `localStorage` once hydrated.
3. The user clicks a sound card in `sections/library.tsx` (or a hero "Try" button). It calls `play(key)` from `useSound()`. For a free sound `key` is `"<category>.<id>"`, for example `"cta.like"`. For a premium sound it is the opaque preview id from `premium.json`.
4. If sounds are muted, `play` shows a toast and stops. Otherwise it calls `playAny(key)`, or `startLoop(key)` for loop sounds (`previews.ts`). Free keys go to `playSound` / `playLoop`; premium keys play their MP3.
5. Free: `engine-core.js` creates the `AudioContext` on first use, then builds the sound from oscillators and noise, sends it through the mastering chain, and plays it. Premium: `previews.ts` fetches `/api/sounds/<id>` (validated and policy-checked by `sound-access.ts`, reading `web/storage/previews/<id>.mp3`), decodes it once, and plays it into the post-limiter volume node with the pitch setting and random pitch. Both return the random pitch shift in cents, or `null` for an unknown key. A premium loop file holds three copies of one steady cycle. `previews.ts` loops one cycle's span that starts at the cycle's quietest 10 ms, so the jump is not heard. While a loop runs, its card keeps the glow and pixel shimmer lit (`SoundGlow` `hold`).
6. `SoundProvider` stores the played sound in `now` (and `dockNow` for cards) and sets `playing` for 900 ms. The card's `SoundGlow`, the hero orb and the bottom `MiniPlayer` react to this.
7. In the mini player, free sounds show "Copy code"; premium sounds show a lock and "Premium" instead. "Copy code" opens a dialog with the usage snippet from `catalog.ts` (`usageCode`). `CopySnippet` writes it to the clipboard.
