# Implementation Plan: Interactive Sound Playground & Mechanical Keyboard Simulator

## Goal

Add a **Playground** link (`/playground`) to the navigation bar with two clearly separated Glaze UI `Tabs`:

1. **Sound Playground**: Experiment with all 2,900 catalog sounds, view a live Web Audio room spectrum & waveform visualizer with an interactive 2D spatial sound stage, tune simulation settings live, inspect the active signal chain, and play/sculpt sounds via a 3-mode interactive synthesis Control Pad.
2. **Mechanical Keyboard Simulator**: A realistic, interactive ANSI virtual mechanical keyboard supporting all 20 built-in switch profiles, accurate visual per-key press highlighting (both physical keyboard and pointer clicks), stereo per-key panning, and an integrated typing-speed test (WPM, accuracy, timed/word/free-type modes).

All UI uses existing Glaze UI components (`web/src/components/ui/`) and Tailwind + Glaze CSS variables — no new dependencies, no custom CSS files, and no decorative bloat.

---

## Key Design Decisions

- **Routing (ADR 0003):** `web/src/App.tsx` currently checks `location.pathname` directly for `/docs` vs `/`. Extend this to 3 paths (`/`, `/playground`, `/docs`) with zero new dependencies and update `docs/architecture/decisions/0003-path-check-instead-of-router.md` and `docs/guides/deploy.md`.
- **Real Audio Analysis & Bundle Safety (ADR 0004):** All audio (free synthesized sounds, keyboard switches, control pad voices, and pre-rendered premium MP3 previews) passes through `master.vol` exposed by `output()` in `web/src/lib/engine-core.js`. Tapping `output().node` with an `AnalyserNode` + `ChannelSplitterNode` gives real waveform, FFT spectrum, and stereo L/R metering without touching or bundling any premium recipes.

---

## Proposed Changes

### 0. Plan Persistence (`.claude/rules/plan-before-bigger-tasks.md`)
- Save this approved plan verbatim to `.agents/plan/2026-12-11-sound-playground-keyboard-sim.md` before the first code edit.

### 1. Audio Engine & Real-Time Analyser
- **Modify `web/src/lib/engine-core.js`**
  - Add optional `pan = null` parameter to `playSound(key, pan = null)` and pass it to `voice(key, { pitch: j, pan })` so the 2D Room Stage can audition free sounds from a pinned spatial origin.
  - Add a compact `playSynth(spec)` helper that routes existing public primitives (`mar`, `wood`, `glass`, `bell`, `kal`, `pluck`, `steel`, `drum`, `ep`, `bowl`, `tick`, `thump`, `tone`, `nz`, `orb`, `vox`, `sparkle`, `riser`) through `begin()` and `setForce(pan)` into the spatializer and mastering chain.
- **Modify `web/src/lib/ui-sounds.js` & `web/src/lib/ui-sounds.d.ts`**
  - Re-export `playSynth` and update TypeScript definitions for `playSound` and `SynthSpec`.
- **New `web/src/lib/audio-analyser.ts`**
  - Lazily attaches a mono `AnalyserNode` (`fftSize = 1024`) and stereo L/R `ChannelSplitterNode` + analysers to `output().node` after the first audio gesture.
  - Exposes `readAudioFrame()` returning reusable typed arrays (`timeData`, `freqData`, `leftRms`, `rightRms`, `peakHz`).

### 2. Navigation & Page Routing
- **Modify `web/src/sections/header.tsx`**
  - Add a **Playground** link (`/playground`) between **Sounds** and **Docs**, with active styling when `page === "playground"`.
- **Modify `web/src/App.tsx`**
  - Detect `/playground`, set `document.title = "Playground · Tonal UI sounds"`, and render `<Playground />` with shared `prefs`, `update`, `play`, `now`, and `setMuted`.

### 3. Playground Shell & Sound Playground Tab
- **New `web/src/sections/playground.tsx`**
  - Page header + Glaze `Tabs` switching cleanly between **Sound Playground** (`playground`) and **Mechanical Keyboard** (`keyboard`), supporting `?tab=keyboard` / `#keyboard` deep links.
  - Subscribes to `settings.onVoice` while mounted to feed real voice-origin events into the Room Spectrum visualizer.
- **New `web/src/sections/playground/room-spectrum.tsx`**
  - **Waveform & Spectrum Canvas**: High-DPI `<canvas>` running on `requestAnimationFrame` with `Combined` / `Waveform` / `Spectrum` views, live Peak Frequency (Hz) readout, and L/R stereo meters.
  - **Interactive 2D Room Stage**: Top-down acoustic field reflecting `prefs.spatial`, `prefs.width`, and `prefs.space`. Plots fading ripple markers at each voice's real `(pan, elevation/low)` position from `settings.onVoice`. Click or drag anywhere in the room to pin a custom sound origin (`pan` from `-1` to `+1`), with a reset-to-auto control.
  - **Simulation Controls & Signal Chain**: Inline controls for Spatial Mode (`Mono` / `Stereo` / `3D`), Width, Room, Base Pitch, Random Pitch + Variation, Humanize, Volume, and `Test L/R` (`testSpatial()`), plus a compact live signal-chain readout (`Source → Spatial → EQ/Sat → Room Reverb → Limiter`).
- **New `web/src/sections/playground/synth-pad.tsx`**
  - Interactive Control Pad with a Glaze `Tabs` switcher across **3 sound-design interfaces**:
    1. **XY Morph Pad**: Interactive 2D pointer canvas (X = pitch/frequency, Y = timbre/decay/filter) with selectable synthesis engine (`Marimba`, `Glass`, `Bell`, `Kalimba`, `Analog Tone`, `Filtered Noise`) and live Hz/timbre readouts.
    2. **Material Matrix (4×4)**: 16 tactile trigger pads across the engine's synthesis materials with Root Note and Decay controls, playable by click or keyboard (`1-4 / Q-R / A-F / Z-V`).
    3. **Step Sequencer**: 4-lane × 8-step interactive rhythm grid (`Thump`, `Tick`, `Marimba`, `Glass`) with Play/Stop, BPM slider (`70–160`), Clear, and 3 preset patterns.
- **New `web/src/sections/playground/sound-browser.tsx`**
  - Searchable, category-filterable sound palette covering all 2,900 sounds (`ALL` from `catalog.ts`), supporting free sounds (honoring pinned room `pan`), premium previews, and loop toggle, synced with the bottom `MiniPlayer`.

### 4. Mechanical Keyboard Simulator Tab
- **New `web/src/sections/playground/keyboard-sim.tsx`**
  - **Switch Profile Selector**: All 20 profiles from `switches` grouped into **Mechanical (10)** and **Classic & Other (10)** with descriptions, synced to `prefs.kbSw`, and instant preview on selection.
  - **Typing Speed Test**: Modes for `15s`, `30s`, `60s`, `25 words`, and `Free Type`. Shows live **WPM**, **Accuracy %**, **Timer/Progress**, **Keystrokes**, per-character correctness highlighting, quick restart (`Tab`), a compact live `AudioWaveform` strip, and an end-of-test summary card.
  - **Interactive Virtual ANSI Mechanical Keyboard**: Realistic 5-row proportional layout (with F/J homing bars) supporting both physical keyboard (`KeyboardEvent.code`) and pointer clicks, stereo per-column panning via `playKey(sw, kind, pan)`, and accurate per-key visual depression + highlight state (with `blur` cleanup so keys never stick).

### 5. Documentation
- Update `docs/architecture/overview.md`, `docs/architecture/decisions/0003-path-check-instead-of-router.md`, `docs/guides/deploy.md`, and `CLAUDE.md`.

---

## Verification Plan

1. **Build & Bundle Leak Check** (in `web/`):
   - `npm run build` (`tsc -b && vite build`) — zero TypeScript or bundler errors.
   - `npm run check:bundle` — confirms zero source maps, premium keys, recipes, or composer code in `web/dist/`.
2. **Interactive Verification** (`npm run dev` on `http://localhost:5192`):
   - Verify `/playground` navigation link, tab switching, and all 4 Glaze finishes (`Normal`, `Glass`, `Frost`, `Aurora`).
   - Verify live waveform/spectrum animation, 2D room origin pinning & ripples, simulation sliders, sound browser (free/premium/loops), and all 3 Control Pad modes.
   - Verify virtual keyboard key-press highlighting (physical + click), switch profile switching, stereo panning, and typing test WPM/accuracy/completion flow.
