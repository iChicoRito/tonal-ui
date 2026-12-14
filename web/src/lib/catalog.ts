import type { ColorTone } from "@/components/ui/tone-badge"
import premiumRows from "./premium.json"
import tier from "./tier.json"
import { library } from "./ui-sounds"

// Side panel groups, copied from the artifact. Each category: id, label, Glaze tone for its glow.
type Cat = [string, string, ColorTone]
const g = (tone: ColorTone, list: [string, string][]): Cat[] => list.map(([c, l]) => [c, l, tone])
export const GROUPS: [string, Cat[]][] = [
  ["Core UI", [["cta", "CTA", "clay"], ["notification", "Notification", "ocean"], ["feedback", "Feedback", "fern"], ["other", "Others", "sun"], ["transition", "Transition", "iris"], ["system", "System", "ocean"]]],
  ["Product", g("iris", [["ai", "AI"], ["collab", "Collaboration"], ["dev", "Developer"], ["media", "Media"], ["celebrate", "Celebration"], ["money", "Money"], ["a11y", "Accessibility"], ["wellness", "Wellness"], ["wear", "Wearables"]])],
  ["App types", g("ocean", [["shop", "Shopping"], ["social", "Social media"], ["msg", "Messaging"], ["email", "Email"], ["cal", "Calendar"], ["maps", "Maps"], ["travel", "Travel"], ["food", "Food"], ["learn", "Learning"], ["security", "Security"], ["files", "Files"], ["notes", "Notes"], ["photo", "Photo and video"], ["design", "Design tools"], ["sheets", "Spreadsheets"], ["analytics", "Analytics"], ["home", "Smart home"], ["car", "Car and EV"], ["support", "Support"], ["dating", "Dating"], ["crypto", "Crypto"], ["pm", "Projects"], ["musicapp", "Music making"], ["sports", "Sports"], ["pos", "Point of sale"], ["vcall", "Video calls"], ["browser", "Browser"], ["health", "Health and medical"]])],
  ["Styles", g("clay", [["retro", "8-bit"], ["scifi", "Sci-fi HUD"], ["glitch", "Glitch"], ["asmr", "Soft and ASMR"], ["nature", "Nature"], ["luxury", "Luxury"], ["kids", "Kids"], ["materials", "Materials"]])],
  ["Formats", g("sun", [["loop", "Loops"], ["logo", "Sonic logos"], ["ring", "Ringtones"], ["alarm2", "Alarms"], ["game", "Game UI"], ["onboard", "Onboarding"]])],
  ["Seasonal and fun", g("fern", [["holidays", "Holidays"], ["weather", "Weather"], ["pets", "Pets and mascots"]])],
  // Keyboard sounds (150) are separate from the 3,000-sound main library.
  ["Keyboards", g("sun", [["keyboard", "Linear switches"], ["switch2", "Tactile and clicky switches"], ["keys2", "More keyboards"]])],
]
export const CATS: Cat[] = GROUPS.flatMap(([, list]) => list)

// Free sounds: key is "category.id". Premium sounds: key is the opaque id of their preview file.
export type Sound = { key: string; cat: string; name: string; desc: string; use: string; loop: number; premium: boolean; code: boolean; snippet?: string }
// snippet: the playSound key shown for a free sound whose key is a preview id

type PremiumRow = [id: string, cat: string, name: string, desc: string, use: string, loop: number]
const PREMIUM = premiumRows as PremiumRow[]
// tier.json is a label (ADR 0005): the free keys, and the preview id of each free sound that ships as MP3.
const FREE = new Set(tier.free)
const FREE_PREVIEWS = tier.previews as Record<string, string>

export const ALL: Sound[] = CATS.flatMap(([c]) => [
  ...(library[c] ?? []).map(([id, name, desc, use, , , loop]) => ({ key: `${c}.${id}`, cat: c, name, desc, use, loop: loop ?? 0, premium: !FREE.has(`${c}.${id}`), code: true })),
  ...PREMIUM.filter((r) => r[1] === c).map(([key, cat, name, desc, use, loop]) => ({ key, cat, name, desc, use, loop, premium: !FREE_PREVIEWS[key], code: false, snippet: FREE_PREVIEWS[key] })),
])
export const BY_KEY = new Map(ALL.map((s) => [s.key, s]))
export const COUNT = new Map<string, number>()
for (const s of ALL) COUNT.set(s.cat, (COUNT.get(s.cat) ?? 0) + 1)
export const catLabel = (c: string) => CATS.find((x) => x[0] === c)?.[1] ?? c
export const catTone = (c: string): ColorTone => (CATS.some((x) => x[0] === c) ? `cat-${c}` : "iris")

// One colour per category, [lightness, chroma, hue] in OKLCH. Picked farthest-first in OKLab so no two
// categories look alike (closest pair is 0.0623 apart; same-looking colours are under ~0.02). Order follows CATS.
// The rules set the same vars as Glaze's five tones (glaze.css), so data-tone="cat-<id>" just works.
const CAT_COLORS: readonly (readonly [number, number, number])[] = [
  [0.78, 0.12, 291],
  [0.9, 0.2, 114],
  [0.66, 0.2, 39],
  [0.66, 0.16, 156],
  [0.9, 0.12, 195],
  [0.66, 0.2, 339],
  [0.78, 0.08, 78],
  [0.66, 0.12, 231],
  [0.84, 0.2, 153],
  [0.66, 0.2, 294],
  [0.9, 0.08, 330],
  [0.66, 0.08, 9],
  [0.66, 0.12, 102],
  [0.78, 0.08, 213],
  [0.78, 0.12, 357],
  [0.9, 0.08, 99],
  [0.78, 0.2, 324],
  [0.78, 0.16, 123],
  [0.72, 0.16, 63],
  [0.66, 0.2, 9],
  [0.66, 0.08, 288],
  [0.84, 0.16, 90],
  [0.72, 0.08, 147],
  [0.84, 0.08, 156],
  [0.72, 0.12, 324],
  [0.66, 0.16, 267],
  [0.84, 0.08, 30],
  [0.72, 0.2, 138],
  [0.72, 0.16, 24],
  [0.9, 0.16, 138],
  [0.84, 0.08, 255],
  [0.78, 0.16, 165],
  [0.72, 0.12, 189],
  [0.72, 0.2, 354],
  [0.72, 0.08, 249],
  [0.66, 0.12, 51],
  [0.66, 0.16, 315],
  [0.72, 0.16, 240],
  [0.84, 0.12, 318],
  [0.66, 0.16, 129],
  [0.84, 0.2, 129],
  [0.66, 0.08, 180],
  [0.72, 0.08, 42],
  [0.84, 0.12, 117],
  [0.78, 0.12, 36],
  [0.72, 0.2, 312],
  [0.84, 0.12, 216],
  [0.72, 0.16, 294],
  [0.78, 0.16, 75],
  [0.78, 0.08, 324],
  [0.9, 0.12, 162],
  [0.72, 0.12, 87],
  [0.78, 0.08, 126],
  [0.72, 0.16, 114],
  [0.78, 0.16, 99],
  [0.66, 0.12, 339],
  [0.78, 0.12, 243],
  [0.84, 0.12, 69],
  [0.78, 0.2, 144],
  [0.72, 0.2, 333],
  [0.66, 0.08, 132],
  [0.72, 0.08, 354],
  [0.9, 0.16, 96],
]
if (typeof document !== "undefined") {
  const css = CATS.map(([c], i) => {
    const [L, C, h] = CAT_COLORS[i % CAT_COLORS.length]
    return `[data-tone="cat-${c}"]{--tone-solid:oklch(${L - 0.25} ${C} ${h});--tone-soft:oklch(0.97 0.02 ${h});--tone-ink:oklch(${L - 0.32} ${C} ${h});--tone-edge:oklch(0.85 0.09 ${h});--tone-on:#fff}` +
      `.dark [data-tone="cat-${c}"]{--tone-solid:oklch(${L} ${C} ${h});--tone-soft:oklch(${L} ${C} ${h} / 13%);--tone-ink:oklch(0.92 0.06 ${h});--tone-edge:oklch(${L} ${C} ${h} / 32%);--tone-on:oklch(0.25 0.08 ${h})}`
  }).join("")
  document.head.appendChild(Object.assign(document.createElement("style"), { textContent: css }))
}

export const usageCode = (key: string) => `"use client";
import { playSound } from "@/lib/ui-sounds";

export function Example() {
  return (
    <button onClick={() => playSound("${key}")}>
      Play
    </button>
  );
}`
