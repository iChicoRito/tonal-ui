import type { ColorTone } from "@/components/ui/tone-badge"
import premiumRows from "./premium.json"
import { library } from "./ui-sounds"

// Side panel groups, copied from the artifact. Each category: id, label, Glaze tone for its glow.
type Cat = [string, string, ColorTone]
const g = (tone: ColorTone, list: [string, string][]): Cat[] => list.map(([c, l]) => [c, l, tone])
export const GROUPS: [string, Cat[]][] = [
  ["Core UI", [["cta", "CTA", "clay"], ["notification", "Notification", "ocean"], ["feedback", "Feedback", "fern"], ["other", "Others", "sun"], ["transition", "Transition", "iris"], ["system", "System", "ocean"]]],
  ["Product", g("iris", [["ai", "AI"], ["collab", "Collaboration"], ["dev", "Developer"], ["media", "Media"], ["celebrate", "Celebration"], ["money", "Money"], ["a11y", "Accessibility"], ["wellness", "Wellness"], ["wear", "Wearables"]])],
  ["App types", g("ocean", [["shop", "Shopping"], ["social", "Social media"], ["msg", "Messaging"], ["email", "Email"], ["cal", "Calendar"], ["maps", "Maps"], ["travel", "Travel"], ["food", "Food"], ["learn", "Learning"], ["security", "Security"], ["files", "Files"], ["notes", "Notes"], ["photo", "Photo and video"], ["design", "Design tools"], ["sheets", "Spreadsheets"], ["analytics", "Analytics"], ["home", "Smart home"], ["car", "Car and EV"], ["support", "Support"], ["dating", "Dating"], ["crypto", "Crypto"], ["pm", "Projects"], ["musicapp", "Music making"], ["sports", "Sports"], ["pos", "Point of sale"]])],
  ["Styles", g("clay", [["retro", "8-bit"], ["scifi", "Sci-fi HUD"], ["glitch", "Glitch"], ["asmr", "Soft and ASMR"], ["nature", "Nature"], ["luxury", "Luxury"], ["kids", "Kids"], ["materials", "Materials"]])],
  ["Formats", g("sun", [["loop", "Loops"], ["logo", "Sonic logos"], ["ring", "Ringtones"], ["alarm2", "Alarms"], ["keyboard", "Linear switches"], ["switch2", "Tactile and clicky switches"], ["keys2", "More keyboards"], ["game", "Game UI"], ["onboard", "Onboarding"]])],
  ["Seasonal and fun", g("fern", [["holidays", "Holidays"], ["weather", "Weather"], ["pets", "Pets and mascots"]])],
]
export const CATS: Cat[] = GROUPS.flatMap(([, list]) => list)

// Free sounds: key is "category.id". Premium sounds: key is the opaque id of their preview file.
export type Sound = { key: string; cat: string; name: string; desc: string; use: string; loop: number; premium: boolean }

type PremiumRow = [id: string, cat: string, name: string, desc: string, use: string, loop: number]
const PREMIUM = premiumRows as PremiumRow[]

export const ALL: Sound[] = CATS.flatMap(([c]) => [
  ...(library[c] ?? []).map(([id, name, desc, use, , , loop]) => ({ key: `${c}.${id}`, cat: c, name, desc, use, loop: loop ?? 0, premium: false })),
  ...PREMIUM.filter((r) => r[1] === c).map(([key, cat, name, desc, use, loop]) => ({ key, cat, name, desc, use, loop, premium: true })),
])
export const BY_KEY = new Map(ALL.map((s) => [s.key, s]))
export const COUNT = new Map<string, number>()
for (const s of ALL) COUNT.set(s.cat, (COUNT.get(s.cat) ?? 0) + 1)
export const catLabel = (c: string) => CATS.find((x) => x[0] === c)?.[1] ?? c
export const catTone = (c: string): ColorTone => CATS.find((x) => x[0] === c)?.[2] ?? "iris"

export const usageCode = (key: string) => `"use client";
import { playSound } from "@/lib/ui-sounds";

export function Example() {
  return (
    <button onClick={() => playSound("${key}")}>
      Play
    </button>
  );
}`
