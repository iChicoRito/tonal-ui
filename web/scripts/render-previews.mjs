// Renders every premium sound once to an MP3 preview, so the public site can play premium sounds
// without shipping their recipes. Needs the private ../sounds-premium folder and Playwright Chromium.
// Writes web/public/previews/<id>.mp3 and web/src/lib/premium.json (catalog rows, no keys, no code).
// Run inside web/: npm run render:previews
import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { Mp3Encoder } from "@breezystack/lamejs"
import { chromium } from "playwright"

const ROOT = path.resolve(import.meta.dirname, "../..")
const OUT = path.join(ROOT, "web/public/previews")
const CATALOG = path.join(ROOT, "web/src/lib/premium.json")
const PREMIUM = path.join(ROOT, "sounds-premium/index.js")
const PAGES = 4

if (!fs.existsSync(PREMIUM)) {
  console.error("sounds-premium/index.js not found. Previews can only be rendered where the private premium code is present.")
  process.exit(1)
}

// Opaque file id: the premium key itself must not appear in the public site.
const previewId = (key) => crypto.createHash("sha256").update(key).digest("hex").slice(0, 16)

// Serve the repo folder to the headless browser, so the premium module loads its relative engine import as is.
async function openPage(browser) {
  const page = await browser.newPage()
  await page.route("http://render.local/**", (route) => {
    const p = decodeURIComponent(new URL(route.request().url()).pathname)
    if (p === "/") return route.fulfill({ contentType: "text/html", body: "<!doctype html><title>render</title>" })
    const file = path.join(ROOT, p)
    if (!file.startsWith(ROOT) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: "" })
    route.fulfill({ contentType: "text/javascript", body: fs.readFileSync(file) })
  })
  page.on("pageerror", (e) => console.error("page error:", e.message))
  await page.goto("http://render.local/")
  await page.evaluate(async () => {
    const core = await import("/web/src/lib/engine-core.js")
    await import("/web/src/lib/sounds-free.js")
    const prem = await import("/sounds-premium/index.js")
    Object.assign(core.settings, { humanize: false, randomPitch: false, volume: 1, muted: false })
    const toB64 = (f) => {
      const i16 = new Int16Array(f.length)
      for (let i = 0; i < f.length; i++) i16[i] = Math.max(-32768, Math.min(32767, Math.round(f[i] * 32767)))
      let s = ""; const u8 = new Uint8Array(i16.buffer)
      for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000))
      return btoa(s)
    }
    window.__info = () => ({
      all: Object.keys(core.SOUNDS),
      premium: prem.keys,
      rows: prem.keys.map((k) => { const [c, id] = [k.slice(0, k.indexOf(".")), k.slice(k.indexOf(".") + 1)]; const r = prem.library[c].find((x) => x[0] === id); return [k, c, r[1], r[2], r[3], r[6] || 0] }),
    })
    window.__render = async (key) => {
      const sr = 44100, loop = core.SOUNDS[key].loop
      const x = new OfflineAudioContext(2, Math.ceil((loop ? loop + 4 : 8) * sr), sr)
      core.renderInto(x)
      core.playSound(key)
      const buf = await x.startRendering()
      let ch = [buf.getChannelData(0), buf.getChannelData(1)]
      if (loop) {
        // Fold the tail back onto the start: one steady-state cycle, as the live loop overlaps its cycles.
        // Write it three times. MP3 adds a little silence at the start, so the player loops the middle cycle
        // (loopStart = period, loopEnd = 2 * period): any span one period long inside a periodic signal is seamless.
        const n = Math.round(loop * sr)
        ch = ch.map((d) => {
          const o = new Float32Array(n); for (let i = 0; i < d.length; i++) o[i % n] += d[i]
          const t = new Float32Array(3 * n); t.set(o, 0); t.set(o, n); t.set(o, 2 * n); return t
        })
      } else {
        // trim trailing silence (below -60 dB), keep 50 ms, fade the last 20 ms
        let last = 0
        for (const d of ch) for (let i = d.length - 1; i > last; i--) if (Math.abs(d[i]) > 0.001) { last = i; break }
        const end = Math.min(ch[0].length, last + Math.round(0.05 * sr)), fade = Math.round(0.02 * sr)
        ch = ch.map((d) => { const o = d.slice(0, end); for (let i = 0; i < fade && i < end; i++) o[end - 1 - i] *= i / fade; return o })
      }
      return { sr, loop, l: toB64(ch[0]), r: toB64(ch[1]) }
    }
  })
  return page
}

function mp3(sr, l, r, kbps) {
  const L = new Int16Array(Buffer.from(l, "base64").buffer.slice(0)), R = new Int16Array(Buffer.from(r, "base64").buffer.slice(0))
  const enc = new Mp3Encoder(2, sr, kbps), parts = []
  for (let i = 0; i < L.length; i += 1152) parts.push(enc.encodeBuffer(L.subarray(i, i + 1152), R.subarray(i, i + 1152)))
  parts.push(enc.flush())
  return Buffer.concat(parts.map((p) => Buffer.from(p.buffer, p.byteOffset, p.length)))
}

const browser = await chromium.launch()
try {
  const pages = await Promise.all(Array.from({ length: PAGES }, () => openPage(browser)))
  const info = await pages[0].evaluate(() => window.__info())

  // tier.json is the source of truth: free and premium must not overlap and must cover every sound.
  const free = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, "web/src/lib/tier.json"), "utf8")).free)
  const bad = info.premium.filter((k) => free.has(k))
  const missing = info.all.filter((k) => !free.has(k) && !info.premium.includes(k))
  if (bad.length || missing.length) throw new Error(`tier.json mismatch. Premium keys listed as free: ${bad.join(", ") || "none"}. Keys in no tier: ${missing.join(", ") || "none"}`)

  fs.mkdirSync(OUT, { recursive: true })
  const ids = new Set()
  let next = 0, done = 0
  await Promise.all(pages.map(async (page) => {
    while (next < info.premium.length) {
      const key = info.premium[next++], id = previewId(key)
      if (ids.has(id)) throw new Error(`preview id collision: ${key}`)
      ids.add(id)
      const { sr, loop, l, r } = await page.evaluate((k) => window.__render(k), key)
      // loops repeat the same audio, so they get a higher bitrate: closer copies make a cleaner loop point
      fs.writeFileSync(path.join(OUT, `${id}.mp3`), mp3(sr, l, r, loop ? 192 : 96))
      if (++done % 250 === 0) console.log(`${done} / ${info.premium.length}`)
    }
  }))
  for (const f of fs.readdirSync(OUT)) if (!ids.has(f.replace(/\.mp3$/, ""))) fs.rmSync(path.join(OUT, f))

  const rows = info.rows.map(([key, ...rest]) => [previewId(key), ...rest])
  fs.writeFileSync(CATALOG, "[\n" + rows.map((r) => JSON.stringify(r)).join(",\n") + "\n]\n")
  console.log(`Rendered ${done} previews to web/public/previews and wrote web/src/lib/premium.json`)
} finally {
  await browser.close()
}
