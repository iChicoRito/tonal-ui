# Plan: Navbar Light/Dark Theme Toggle with Animation

## Goal
Add a light/dark mode toggle to the navbar, remove the settings and mute buttons from the navbar, and animate theme transitions smoothly.

## Changes
1. **`web/index.html`**
   - Add a tiny inline `<script>` in `<head>` to read `tonal-ui-settings` from `localStorage` and remove the `dark` class from `<html>` before first paint when `theme === "light"`.

2. **`web/src/index.css`**
   - Add `::view-transition-old(root)` and `::view-transition-new(root)` rules (`animation: none; mix-blend-mode: normal;`) so the circular clip-path reveal runs cleanly.
   - Add a `.theme-transition` fallback class (respecting `prefers-reduced-motion: reduce`) for browsers without `document.startViewTransition`.

3. **`web/src/App.tsx`**
   - Add `Theme = "dark" | "light"` and `theme: Theme` to `Prefs` (default `"dark"`), validate it in `load()`, and exclude `theme` when copying audio fields to `settings`.
   - Sync `document.documentElement.classList.toggle("dark", prefs.theme === "dark")` in an effect.
   - Implement `toggleTheme(origin?: { x: number; y: number })` using `document.startViewTransition` + `flushSync` to animate a circular reveal expanding from the toggle button's center (falling back to `.theme-transition` when View Transitions are unavailable, and switching immediately under `prefers-reduced-motion: reduce`). Play a subtle toggle sound if not muted.
   - Pass `theme` and `onToggleTheme` to `<Header />` instead of `muted`, `onMute`, and `onSettings`.
   - Update the muted toast description so it no longer references the removed navbar speaker button.

4. **`web/src/sections/header.tsx`**
   - Remove the Settings (`SlidersHorizontal`) and Mute (`Volume2`/`VolumeX`) buttons and props.
   - Add a single theme toggle `<Button>` with `Sun` and `Moon` icons from `lucide-react` that rotate/scale smoothly when toggling, and pass the button's bounding-box center to `onToggleTheme`.

5. **`web/src/sections/settings-sheet.tsx`**
   - Keep `theme` unchanged when clicking "Reset settings" (alongside `cur`, `favs`, `kbSw`).

## Verification
- Run `npm run check:bundle` in `web/` (runs `tsc -b`, `vite build`, and bundle guard).
- Verify light/dark switching, icon animation, and circular reveal in the built app.
- Run `graphify update .` to refresh the codebase graph.
