# Implementation Plan: Fix Playground UI Bugs, Remove Tech Jargon & Hide MiniPlayer

## Bugs & Inconsistencies Identified

1. **Bottom MiniPlayer pops up over the Playground** — `web/src/App.tsx` renders `<MiniPlayer />` on every page.
2. **`Auto` button overlaps `Right` in the Room Position canvas** — Both sit in the top-right corner of the room canvas.
3. **Echo slider track collapses to a single dot** — Glaze's `Slider` applies `data-horizontal:w-full`, which overrides `className="w-24"` in a flex row unless wrapped in a fixed-width container (`<div className="w-24 shrink-0">`).
4. **Pitch label wraps onto two lines** — `Normal (1.0x)` breaks across lines and exposes a multiplier (`1.0x`).
5. **Waveform bars overflow into the Keyboard tabs and outside the card** — `AudioWaveform` renders 24 bars (`~141px`) inside an unclipped `w-24` (`96px`) box.
6. **Raw browser `<select>` in Sound Explorer** — Doesn't match Glaze UI's `DropdownMenu`, and shows `"CTA"` jargon by default.
7. **Remaining technical terms** — `Mono`, `Stereo`, `Soft Synth`, `Made live in browser`, `MP3 preview`, `1.0x`, `CTA`, `WPM`, `Acc`.

---

## Proposed Changes

### 0. Plan Persistence
- Save this approved plan to `.agents/plan/2026-12-11-playground-ui-fixes.md` before editing code.

### 1. Hide MiniPlayer on `/playground` (`web/src/App.tsx`)
- Render `<MiniPlayer />` only when `page !== "playground"`.
- Use `pb-10` instead of `pb-32` when `page === "playground"` so there's no empty gap at the bottom.

### 2. Fix Room & Sound Layout, Sliders & Plain Language (`web/src/sections/playground/room-spectrum.tsx`)
- **No overlap in Room Position**: Keep `Left` and `Right` labels at top-left / top-right, and move the `Center` position button to `bottom-1 right-1.5` (away from `Right`).
- **Fix collapsed sliders**: Wrap both `Echo` and `Pitch` `<Slider />` components in `<div className="w-24 shrink-0">` so tracks always render at full width.
- **Plain, non-tech labels & no line wrap**:
  - `Space: Mono / Stereo / 3D` → `Sound: Flat / Wide / 3D`
  - `Test L/R` → `Left & Right`
  - `Pitch` readout → `Low` / `Normal` / `High` with `whitespace-nowrap` (no `(1.0x)`).
  - Status line → `Kalimba · 3D · 85% echo` (no `"Made live in browser"` or `"MP3 preview"`).

### 3. Fix Control Pad Slider & Naming (`web/src/sections/playground/synth-pad.tsx`)
- Rename `Soft Synth` → `Warm Tone`.
- Wrap Beat Loop's `Speed` `<Slider />` in `<div className="w-24 shrink-0">` so its track never collapses either.

### 4. Replace Native `<select>` with Glaze `DropdownMenu` (`web/src/sections/playground/sound-browser.tsx`)
- Replace the native `<select>` with Glaze's `DropdownMenu` (`DropdownMenuTrigger` with `Button variant="outline" size="sm"` + `ChevronDown`, scrollable `DropdownMenuContent` with `DropdownMenuRadioGroup` / `DropdownMenuRadioItem`).
- Default to `"all"` (`All categories`) instead of `"cta"` (`CTA`), and display `"Buttons"` for `"cta"` inside Sound Explorer.

### 5. Fix Keyboard Waveform Overflow & Friendly Labels (`web/src/sections/playground/keyboard-sim.tsx`)
- Reduce `AudioWaveform` to `14` bars inside an `overflow-hidden w-24 shrink-0` container with clean spacing from the `TabsList`.
- Use `Words/min` and `Accuracy` instead of `WPM` and `Acc`.

---

## Verification Plan

1. Run `npm run check:bundle` in `web/`.
2. Run the Playwright smoke test against `vite preview` verifying MiniPlayer is hidden, slider tracks are full-width, Room `Center` button does not overlap `Right`, Keyboard waveform does not overlap `TabsList`, and 0 console/page errors.
