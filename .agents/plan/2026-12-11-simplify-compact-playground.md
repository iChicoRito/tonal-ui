# Implementation Plan: Compact & User-Friendly Playground

## Goal

Streamline `/playground` so the entire **Sound Playground** and **Mechanical Keyboard** tabs feel approachable, fit cleanly on a single screen with minimal scrolling, and replace audio-engineering jargon with plain, everyday controls.

---

## Proposed Changes

### 0. Plan Persistence
- Save this approved plan to `.agents/plan/2026-12-11-simplify-compact-playground.md` before making edits.

### 1. Simplify & Tighten the Playground Shell (`web/src/sections/playground.tsx`)
- Tighten layout width (`max-w-6xl`) and vertical spacing (`py-6`, `gap-4`).
- Remove the heavy 9-control **Simulation Settings** card (all advanced knobs like `Humanize`, `Pitch Variation`, and `Master Volume` already live in the global Settings sheet).
- Replace it with a compact **Room & Tone** bar integrated into the top workspace with just the essentials:
  - **Quick Room Presets**: `Dry` · `Cozy Room` · `Wide Hall` (one-click room/width presets).
  - **3 simple controls**: `Sound Space` (`Mono` / `Stereo` / `3D`), `Echo` slider (`0–100%`), and `Pitch` slider (`Low` – `Normal` – `High`), plus a `Test L/R` button and `Reset`.

### 2. Compact Side-by-Side Room & Wave Visualizer (`web/src/sections/playground/room-spectrum.tsx`)
- Place the **Live Sound Wave** (`h-28`) and **2D Room Position** (`h-28`) **side-by-side** in a single compact row instead of stacking two tall canvases.
- Remove technical telemetry (`Peak: 523 Hz`, L/R RMS bars, `3D HRTF`, `Warmth EQ + Sat`, `Limiter` badges).
- Keep a clean `Wave` / `Bars` toggle on the waveform and a simple `Click or drag to move sound` + `Reset` on the room canvas.
- Replace the technical signal chain with a one-line plain-English **"How it's made"** note (e.g., `Marimba · Made live in browser · 3D room, 50% echo` or `MP3 preview · 50% echo`).

### 3. Friendlier Interactive Control Pad (`web/src/sections/playground/synth-pad.tsx`)
- Rename tabs and simplify controls across all 3 interfaces:
  1. **Touch Pad** *(was XY Morph)*: Compact `h-40` pad with 5 intuitive voices (`Marimba`, `Glass`, `Bell`, `Kalimba`, `Soft Synth`). Musical pentatonic snap is always on (no toggle needed) so every drag sounds pleasant, with a plain caption (`Drag to play · Left–right: pitch · Up–down: tone`).
  2. **Sound Pads** *(was Material Grid)*: Compact 4×3 grid of 12 distinct, everyday sounds (`Marimba`, `Wood`, `Glass`, `Bell`, `Kalimba`, `Pluck`, `Steel`, `Drum`, `Piano`, `Bowl`, `Click`, `Thump`) with a simple `Low` / `Mid` / `High` pitch toggle instead of 7 note buttons + decay slider.
  3. **Beat Loop** *(was Sequencer)*: Compact 4-row × 8-step grid (`Bass`, `Click`, `Marimba`, `Chime`) with `Play / Stop`, `Speed` slider, `Clear`, and 3 presets (`Minimal`, `Pulse`, `Chime`).

### 4. Compact Sound Explorer (`web/src/sections/playground/sound-browser.tsx`)
- Tighten card padding and scroll height (`h-56`) so Sound Explorer sits neatly alongside the Control Pad without pushing content below the fold.

### 5. Compact Mechanical Keyboard Tab (`web/src/sections/playground/keyboard-sim.tsx`)
- Switch between `Mechanical (10)` and `Classic & Fun (10)` with a compact tab toggle instead of stacking both 10-button groups vertically.
- Tighten typing test box height (`min-h-16`) and virtual keycap height (`h-10`) so Switch Selector, Typing Test, and the full 5-row ANSI keyboard all fit comfortably on screen at once.

---

## Verification Plan

1. Run `npm run check:bundle` in `web/` (`tsc -b`, `vite build`, and bundle leak check).
2. Run the Playwright smoke test against `vite preview` verifying both tabs, the simplified controls (`Touch Pad`, `Sound Pads`, `Beat Loop`, `Sound Explorer`, `Mechanical Keyboard`), key highlighting, and `0` console/page errors.
