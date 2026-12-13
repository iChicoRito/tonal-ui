# Implementation Plan: Sticky Bottom Footer, Tactile Sound Pads & Glowing Beat Loop

## 1. Stick Footer to the Bottom (`web/src/App.tsx`)
- Make the outer wrapper `flex min-h-dvh flex-col` and remove bottom padding below `<Footer />` on `/playground` (keeping `pb-28` only on pages with the floating `MiniPlayer`).
- Give `<main>` `className="flex-1"` so `<Footer />` always sits flush at the bottom of the viewport on shorter pages.

## 2. Engaging Sound Pads UI (`web/src/sections/playground/synth-pad.tsx`)
- **Tactile 6×2 Grid**: Switch from 3 stretched rows of 4 to **2 compact rows of 6 pads** on desktop (`grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5`, `h-24`) with a physical press feel.
- **Main-Page `SoundGlow` Bloom**: Wrap each pad in `<SoundGlow>` with semantic Glaze tones (`clay` woods, `ocean` chimes, `iris` strings/keys, `fern`/`sun` percussion & clicks).
- **Icons + Keyboard Play**: Top row shows a crisp icon + `<Kbd>` shortcut (`1`–`6`, `Q`–`Y`); bottom row shows the pad name and short feel. Pressing `1`–`6` or `Q`–`Y` plays the corresponding pad with sound + glow.
- **Cleaner Pitch Control**: Replace the 3 loose `Low / Mid / High` buttons with a Glaze `Tabs` segmented control.

## 3. Engaging Beat Loop UI with Orb Glow (`web/src/sections/playground/synth-pad.tsx`)
- **Live Reactive `VoiceOrb` + Clean Toolbar**:
  - Place a live `VoiceOrb` (`size={32}`, with a matching radial tone glow halo that pulses on every beat) beside **Play / Stop** and **Clear**.
  - Move **Presets** (`Minimal` · `Pulse` · `Chime`) neatly into the top bar alongside **Speed** (`w-24 shrink-0` slider + readout).
- **Tone-Coded Step Grid with Beat Glow**:
  - Subtle beat numbers (`1`–`8`) across the top.
  - Each lane has its own Glaze tone (`Chime` = `ocean`, `Marimba` = `clay`, `Click` = `sun`, `Bass` = `iris`), an icon, and a clickable lane label to preview that sound.
  - Active steps light up in their lane's Glaze tone (`--tone-solid`); when the playhead hits an active step, it flares with an orb-like outer bloom and inner highlight.

## Verification Plan
1. Run `npm run check:bundle` in `web/`.
2. Run Playwright smoke test against `vite preview` (`1280×800`) verifying footer bottom alignment, Sound Pads (`1` shortcut + click + Low/Mid/High), Beat Loop (`VoiceOrb` + Play/Stop + Speed slider), and `0` console/page errors.
