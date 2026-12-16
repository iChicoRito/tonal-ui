"use client"

import * as React from "react"

import { useSimulatedLevels } from "@/components/ui/audio-waveform"
import type { ColorTone } from "@/components/ui/tone-badge"
import { cn } from "@/lib/utils"

const LIT_MS = 1200
const FADE_MS = 900
const PIXEL_MS = 1000 // whole pixel effect: ripple in, shimmer, fade out
const PIXEL_FADE_MS = 450 // the last part of it, where the pixels fade to nothing

type SidePreset = {
  /** Wall intensities [top, right, bottom, left] (0..1) to sculpt the 3D recessed tunnel. */
  walls: readonly [number, number, number, number]
  /** Sweeping path of the white-hot flare [x0, y0, x1, y1] in % of card size. */
  path: readonly [number, number, number, number]
  /** Aspect of the white-hot core ellipse [rx%, ry%]. */
  core: readonly [number, number]
  /** Outer bloom direction [ox, oy] in px. */
  bloom: readonly [number, number]
}

// Six light-source angles around the perimeter (edges + corners), matching the 3D tunnel look.
const SIDES: readonly SidePreset[] = [
  // Top-right corner & top edge
  { walls: [1, 0.94, 0.4, 0.66], path: [38, 0, 96, 12], core: [58, 19], bloom: [8, -8] },
  // Bottom-right corner & bottom edge
  { walls: [0.28, 0.96, 1, 0.46], path: [42, 100, 96, 88], core: [58, 19], bloom: [8, 8] },
  // Bottom edge sweeping across both bottom corners
  { walls: [0.48, 0.88, 1, 0.88], path: [18, 100, 82, 100], core: [68, 18], bloom: [0, 10] },
  // Top-left corner & left edge
  { walls: [0.94, 0.4, 0.46, 1], path: [62, 0, 4, 14], core: [58, 19], bloom: [-8, -8] },
  // Bottom-left corner & bottom edge
  { walls: [0.28, 0.48, 1, 0.96], path: [58, 100, 4, 88], core: [58, 19], bloom: [-8, 8] },
  // Top edge sweeping across both top corners
  { walls: [1, 0.86, 0.48, 0.86], path: [82, 0, 18, 0], core: [68, 18], bloom: [0, -10] },
]

function wallGradient(dir: string) {
  // Smooth exponential falloff from blazing white-tinted rim into vivid saturated neon and pure black.
  return `linear-gradient(${dir}, #fff 0%, color-mix(in srgb, #fff 55%, var(--tone-solid)) 4%, var(--tone-solid) 11%, color-mix(in oklab, var(--tone-solid) 75%, #000) 24%, color-mix(in oklab, var(--tone-solid) 38%, #000) 42%, color-mix(in oklab, var(--tone-solid) 14%, transparent) 60%, transparent 84%)`
}

const WALL_STYLES = [
  { clipPath: "polygon(0% 0%, 100% 0%, 67% 50%, 33% 50%)", background: wallGradient("to bottom") },
  { clipPath: "polygon(100% 0%, 100% 100%, 67% 50%)", background: wallGradient("to left") },
  { clipPath: "polygon(0% 100%, 33% 50%, 67% 50%, 100% 100%)", background: wallGradient("to top") },
  { clipPath: "polygon(0% 0%, 33% 50%, 0% 100%)", background: wallGradient("to right") },
] as const

/**
 * Click glow: when `pulse` changes, the card turns into a smooth, intensely lit 3D recessed tunnel
 * in the sound's Glaze tone. Four mitered perspective walls meet at soft 45° corner creases, a
 * white-hot light source blooms seamlessly along one edge/corner, a blazing bright bevel rim traces
 * the perimeter, a pixel shimmer ripples outward, and a pitch-black center cluster keeps the title readable.
 * Everything sits behind the children (the card must be transparent: pass `bg-transparent`).
 * Colour comes from Glaze's [data-tone] vars (--tone-solid), so there is no CSS file.
 * Only lit cards mount the light layers, so a grid of hundreds of cards runs nothing at rest.
 * Children can react with `group-data-[lit=true]/glow:` classes.
 * `hold` keeps the glow lit (a running loop); it fades out once `hold` turns false.
 */
export function SoundGlow({ pulse, tone, hold = false, className, children }: { pulse: number; tone: ColorTone; hold?: boolean; className?: string; children: React.ReactNode }) {
  const [phase, setPhase] = React.useState<"off" | "on" | "fading">("off")
  const [side, setSide] = React.useState(0)
  const levels = useSimulatedLevels(phase === "on", 8)
  const level = levels.reduce((a, b) => a + b, 0) / levels.length
  const k = phase === "on" ? Math.min(1, 0.94 + level * 0.25) : 0.94

  // Timers live in a ref, not effect cleanup: pulse dropping back to 0 (another card played) must not cancel the fade.
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([])
  const start = React.useRef(0)
  const holdRef = React.useRef(hold)
  holdRef.current = hold
  const fadeOut = (after: number) => { timers.current = [setTimeout(() => setPhase("fading"), after), setTimeout(() => setPhase("off"), after + FADE_MS)] }
  React.useEffect(() => () => timers.current.forEach(clearTimeout), [])
  React.useEffect(() => {
    if (!pulse) return
    timers.current.forEach(clearTimeout)
    setSide((prev) => {
      const next = Math.floor(Math.random() * SIDES.length)
      return next === prev ? (next + 1) % SIDES.length : next
    })
    start.current = performance.now()
    setPhase("on")
    if (!holdRef.current) fadeOut(LIT_MS)
  }, [pulse])
  // a running loop keeps the glow lit; when it stops, fade out right away
  const held = React.useRef(false)
  React.useEffect(() => {
    if (hold) { timers.current.forEach(clearTimeout); held.current = true; setPhase("on") }
    else if (held.current) { held.current = false; timers.current.forEach(clearTimeout); fadeOut(0) }
  }, [hold])

  const lit = phase !== "off"
  const op = phase === "on" ? 1 : 0
  const fade = { opacity: op, transition: `opacity ${phase === "on" ? 90 : FADE_MS}ms ease-out` }
  const s = SIDES[side]

  // Sweep progress, eased; the level hook re-renders every frame while lit, so this animates smoothly.
  const t = phase === "on" ? Math.min(1, (performance.now() - start.current) / LIT_MS) : 1
  const e = 1 - (1 - t) ** 3
  const [x0, y0, x1, y1] = s.path
  const hx = x0 + (x1 - x0) * e
  const hy = y0 + (y1 - y0) * e
  const [cx, cy] = s.core
  const [bx, by] = s.bloom
  const swell = 1 + level * 0.14

  return (
    <div data-tone={tone} data-lit={phase === "on"} className={cn("group/glow relative isolate rounded-xl p-px", className)}>
      {/* Bright outer bloom & glowing 1px border around the card */}
      {lit && (
        <>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] saturate-[1.7]"
            style={{
              ...fade,
              boxShadow: `${bx}px ${by}px 36px 0px color-mix(in srgb, var(--tone-solid) 80%, transparent), 0 0 22px 0px color-mix(in srgb, var(--tone-solid) 65%, transparent), 0 0 10px -1px color-mix(in srgb, #fff 50%, var(--tone-solid))`,
            }}
          />
          {/* Luminous 1px outer border beam so the very edge glows instead of sitting dark */}
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]" style={fade}>
            <div className="absolute inset-0 bg-[color-mix(in_srgb,#fff_55%,var(--tone-solid))]" />
            <div className="absolute top-1/2 left-1/2 aspect-square w-[160%] -translate-x-1/2 -translate-y-1/2 animate-spin bg-[conic-gradient(from_0deg,transparent_0deg,var(--tone-solid)_60deg,#fff_100deg,transparent_150deg,transparent_360deg)] [animation-duration:1.6s]" />
          </div>
        </>
      )}

      {/* Card surface & internal 3D tunnel light layers */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-px -z-10 overflow-hidden rounded-[calc(var(--radius-xl)-1px)] bg-card"
        style={lit ? { boxShadow: "none" } : undefined}
      >
        {lit && (
          <div className="absolute inset-0 bg-black" style={fade}>
            {/* 1. Four 3D perspective tunnel walls meeting at soft 45° corner creases */}
            <div className="absolute inset-0 blur-[1.5px] saturate-[1.85] contrast-[1.12]">
              {WALL_STYLES.map((w, i) => (
                <div
                  key={i}
                  className="absolute inset-0"
                  style={{
                    clipPath: w.clipPath,
                    background: w.background,
                    opacity: s.walls[i] * k,
                  }}
                />
              ))}
            </div>

            {/* 2. Wide saturated neon light spill from the hot source */}
            <div
              className="absolute inset-0 mix-blend-screen saturate-[1.75]"
              style={{
                background: `radial-gradient(ellipse ${cx * 1.85 * swell}% ${cy * 2.6 * swell}% at ${hx}% ${hy}%, var(--tone-solid) 0%, color-mix(in oklab, var(--tone-solid) 78%, #000) 36%, color-mix(in oklab, var(--tone-solid) 30%, transparent) 66%, transparent 92%)`,
                opacity: k,
              }}
            />

            {/* 3. Organic pitch-black center cluster: carves out a deep black void behind the title */}
            <div className="absolute top-[36%] left-[52%] aspect-square w-[46%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-black blur-xl" />
            <div className="absolute top-[52%] left-[37%] aspect-square w-[46%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-black blur-xl" />
            <div className="absolute top-[54%] left-[63%] aspect-square w-[44%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-black blur-xl" />
            <div className="absolute top-[68%] left-[49%] aspect-square w-[44%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-black blur-xl" />

            {/* 4. Blazing bright outer edge glow + luminous inner bevel rim */}
            <div
              className="absolute inset-0 rounded-[inherit]"
              style={{
                opacity: k,
                boxShadow:
                  "inset 0 0 0 2px color-mix(in srgb, #fff 88%, var(--tone-solid)), inset 0 0 12px 3px color-mix(in srgb, #fff 70%, var(--tone-solid)), inset 0 0 26px 8px var(--tone-solid)",
              }}
            />
            <div
              className="absolute inset-[3px] rounded-[calc(var(--radius-xl)-4px)] blur-[1px]"
              style={{
                opacity: k,
                boxShadow:
                  "inset 0 0 0 1.5px color-mix(in srgb, #fff 85%, var(--tone-solid)), inset 0 0 10px 2px #fff, 0 0 10px 1px var(--tone-solid)",
              }}
            />

            {/* 5. Intense seamless white-hot core hugging the hot edge/corner */}
            <div
              className="absolute inset-0 blur-[8px]"
              style={{
                background: `radial-gradient(ellipse ${cx * swell}% ${cy * swell}% at ${hx}% ${hy}%, #fff 0%, #fff 48%, color-mix(in srgb, #fff 65%, var(--tone-solid)) 70%, transparent 95%)`,
                opacity: k,
              }}
            />
            {/* Secondary tighter pure-white overexposure right along the hot rim */}
            <div
              className="absolute inset-0 blur-[2.5px]"
              style={{
                background: `radial-gradient(ellipse ${cx * 0.84 * swell}% ${cy * 0.52 * swell}% at ${hx}% ${hy}%, #fff 0%, #fff 62%, transparent 94%)`,
                opacity: k,
              }}
            />

            {/* 6. Pixel shimmer rippling out from the centre */}
            <PixelBurst active={phase === "on"} pulse={pulse} hold={hold} />
          </div>
        )}
      </div>
      {children}
    </div>
  )
}

type Px = { x: number; y: number; color: string; max: number; size: number; delay: number; speed: number; dir: number }

// Pixel grid that ripples out from the centre while active, shimmers, then shrinks away.
// `hold` keeps it shimmering (a running loop) until it turns false, then it fades out.
// Idea from React Bits' Pixel Card (reactbits.dev/components/pixel-card); written from scratch here.
export function PixelBurst({
  active,
  pulse,
  hold = false,
  gap = 6,
  origin = [0.5, 0.5],
  ripple = 0.6,
  duration = PIXEL_MS,
  className,
}: {
  active: boolean
  pulse: number
  hold?: boolean
  gap?: number
  origin?: readonly [number, number]
  ripple?: number
  duration?: number
  className?: string
}) {
  const ref = React.useRef<HTMLCanvasElement>(null)
  const on = React.useRef(active)
  const held = React.useRef(hold)
  const kick = React.useRef<() => void>(() => {})
  const release = React.useRef<() => void>(() => {})
  on.current = active
  held.current = hold
  const [oxFrac, oyFrac] = origin

  React.useEffect(() => {
    const c = ref.current, ctx = c?.getContext("2d")
    if (!c || !ctx) return
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    const { width: w, height: h } = c.getBoundingClientRect(), dpr = devicePixelRatio || 1
    c.width = w * dpr; c.height = h * dpr; ctx.scale(dpr, dpr)
    const ox = w * oxFrac, oy = h * oyFrac
    const px: Px[] = []
    for (let x = gap / 2; x < w; x += gap)
      for (let y = gap / 2; y < h; y += gap)
        px.push({ x, y, color: "#fff", max: 1 + Math.random() * 1.5, size: 0, delay: reduce ? 0 : Math.hypot(x - ox, y - oy) * ripple, speed: 0.02 + Math.random() * 0.05, dir: 1 })
    const recolor = () => {
      const tone = getComputedStyle(c).getPropertyValue("--tone-solid").trim() || "#fff"
      const colors = ["#fff", tone, tone]
      for (const p of px) p.color = colors[(Math.random() * 3) | 0]
    }
    let raf = 0, t0 = performance.now()
    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h)
      let alive = false
      const left = held.current ? duration : duration - (t - t0), live = on.current && left > 0
      ctx.globalAlpha = Math.min(1, Math.max(0, left / PIXEL_FADE_MS)) // smooth fade, no cut
      for (const p of px) {
        if (live) {
          if (t - t0 < p.delay) continue
          if (p.size < p.max && p.dir === 1) p.size += 0.15
          else if (!reduce) { // shimmer between half and full size
            p.dir = p.size >= p.max ? -1 : p.size <= p.max * 0.5 ? 1 : p.dir
            p.size += p.dir * p.speed
          }
        } else p.size = Math.max(0, p.size - 0.2) // glow ended early: shrink away
        if (p.size <= 0) continue
        alive = true
        ctx.fillStyle = p.color
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size)
      }
      raf = live || (!on.current && alive) ? requestAnimationFrame(draw) : 0
    }
    kick.current = () => { recolor(); t0 = performance.now(); if (!raf) raf = requestAnimationFrame(draw) }
    // loop stopped: start the last fade from full brightness, instead of jumping to wherever the clock is
    release.current = () => { t0 = performance.now() - (duration - PIXEL_FADE_MS); if (!raf) raf = requestAnimationFrame(draw) }
    kick.current()
    return () => cancelAnimationFrame(raf)
  }, [gap, oxFrac, oyFrac, ripple, duration])

  React.useEffect(() => { if (active) kick.current() }, [active, pulse])
  const wasHeld = React.useRef(hold)
  React.useEffect(() => { if (wasHeld.current && !hold) release.current(); wasHeld.current = hold }, [hold])

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 size-full [mask-image:radial-gradient(ellipse_42%_38%_at_50%_50%,transparent_55%,#000_100%)]", className)}
    />
  )
}
