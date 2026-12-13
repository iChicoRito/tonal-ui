# Implementation Plan: Cleaner, Organized Mechanical Keyboard Layout

## What Changes

Organize the Mechanical Keyboard Simulator into **one cohesive Keyboard Studio card** with three clear horizontal zones:

### 1. Single Organized Top Toolbar
- **Switch Picker (Glaze `DropdownMenu`)**: Replaces the 10-button wall and `Mechanical / Classic & Fun` sub-tabs with one clean dropdown button showing the active switch. Opening it shows all 20 profiles cleanly grouped under **Mechanical** and **Classic & Fun** with their short feel description, and plays an instant preview on selection.
- **Test Mode (`Tabs`)**: Compact 4-option toggle: `15s` · `30s` · `60s` · `Free`.
- **Live Stats + Restart**: Minimal inline readout (`0 words/min · 100% · 30s`) and a compact `Restart` button.

### 2. Distraction-Free Typing Area
- Clean, open typing canvas directly below the toolbar (no nested card-inside-card border clutter), with comfortable `text-base` monospace typography, clear typed/error/current-letter states, and a calm inline summary strip (**Words/min**, **Accuracy**, **Switch**, **Try again**) when a timed test finishes.

### 3. Recessed Mechanical Keyboard Deck + Quiet Footer
- The 5-row proportional ANSI virtual keyboard sits inside a subtle recessed keyboard frame (`rounded-xl border bg-background/50 p-2.5`), keeping accurate per-key depression, primary highlight, stereo panning, and F/J homing bars.
- Quiet single-line footer: `Just start typing · Tab to restart` on the left, and the compact live `AudioWaveform` (14 bars) cleanly isolated on the right.

## Verification Plan
1. Run `npm run check:bundle` in `web/`.
2. Run Playwright smoke test against `vite preview` verifying the Switch Picker dropdown, mode switching, physical typing, virtual key `F` `aria-pressed` (`true -> false`), and `0` console/page errors.
