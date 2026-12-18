import { BY_KEY } from "./catalog"
import { addLoop, output, playLoop, playSound, settings } from "./ui-sounds"

// Premium sounds play from pre-rendered, already-mastered MP3s (stored server-side in web/storage/previews and served via /api/sounds/[id]), never from code.
// Their key in the catalog is the preview's opaque id. Spatial and room settings are baked into the file.
const buffers = new Map<string, Promise<AudioBuffer>>()
const load = (id: string) => {
  let p = buffers.get(id)
  if (!p) {
    p = fetch(`/api/sounds/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error(`Sound request failed (${r.status})`)
        return r.arrayBuffer()
      })
      .then((b) => output().ctx.decodeAudioData(b))
    p.catch(() => buffers.delete(id)) // retry on the next click
    buffers.set(id, p)
  }
  return p
}

// The loop jump goes where the cycle is quietest, so the small differences MP3 coding leaves between
// the copies are not heard. Scans 10 ms windows in the middle cycle; returns the start in seconds.
function quietest(buf: AudioBuffer, loop: number) {
  const sr = buf.sampleRate, n = Math.round(loop * sr), w = Math.round(0.01 * sr), chs = [buf.getChannelData(0), buf.getChannelData(buf.numberOfChannels - 1)]
  let best = n, min = Infinity
  for (let s = n; s + w < 2 * n; s += w) {
    let e = 0
    for (const d of chs) for (let i = s; i < s + w; i++) e += d[i] * d[i]
    if (e < min) { min = e; best = s + (w >> 1) }
  }
  return best / sr
}

// loop = cycle length in seconds (0 for one-shots). Loop files hold three identical cycles; one cycle's span repeats.
function start(id: string, rate: number, loop: number) {
  const { ctx, node } = output()
  const g = ctx.createGain(); g.connect(node)
  let src: AudioBufferSourceNode | null = null, stopped = false
  load(id).then((buf) => {
    if (stopped) return
    src = ctx.createBufferSource()
    src.buffer = buf; src.playbackRate.value = settings.pitch * rate
    if (loop) {
      const at = quietest(buf, loop)
      src.loop = true; src.loopStart = at; src.loopEnd = at + loop
      // the file starts mid-cycle (tails of the previous cycle), so ease in instead of a hard start
      g.gain.setValueAtTime(0, ctx.currentTime); g.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.04)
    }
    src.connect(g); src.start()
  }).catch(() => {})
  // fade out like code loops do, instead of a hard cut
  return () => { stopped = true; g.gain.setTargetAtTime(0, ctx.currentTime, 0.08); src?.stop(ctx.currentTime + 0.6) }
}

// plays from an MP3 preview (not code); all of them play while pre-production (ADR 0005)
const premium = (key: string) => !BY_KEY.get(key)?.code

/** Plays a free sound from code or a premium sound from its preview. Returns the random pitch shift in cents, or null. */
export function playAny(key: string): number | null {
  if (!premium(key)) return playSound(key)
  const j = settings.randomPitch ? 1 + (Math.random() * 2 - 1) * settings.variation : 1
  start(key, j, 0)
  return Math.round(1200 * Math.log2(j))
}

/** Starts a loop (code or preview); returns an id for stopLoop, or null. */
export function startLoop(key: string): number | null {
  if (!premium(key)) return playLoop(key)
  return addLoop(start(key, 1, BY_KEY.get(key)!.loop))
}
