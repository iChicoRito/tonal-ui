"use client"

import * as React from "react"
import { Headphones, RotateCcw } from "lucide-react"

import { DEF, type Prefs } from "@/components/sound-provider"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/components/ui/toast"
import { attachAnalyser, readAudioFrame } from "@/lib/audio-analyser"
import { playSynth, settings, testSpatial, type Spatial } from "@/lib/ui-sounds"

export type VoiceBlip = {
  pan: number
  low: boolean
  up: boolean
  at: number
}

export type ActiveSource = {
  label: string
  detail: string
  mode: "synth" | "catalog" | "preview"
}

type ViewMode = "wave" | "bars"

type Props = {
  prefs: Prefs
  update: (p: Partial<Prefs>) => void
  originPan: number | null
  onOriginChange: (pan: number | null) => void
  voicesRef: React.RefObject<VoiceBlip[]>
  source: ActiveSource
  play: (k: string, fire?: (k: string) => unknown) => void
}

const ROOM_PRESETS: { label: string; space: number; width: number }[] = [
  { label: "Dry", space: 0, width: 0.35 },
  { label: "Cozy Room", space: 0.45, width: 0.7 },
  { label: "Wide Hall", space: 0.85, width: 1 },
]

function cssVar(el: HTMLElement | null, name: string, fallback: string) {
  if (!el) return fallback
  return getComputedStyle(el).getPropertyValue(name).trim() || fallback
}

function pitchWord(p: number) {
  if (p < 0.88) return "Low"
  if (p > 1.15) return "High"
  return "Normal"
}

export function RoomSpectrum({ prefs, update, originPan, onOriginChange, voicesRef, source, play }: Props) {
  const [view, setView] = React.useState<ViewMode>("wave")

  const waveCanvasRef = React.useRef<HTMLCanvasElement>(null)
  const roomCanvasRef = React.useRef<HTMLCanvasElement>(null)
  const draggingRef = React.useRef(false)
  const lastPingRef = React.useRef(0)

  React.useEffect(() => {
    let frame = 0

    const draw = () => {
      const canvas = waveCanvasRef.current
      if (canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        const w = canvas.clientWidth
        const h = canvas.clientHeight
        if (w > 0 && h > 0) {
          if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
            canvas.width = Math.round(w * dpr)
            canvas.height = Math.round(h * dpr)
          }
          const ctx = canvas.getContext("2d")
          if (ctx) {
            ctx.save()
            ctx.scale(dpr, dpr)
            ctx.clearRect(0, 0, w, h)

            const audio = readAudioFrame()
            const primary = cssVar(canvas, "--primary", "#2445e6")
            const border = cssVar(canvas, "--border", "rgba(255,255,255,0.12)")
            const muted = cssVar(canvas, "--muted-foreground", "#71717a")

            ctx.strokeStyle = border
            ctx.globalAlpha = 0.45
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(0, Math.round(h * 0.5) + 0.5)
            ctx.lineTo(w, Math.round(h * 0.5) + 0.5)
            ctx.stroke()
            ctx.globalAlpha = 1

            if (view === "bars") {
              const bars = 36
              const usableBins = Math.floor(audio.freq.length * 0.5)
              const gap = 3
              const barW = Math.max(2, (w - gap * (bars - 1)) / bars)
              ctx.fillStyle = primary
              for (let i = 0; i < bars; i++) {
                const start = Math.floor(Math.pow(i / bars, 1.55) * usableBins)
                const end = Math.max(start + 1, Math.floor(Math.pow((i + 1) / bars, 1.55) * usableBins))
                let sum = 0
                for (let b = start; b < end; b++) sum += audio.freq[b]
                const norm = sum / (end - start) / 255
                const barH = Math.max(3, norm * (h - 14))
                ctx.globalAlpha = 0.25 + norm * 0.65
                ctx.beginPath()
                ctx.roundRect(i * (barW + gap), h - barH, barW, barH, 2)
                ctx.fill()
              }
              ctx.globalAlpha = 1
            } else {
              ctx.strokeStyle = primary
              ctx.lineWidth = 2
              ctx.lineJoin = "round"
              ctx.lineCap = "round"
              ctx.beginPath()
              const len = audio.time.length
              const step = Math.max(1, Math.floor(len / 180))
              for (let i = 0, pt = 0; i < len; i += step, pt++) {
                const x = (i / (len - 1)) * w
                const y = h * 0.5 - audio.time[i] * (h * 0.44)
                if (pt === 0) ctx.moveTo(x, y)
                else ctx.lineTo(x, y)
              }
              ctx.stroke()
            }

            if (!audio.active) {
              ctx.fillStyle = muted
              ctx.font = "11px var(--font-sans, sans-serif)"
              ctx.textAlign = "right"
              ctx.fillText("Play a sound to see the wave", w - 10, 18)
            }
            ctx.restore()
          }
        }
      }

      const room = roomCanvasRef.current
      if (room) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        const w = room.clientWidth
        const h = room.clientHeight
        if (w > 0 && h > 0) {
          if (room.width !== Math.round(w * dpr) || room.height !== Math.round(h * dpr)) {
            room.width = Math.round(w * dpr)
            room.height = Math.round(h * dpr)
          }
          const ctx = room.getContext("2d")
          if (ctx) {
            ctx.save()
            ctx.scale(dpr, dpr)
            ctx.clearRect(0, 0, w, h)

            const primary = cssVar(room, "--primary", "#2445e6")
            const border = cssVar(room, "--border", "rgba(255,255,255,0.14)")
            const fg = cssVar(room, "--foreground", "#ffffff")
            const muted = cssVar(room, "--muted-foreground", "#71717a")

            const cx = w * 0.5
            const listenerY = h * 0.82
            const spread = prefs.spatial === "off" ? 0.08 : Math.max(0.14, prefs.width)

            for (let r = 1; r <= 2; r++) {
              const rad = Math.min(w, h) * 0.34 * r * (0.7 + prefs.space * 0.4)
              ctx.strokeStyle = border
              ctx.globalAlpha = Math.max(0.14, 0.35 - r * 0.08 + prefs.space * 0.15)
              ctx.lineWidth = 1
              ctx.setLineDash([4, 4])
              ctx.beginPath()
              ctx.arc(cx, listenerY, rad, Math.PI, 0)
              ctx.stroke()
            }
            ctx.setLineDash([])
            ctx.globalAlpha = 1

            const halfAngle = spread * (Math.PI * 0.44)
            const coneR = Math.min(w * 0.44, h * 0.72)
            ctx.fillStyle = primary
            ctx.globalAlpha = prefs.spatial === "off" ? 0.04 : 0.09
            ctx.beginPath()
            ctx.moveTo(cx, listenerY)
            ctx.arc(cx, listenerY, coneR, -Math.PI / 2 - halfAngle, -Math.PI / 2 + halfAngle)
            ctx.closePath()
            ctx.fill()
            ctx.globalAlpha = 1

            ctx.fillStyle = muted
            ctx.font = "10px var(--font-sans, sans-serif)"
            ctx.textAlign = "left"
            ctx.fillText("Left", 8, 16)
            ctx.textAlign = "right"
            ctx.fillText("Right", w - 8, 16)

            const now = performance.now()
            const list = voicesRef.current
            for (let i = list.length - 1; i >= 0; i--) {
              const age = (now - list[i].at) / 900
              if (age >= 1) {
                list.splice(i, 1)
                continue
              }
              const vx = cx + list[i].pan * (w * 0.4)
              const vy = list[i].up ? h * 0.25 : list[i].low ? h * 0.54 : h * 0.38
              ctx.strokeStyle = primary
              ctx.globalAlpha = (1 - age) * 0.85
              ctx.lineWidth = 1.75
              ctx.beginPath()
              ctx.arc(vx, vy, 4 + age * 18, 0, Math.PI * 2)
              ctx.stroke()
            }
            ctx.globalAlpha = 1

            if (originPan !== null) {
              const ox = cx + originPan * (w * 0.4)
              const oy = h * 0.38
              ctx.strokeStyle = primary
              ctx.lineWidth = 2
              ctx.beginPath()
              ctx.arc(ox, oy, 7, 0, Math.PI * 2)
              ctx.stroke()
              ctx.fillStyle = primary
              ctx.beginPath()
              ctx.arc(ox, oy, 3, 0, Math.PI * 2)
              ctx.fill()
            }

            ctx.fillStyle = fg
            ctx.beginPath()
            ctx.arc(cx, listenerY, 4.5, 0, Math.PI * 2)
            ctx.fill()
            ctx.fillStyle = muted
            ctx.textAlign = "center"
            ctx.fillText("You", cx, listenerY + 13)

            ctx.restore()
          }
        }
      }

      frame = requestAnimationFrame(draw)
    }

    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [view, prefs.spatial, prefs.width, prefs.space, originPan, voicesRef])

  const updateOriginFromPointer = (clientX: number, audiblyPing: boolean) => {
    const room = roomCanvasRef.current
    if (!room) return
    const rect = room.getBoundingClientRect()
    const rel = (clientX - rect.left) / Math.max(1, rect.width)
    const pan = Math.max(-1, Math.min(1, (rel - 0.5) * 2.5))
    onOriginChange(Number(pan.toFixed(2)))
    const now = performance.now()
    if (audiblyPing && !prefs.muted && now - lastPingRef.current > 110) {
      lastPingRef.current = now
      attachAnalyser()
      playSynth({ kind: "mar", freq: 659.25, dur: 0.22, level: 0.16, pan })
    }
  }

  const first = (v: number | readonly number[]) => (Array.isArray(v) ? v[0] : v) as number
  const spaceWord = prefs.spatial === "off" ? "Flat" : prefs.spatial === "stereo" ? "Wide" : "3D"

  return (
    <Card className="gap-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-semibold tracking-tight">Room &amp; Sound</h2>
          <div className="flex items-center gap-1">
            {ROOM_PRESETS.map((p) => {
              const active = Math.abs(prefs.space - p.space) < 0.08 && Math.abs(prefs.width - p.width) < 0.1
              return (
                <Button
                  key={p.label}
                  size="sm"
                  variant={active ? "secondary" : "ghost"}
                  className="h-7 px-2.5 text-xs"
                  onClick={() => update({ space: p.space, width: p.width })}
                >
                  {p.label}
                </Button>
              )
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Tabs value={view} onValueChange={(v) => setView(v as ViewMode)}>
            <TabsList>
              <TabsTrigger value="wave">Wave</TabsTrigger>
              <TabsTrigger value="bars">Bars</TabsTrigger>
            </TabsList>
          </Tabs>
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs"
            onClick={() => {
              if (prefs.muted) return toast.add({ title: "Sounds are muted", description: "Open Settings to unmute." })
              if (prefs.spatial === "off") {
                update({ spatial: "stereo" })
                settings.spatial = "stereo"
              }
              attachAnalyser()
              testSpatial()
            }}
          >
            <Headphones className="size-3.5" />
            Left &amp; Right
          </Button>
        </div>
      </div>

      {/* Side-by-side Sound Wave & 2D Room Position */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="overflow-hidden rounded-lg border border-border/70 bg-background/40">
          <canvas ref={waveCanvasRef} className="block h-28 w-full" aria-label="Live sound wave" />
        </div>

        <div className="relative overflow-hidden rounded-lg border border-border/70 bg-background/40">
          <canvas
            ref={roomCanvasRef}
            className="block h-28 w-full cursor-crosshair touch-none"
            aria-label="Room position — click or drag to move sound"
            onPointerDown={(e) => {
              draggingRef.current = true
              e.currentTarget.setPointerCapture(e.pointerId)
              updateOriginFromPointer(e.clientX, true)
            }}
            onPointerMove={(e) => {
              if (draggingRef.current) updateOriginFromPointer(e.clientX, true)
            }}
            onPointerUp={() => { draggingRef.current = false }}
            onPointerCancel={() => { draggingRef.current = false }}
          />
          <span className="pointer-events-none absolute bottom-1.5 left-2.5 text-[11px] text-muted-foreground">
            Click or drag to move sound
          </span>
          {originPan !== null && (
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-1.5 bottom-1 h-6 gap-1 px-1.5 text-[11px]"
              onClick={() => onOriginChange(null)}
            >
              <RotateCcw className="size-3" />
              Center
            </Button>
          )}
        </div>
      </div>

      {/* 3 Simple Controls + Plain-English Summary */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border/60 pt-3">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">Sound</span>
            <Tabs
              value={prefs.spatial}
              onValueChange={(v) => {
                update({ spatial: v as Spatial })
                settings.spatial = v as Spatial
                play("cta.purchase")
              }}
            >
              <TabsList>
                <TabsTrigger value="off">Flat</TabsTrigger>
                <TabsTrigger value="stereo">Wide</TabsTrigger>
                <TabsTrigger value="3d">3D</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">Echo</span>
            <div className="w-24 shrink-0">
              <Slider
                aria-label="Room echo"
                min={0}
                max={100}
                step={1}
                value={[Math.round(prefs.space * 100)]}
                onValueChange={(v) => update({ space: first(v) / 100 })}
              />
            </div>
            <span className="w-8 font-mono text-xs tabular-nums text-muted-foreground">{Math.round(prefs.space * 100)}%</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">Pitch</span>
            <div className="w-24 shrink-0">
              <Slider
                aria-label="Sound pitch"
                min={50}
                max={200}
                step={5}
                value={[Math.round(prefs.pitch * 100)]}
                onValueChange={(v) => update({ pitch: first(v) / 100 })}
              />
            </div>
            <span className="w-12 whitespace-nowrap text-xs text-muted-foreground">{pitchWord(prefs.pitch)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="whitespace-nowrap">
            <strong className="font-medium text-foreground">{source.label}</strong> · {spaceWord} · {Math.round(prefs.space * 100)}% echo
          </span>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 gap-1 px-2 text-xs"
            onClick={() => {
              const { cur, favs, kbSw, material } = prefs
              update({ ...DEF, cur, favs, kbSw, material })
              onOriginChange(null)
              toast.add({ title: "Reset to defaults" })
            }}
          >
            <RotateCcw className="size-3" />
            Reset
          </Button>
        </div>
      </div>
    </Card>
  )
}
