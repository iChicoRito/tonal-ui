export type SoundRow = [id: string, name: string, desc: string, use: string, icon: string, play: () => void, loop?: number]
export type Spatial = "off" | "stereo" | "3d"
export type KeyKind = "key" | "space" | "enter" | "back" | "shift"
export type Settings = {
  volume: number; pitch: number; randomPitch: boolean; variation: number; humanize: boolean
  spatial: Spatial; width: number; space: number; muted: boolean
  onVoice: null | ((pan: number, low: boolean, up: boolean) => void)
}
export const settings: Settings
export const library: Record<string, SoundRow[]>
export const switches: { id: string; brand: string; name: string; desc: string }[]
export const SOUNDS: Record<string, { gain: number; loop: number }>
/** Plays a sound; returns the random pitch shift in cents, or null for an unknown key. */
/** Plays a sound; returns the random pitch shift in cents, or null for an unknown key. */
export function playSound(key: string, pan?: number | null): number | null
export type SynthKind = "mar" | "wood" | "glass" | "bell" | "kal" | "pluck" | "steel" | "drum" | "ep" | "bowl" | "tick" | "thump" | "tone" | "nz" | "orb" | "vox" | "sparkle" | "riser"
export type SynthSpec = {
  kind: SynthKind
  freq?: number
  dur?: number
  level?: number
  bright?: number
  to?: number
  type?: OscillatorType | BiquadFilterType
  q?: number
  pan?: number | null
  gain?: number
}
/** Triggers a synthesis primitive through the spatializer and mastering chain. */
export function playSynth(spec: SynthSpec): void
/** mode "auto" plays press and release, "down" only the press, "up" only the release. */
export function playKey(sw: string, kind: KeyKind, pan?: number, mode?: "auto" | "down" | "up"): void
export function playKeyUp(sw: string, kind: KeyKind, pan?: number): void
export function testSpatial(): void
/** Starts a loop sound; returns its id, or null if the key is not a loop. */
export function playLoop(key: string): number | null
export function stopLoop(id: number): void
export function stopAllLoops(): void
/** The audio context and the post-limiter volume node (for already-mastered previews). */
export function output(): { ctx: AudioContext; node: AudioNode }
/** Registers a running loop by its stop function; returns an id for stopLoop. */
export function addLoop(stop: () => void): number
