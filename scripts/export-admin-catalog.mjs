import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { writeFile } from "node:fs/promises"
import { library } from "../web/src/lib/ui-sounds.js"
import tier from "../web/src/lib/tier.json" with { type: "json" }
import previews from "../web/src/lib/premium.json" with { type: "json" }

// Keep the public sidebar order from web/src/lib/catalog.ts.
const groups = {
  "Core UI": "cta notification feedback other transition system",
  Product: "ai collab dev media celebrate money a11y wellness wear",
  "App types":
    "shop social msg email cal maps travel food learn security files notes photo design sheets analytics home car support dating crypto pm musicapp sports pos vcall browser health",
  Styles: "retro scifi glitch asmr nature luxury kids materials",
  Formats: "loop logo ring alarm2 game onboard",
  "Seasonal and fun": "holidays weather pets",
  Keyboards: "keyboard switch2 keys2",
}
const labels = {
  cta: "CTA",
  other: "Others",
  ai: "AI",
  collab: "Collaboration",
  dev: "Developer",
  celebrate: "Celebration",
  a11y: "Accessibility",
  wear: "Wearables",
  shop: "Shopping",
  social: "Social media",
  msg: "Messaging",
  cal: "Calendar",
  learn: "Learning",
  photo: "Photo and video",
  design: "Design tools",
  sheets: "Spreadsheets",
  home: "Smart home",
  car: "Car and EV",
  pm: "Projects",
  musicapp: "Music making",
  pos: "Point of sale",
  vcall: "Video calls",
  health: "Health and medical",
  retro: "8-bit",
  scifi: "Sci-fi HUD",
  asmr: "Soft and ASMR",
  loop: "Loops",
  logo: "Sonic logos",
  ring: "Ringtones",
  alarm2: "Alarms",
  game: "Game UI",
  pets: "Pets and mascots",
  keyboard: "Linear switches",
  switch2: "Tactile and clicky switches",
  keys2: "More keyboards",
}
const categories = Object.entries(groups).flatMap(([group, list]) =>
  list.split(" ").map((code) => ({
    group,
    code,
    label: labels[code] ?? code[0].toUpperCase() + code.slice(1),
  })),
)
const premium = (groups["Core UI"] + " " + groups.Product + " " + groups["App types"])
  .split(" ")
  .filter((code) => !["car", "dating", "crypto", "musicapp", "sports", "pos"].includes(code))

const local = new Set(Object.keys(library))
await import("../sounds-premium/index.js")
const ids = new Set(previews.map((row) => row[0]))
const sounds = categories.flatMap(({ code }) => {
  assert.equal(library[code].length, 50, code)
  return library[code].map(([key, name, description, useCase, , , loopLength = 0]) => {
    const id = code + "." + key
    const preview = local.has(code) ? "" : createHash("sha256").update(id).digest("hex").slice(0, 16)
    if (preview) assert(ids.delete(preview), id)
    for (const text of [id, name, description, useCase]) assert.equal(typeof text, "string")
    assert(Number.isFinite(loopLength))
    return { id, code, name, description, useCase, loopLength, preview }
  })
})
assert.equal(ids.size, 0)
assert.equal(new Set(sounds.map((s) => s.id)).size, 3150)
assert.equal(new Set(tier.free).size, 150)
assert.equal(sounds.filter((s) => tier.free.includes(s.id)).length, 150)
assert.equal(premium.length, 37)
await writeFile(
  new URL("../admin/src/catalog.json", import.meta.url),
  JSON.stringify({ categories, premium, free: tier.free, sounds }, null, 2) + "\n",
)
