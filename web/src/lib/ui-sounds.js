// ui-sounds.js — public entry: the engine core plus the free sounds (tier.json).
// Premium recipes are not in this bundle; the site plays them from pre-rendered previews (previews.ts).
export { settings, library, SOUNDS, playSound, playSynth, playLoop, stopLoop, stopAllLoops, testSpatial, output, addLoop } from "./engine-core.js";
export { playKey, playKeyUp, switches } from "./sounds-free.js";
