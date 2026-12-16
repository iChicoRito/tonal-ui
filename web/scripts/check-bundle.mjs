// Fails if premium sound code reaches the public build. Run after `next build` (npm run check:bundle does both).
// Checks web/.next/static, prerendered web/.next/server/app (.html/.rsc), and web/public for: source maps,
// premium sound keys, composer data, and (when the private ../sounds-premium folder is present) every premium key and recipe body.
import fs from "node:fs"
import path from "node:path"

const WEB = path.resolve(import.meta.dirname, "..")
const NEXT_STATIC = path.join(WEB, ".next/static")
const NEXT_SERVER_APP = path.join(WEB, ".next/server/app")
const PUBLIC_DIR = path.join(WEB, "public")
const PREMIUM = path.resolve(WEB, "../sounds-premium/index.js")
const fail = []

const files = []
const walk = (d, filter) => {
  if (!fs.existsSync(d)) return
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name)
    if (e.isDirectory()) walk(p, filter)
    else if (!filter || filter(p)) files.push(p)
  }
}

if (!fs.existsSync(NEXT_STATIC)) {
  console.error("web/.next/static not found. Run npm run build first.")
  process.exit(1)
}

walk(NEXT_STATIC)
walk(NEXT_SERVER_APP, (p) => /\.(html|rsc)$/.test(p))
walk(PUBLIC_DIR, (p) => !p.endsWith(".mp3"))

const rel = (f) => path.relative(WEB, f).replaceAll("\\", "/")
// Text that ships as code or markup. Preview MP3s are audio and are allowed.
const text = files.filter((f) => /\.(js|mjs|cjs|css|html|rsc|json|txt|svg|webmanifest)$/.test(f)).map((f) => [rel(f), fs.readFileSync(f, "utf8")])

// 1. No source maps.
for (const f of files) if (f.endsWith(".map")) fail.push(`source map shipped: ${rel(f)}`)
for (const [f, s] of text) if (s.includes("sourceMappingURL")) fail.push(`sourceMappingURL in ${f}`)

// 2. Every "category.id" string must be a key that ships as code (sounds-free.js).
// shortcut: pre-production (ADR 0005), tier.json is only a label and premium-labelled code still ships; check against tier.json again before production.
const pubLib = (await import("../src/lib/ui-sounds.js")).library
const free = new Set([...Object.keys(pubLib).flatMap((c) => pubLib[c].map((r) => `${c}.${r[0]}`)), ...JSON.parse(fs.readFileSync(path.join(WEB, "src/lib/tier.json"), "utf8")).free])
const catalog = fs.readFileSync(path.join(WEB, "src/lib/catalog.ts"), "utf8")
const cats = [...catalog.matchAll(/\["([a-z0-9]+)", "[^"]+"(?:, "[a-z]+")?\]/g)].map((m) => m[1])
// 60 main categories (3,000 sounds) + 3 keyboard categories (150 sounds, separate).
if (cats.length !== 63) fail.push(`expected 63 categories in catalog.ts (60 main + 3 keyboard), found ${cats.length}`)
const keyRe = new RegExp(`["'\`](?:${cats.join("|")})\\.[a-z0-9-]+["'\`]`, "g")
for (const [f, s] of text) for (const m of s.matchAll(keyRe)) {
  const k = m[0].slice(1, -1)
  if (!free.has(k)) fail.push(`premium or unknown sound key ${k} in ${f}`)
}

// 3. Composer data: the action lists ("Name|t;...") and the composer's salt and plan tables.
for (const [f, s] of text) {
  if (/[A-Za-z]\|[pnatsxibmgklr];[A-Z]/.test(s)) fail.push(`composer action list ("Name|t;Name|p") in ${f}`)
  for (const word of ["matPlan", "Button press|t", "maj:[0,2,4,5,7,9,11]", "MSLIDE"]) if (s.includes(word)) fail.push(`composer code "${word}" in ${f}`)
}

// 4. With the private code present: every premium key, and every premium recipe row.
if (fs.existsSync(PREMIUM)) {
  const { keys, library } = await import(new URL(`file:///${PREMIUM.replaceAll("\\", "/")}`).href)
  const all = text.map(([, s]) => s).join("\n")
  // free keys (tier.json) may ship: their Copy code snippet shows them
  const freeKeys = new Set(JSON.parse(fs.readFileSync(path.join(WEB, "src/lib/tier.json"), "utf8")).free)
  for (const k of keys) if (!freeKeys.has(k)) {
    if (all.includes(k)) fail.push(`premium key ${k} in the build`)
  }
  // A recipe row starts ["<id>","<name>","<desc>",...]. A minifier renames the code in it but keeps these strings side by side,
  // while the public catalog (premium.json) never holds the id.
  const q = `["'\`]`, esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  // the same id, name and desc in a free row (such as cta.like) is allowed. Importing premium also registered it
  // in the shared engine library, so keep only rows whose key is free.
  const pub = (await import("../src/lib/ui-sounds.js")).library, freePairs = new Set()
  for (const c in pub) for (const r of pub[c]) if (free.has(`${c}.${r[0]}`)) freePairs.add(r.slice(0, 3).join("\n"))
  for (const c in library) for (const r of library[c])
    if (!freePairs.has(r.slice(0, 3).join("\n")) && new RegExp(r.slice(0, 3).map((x) => q + esc(x) + q).join("\\s*,\\s*")).test(all)) fail.push(`recipe row of premium sound ${c}.${r[0]} in the build`)
  console.log(`checked ${keys.length} premium keys and recipes against the build`)
} else console.log("sounds-premium not present: skipped the exact key and recipe check (pattern checks still ran)")

if (fail.length) {
  console.error(`Public bundle check failed (${fail.length}):\n` + [...new Set(fail)].slice(0, 50).map((x) => "  - " + x).join("\n"))
  process.exit(1)
}
console.log(`Public bundle check passed: ${text.length} files, no source maps, no premium keys or composer code.`)
