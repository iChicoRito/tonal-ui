"use client"

import * as React from "react"
import {
  Bell,
  CircleDot,
  Disc,
  Drum,
  MousePointerClick,
  Music,
  Piano,
  Play,
  Sparkles,
  Square,
  Trash2,
  Waves,
  Zap,
  type LucideIcon,
} from "lucide-react"

import { SoundGlow } from "@/components/sound-glow"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Kbd } from "@/components/ui/kbd"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { ColorTone } from "@/components/ui/tone-badge"
import { VoiceOrb } from "@/components/ui/voice-orb"
import { attachAnalyser } from "@/lib/audio-analyser"
import { playSynth, type SynthKind } from "@/lib/ui-sounds"
import type { ActiveSource } from "./room-spectrum"

type Props = {
  muted: boolean
  originPan: number | null
  onSource: (s: ActiveSource) => void
}

const TOUCH_VOICES: { kind: SynthKind; label: string }[] = [
  { kind: "mar", label: "Marimba" },
  { kind: "glass", label: "Glass" },
  { kind: "bell", label: "Bell" },
  { kind: "kal", label: "Kalimba" },
  { kind: "tone", label: "Warm Tone" },
]

type PadDef = {
  kind: SynthKind
  label: string
  tone: ColorTone
  shortcut: string
  icon: LucideIcon
}

const SOUND_PADS: PadDef[] = [
  { kind: "mar", label: "Marimba", tone: "clay", shortcut: "1", icon: Music },
  { kind: "wood", label: "Wood", tone: "clay", shortcut: "2", icon: Zap },
  { kind: "kal", label: "Kalimba", tone: "clay", shortcut: "3", icon: Waves },
  { kind: "glass", label: "Glass", tone: "ocean", shortcut: "4", icon: Sparkles },
  { kind: "bell", label: "Bell", tone: "ocean", shortcut: "5", icon: Bell },
  { kind: "steel", label: "Steel", tone: "ocean", shortcut: "6", icon: Disc },
  { kind: "pluck", label: "Pluck", tone: "iris", shortcut: "Q", icon: Music },
  { kind: "ep", label: "Piano", tone: "iris", shortcut: "W", icon: Piano },
  { kind: "bowl", label: "Bowl", tone: "iris", shortcut: "E", icon: CircleDot },
  { kind: "drum", label: "Drum", tone: "fern", shortcut: "R", icon: Drum },
  { kind: "tick", label: "Click", tone: "sun", shortcut: "T", icon: MousePointerClick },
  { kind: "thump", label: "Thump", tone: "fern", shortcut: "Y", icon: CircleDot },
]

const PITCH_LEVELS: { value: string; label: string; hz: number }[] = [
  { value: "low", label: "Low", hz: 261.63 },
  { value: "mid", label: "Mid", hz: 523.25 },
  { value: "high", label: "High", hz: 783.99 },
]

const PENT_SEMITONES = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36]

type SeqLane = {
  label: string
  kind: SynthKind
  freq: number
  dur: number
  level: number
  tone: ColorTone
  icon: LucideIcon
}

type SeqPreset = { name: string; grid: boolean[][] }

const SEQ_LANES: SeqLane[] = [
  { label: "Chime", kind: "glass", freq: 1046.5, dur: 0.45, level: 0.14, tone: "ocean", icon: Sparkles },
  { label: "Marimba", kind: "mar", freq: 659.25, dur: 0.25, level: 0.2, tone: "clay", icon: Music },
  { label: "Click", kind: "tick", freq: 4200, dur: 0.04, level: 0.22, tone: "sun", icon: MousePointerClick },
  { label: "Bass", kind: "thump", freq: 150, dur: 0.08, level: 0.34, tone: "iris", icon: CircleDot },
]

const SEQ_PRESETS: SeqPreset[] = [
  {
    name: "Minimal",
    grid: [
      [false, false, false, false, true, false, false, false],
      [false, false, true, false, false, false, true, false],
      [true, true, false, true, false, true, false, true],
      [true, false, false, false, true, false, false, false],
    ],
  },
  {
    name: "Pulse",
    grid: [
      [true, false, false, true, false, false, true, false],
      [false, true, false, false, true, false, false, true],
      [true, false, true, false, true, false, true, false],
      [true, false, false, false, false, false, true, false],
    ],
  },
  {
    name: "Chime",
    grid: [
      [true, false, false, false, false, true, false, false],
      [false, false, true, false, true, false, false, true],
      [false, false, false, false, false, false, true, false],
      [true, false, false, false, false, false, false, false],
    ],
  },
]

export function SynthPad({ muted, originPan, onSource }: Props) {
  const [tab, setTab] = React.useState<"xy" | "matrix" | "seq">("xy")

  // Touch Pad state
  const [voice, setVoice] = React.useState<SynthKind>("mar")
  const [dot, setDot] = React.useState({ x: 0.5, y: 0.6 })
  const padRef = React.useRef<HTMLDivElement>(null)
  const dragging = React.useRef(false)
  const lastHit = React.useRef(0)

  // Sound Pads state
  const [pitchLevel, setPitchLevel] = React.useState("mid")
  const pitchHz = PITCH_LEVELS.find((p) => p.value === pitchLevel)?.hz ?? 523.25
  const [padPulses, setPadPulses] = React.useState<Record<string, number>>({})

  // Beat Loop state
  const [grid, setGrid] = React.useState<boolean[][]>(() => SEQ_PRESETS[0].grid.map((r) => [...r]))
  const [playingSeq, setPlayingSeq] = React.useState(false)
  const [step, setStep] = React.useState(0)
  const [bpm, setBpm] = React.useState(112)
  const [beatTone, setBeatTone] = React.useState<ColorTone>("ocean")
  const [beatFlash, setBeatFlash] = React.useState(false)
  const beatFlashT = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const gridRef = React.useRef(grid)
  gridRef.current = grid
  const panRef = React.useRef(originPan)
  panRef.current = originPan

  React.useEffect(() => () => clearTimeout(beatFlashT.current), [])

  React.useEffect(() => {
    if (!playingSeq || muted) {
      if (muted && playingSeq) setPlayingSeq(false)
      return
    }
    const ms = Math.round((60 / bpm / 2) * 1000)
    const iv = setInterval(() => {
      setStep((prev) => {
        const next = (prev + 1) % 8
        attachAnalyser()
        let hitTone: ColorTone | null = null
        SEQ_LANES.forEach((lane, row) => {
          if (gridRef.current[row]?.[next]) {
            if (!hitTone) hitTone = lane.tone
            const pitchScale = row === 1 ? [1, 1.12, 1.25, 1.5, 1.25, 1, 0.89, 1.33][next] : 1
            playSynth({
              kind: lane.kind,
              freq: lane.freq * pitchScale,
              dur: lane.dur,
              level: lane.level,
              pan: panRef.current ?? (row % 2 === 0 ? -0.25 : 0.25),
            })
          }
        })
        if (hitTone) {
          setBeatTone(hitTone)
          setBeatFlash(true)
          clearTimeout(beatFlashT.current)
          beatFlashT.current = setTimeout(() => setBeatFlash(false), 160)
        }
        onSource({ label: "Beat Loop", detail: `${bpm} BPM`, mode: "synth" })
        return next
      })
    }, ms)
    return () => clearInterval(iv)
  }, [playingSeq, bpm, muted, onSource])

  const triggerTouch = (clientX: number, clientY: number, force = false) => {
    const el = padRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)))
    const y = Math.max(0, Math.min(1, 1 - (clientY - rect.top) / Math.max(1, rect.height)))
    setDot({ x, y })

    const now = performance.now()
    if (muted || (!force && now - lastHit.current < 95)) return
    lastHit.current = now
    attachAnalyser()

    const idx = Math.min(PENT_SEMITONES.length - 1, Math.floor(x * PENT_SEMITONES.length))
    const freq = 130.81 * Math.pow(2, PENT_SEMITONES[idx] / 12)
    const pan = originPan ?? Number(((x - 0.5) * 1.6).toFixed(2))

    playSynth({
      kind: voice,
      freq,
      dur: 0.16 + y * 0.65,
      level: 0.14 + y * 0.14,
      bright: y,
      pan,
    })
    const label = TOUCH_VOICES.find((v) => v.kind === voice)?.label ?? voice
    onSource({ label, detail: "Touch Pad", mode: "synth" })
  }

  const triggerPad = React.useCallback(
    (pad: PadDef) => {
      setPadPulses((prev) => ({ ...prev, [pad.kind]: (prev[pad.kind] ?? 0) + 1 }))
      if (muted) return
      attachAnalyser()
      playSynth({
        kind: pad.kind,
        freq: pad.kind === "tick" ? 4200 : pad.kind === "thump" ? 160 : pitchHz,
        dur: pad.kind === "bowl" ? 1.1 : 0.4,
        level: 0.22,
        bright: 0.65,
        pan: originPan,
      })
      onSource({ label: pad.label, detail: "Sound Pad", mode: "synth" })
    },
    [muted, originPan, pitchHz, onSource],
  )

  // Keyboard shortcuts (1-6, Q-Y) when Sound Pads tab is open
  React.useEffect(() => {
    if (tab !== "matrix") return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      const tag = document.activeElement?.tagName ?? ""
      if (/INPUT|TEXTAREA|SELECT/.test(tag)) return
      const key = e.key.toUpperCase()
      const hit = SOUND_PADS.find((p) => p.shortcut === key)
      if (hit) triggerPad(hit)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [tab, triggerPad])

  const auditionLane = (lane: SeqLane) => {
    setBeatTone(lane.tone)
    setBeatFlash(true)
    clearTimeout(beatFlashT.current)
    beatFlashT.current = setTimeout(() => setBeatFlash(false), 180)
    if (muted) return
    attachAnalyser()
    playSynth({
      kind: lane.kind,
      freq: lane.freq,
      dur: lane.dur,
      level: lane.level,
      pan: originPan,
    })
    onSource({ label: lane.label, detail: "Beat Loop", mode: "synth" })
  }

  return (
    <Card className="p-4">
      <Tabs value={tab} onValueChange={(v) => setTab(v as "xy" | "matrix" | "seq")} className="gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold tracking-tight">Control Pad</h2>
          <TabsList>
            <TabsTrigger value="xy">Touch Pad</TabsTrigger>
            <TabsTrigger value="matrix">Sound Pads</TabsTrigger>
            <TabsTrigger value="seq">Beat Loop</TabsTrigger>
          </TabsList>
        </div>

        {/* 1. Touch Pad */}
        <TabsContent value="xy" className="grid gap-2.5">
          <div className="flex flex-wrap gap-1">
            {TOUCH_VOICES.map((v) => (
              <Button
                key={v.kind}
                size="sm"
                variant={voice === v.kind ? "default" : "outline"}
                onClick={() => setVoice(v.kind)}
              >
                {v.label}
              </Button>
            ))}
          </div>

          <div
            ref={padRef}
            role="application"
            aria-label="Touch pad — drag to play"
            className="relative h-40 w-full cursor-crosshair touch-none select-none overflow-hidden rounded-lg border border-border/80 bg-background/50"
            onPointerDown={(e) => {
              dragging.current = true
              e.currentTarget.setPointerCapture(e.pointerId)
              triggerTouch(e.clientX, e.clientY, true)
            }}
            onPointerMove={(e) => {
              if (dragging.current) triggerTouch(e.clientX, e.clientY, false)
            }}
            onPointerUp={() => { dragging.current = false }}
            onPointerCancel={() => { dragging.current = false }}
          >
            <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-border/50" />
            <div aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 border-l border-dashed border-border/50" />

            <div
              aria-hidden
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${dot.x * 100}%`, top: `${(1 - dot.y) * 100}%` }}
            >
              <span className="block size-5 rounded-full border-2 border-primary bg-primary/25 shadow-[0_0_16px_var(--primary)]" />
            </div>

            <div className="pointer-events-none absolute bottom-2 left-3 text-[11px] text-muted-foreground">
              Drag to play · Left–right: pitch · Up–down: tone
            </div>
          </div>
        </TabsContent>

        {/* 2. Sound Pads (6x2 tactile pads with SoundGlow) */}
        <TabsContent value="matrix" className="grid gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">
              Tap a pad or press <Kbd>1</Kbd>–<Kbd>6</Kbd> / <Kbd>Q</Kbd>–<Kbd>Y</Kbd>
            </span>
            <Tabs value={pitchLevel} onValueChange={setPitchLevel}>
              <TabsList>
                {PITCH_LEVELS.map((p) => (
                  <TabsTrigger key={p.value} value={p.value}>
                    {p.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {SOUND_PADS.map((p) => {
              const Icon = p.icon
              return (
                <SoundGlow key={p.kind} pulse={padPulses[p.kind] ?? 0} tone={p.tone}>
                  <button
                    type="button"
                    onPointerDown={() => triggerPad(p)}
                    className="relative flex h-24 w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[calc(var(--radius-xl)-1px)] border border-border/70 bg-transparent px-3 py-2 text-center transition outline-none hover:border-foreground/25 active:translate-y-[1px] focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Kbd className="absolute top-2 right-2 text-[10px] opacity-75 group-data-[lit=true]/glow:border-white/30 group-data-[lit=true]/glow:bg-black/60 group-data-[lit=true]/glow:text-white">
                      {p.shortcut}
                    </Kbd>
                    <Icon
                      className="size-4 text-muted-foreground transition-colors group-data-[lit=true]/glow:text-white group-data-[lit=true]/glow:drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]"
                      aria-hidden
                    />
                    <span className="relative block text-sm font-medium tracking-tight">
                      <span className="transition-opacity duration-500 ease-out group-data-[lit=true]/glow:opacity-0">{p.label}</span>
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-0 bg-[linear-gradient(95deg,color-mix(in_srgb,var(--tone-solid)_42%,#9ca3af)_0%,var(--tone-solid)_36%,color-mix(in_srgb,#fff_92%,var(--tone-solid))_64%,var(--tone-solid)_100%)] bg-clip-text text-transparent opacity-0 drop-shadow-[0_0_12px_color-mix(in_srgb,var(--tone-solid)_65%,transparent)] transition-opacity duration-500 ease-out group-data-[lit=true]/glow:opacity-100"
                      >
                        {p.label}
                      </span>
                    </span>
                  </button>
                </SoundGlow>
              )
            })}
          </div>
        </TabsContent>

        {/* 3. Beat Loop (with reactive VoiceOrb + glowing step grid) */}
        <TabsContent value="seq" className="grid gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div
                data-tone={beatTone}
                className="relative flex size-9 items-center justify-center rounded-full transition-shadow duration-200"
                style={
                  beatFlash || playingSeq
                    ? {
                        boxShadow: beatFlash
                          ? "0 0 22px 3px color-mix(in srgb, var(--tone-solid) 75%, transparent)"
                          : "0 0 12px 0px color-mix(in srgb, var(--tone-solid) 40%, transparent)",
                      }
                    : undefined
                }
              >
                <VoiceOrb
                  data-tone={beatTone}
                  size={32}
                  state={playingSeq ? "speaking" : "idle"}
                  level={beatFlash ? 0.85 : playingSeq ? 0.45 : 0}
                />
              </div>
              <Button size="sm" variant={playingSeq ? "secondary" : "default"} onClick={() => setPlayingSeq((p) => !p)}>
                {playingSeq ? <><Square className="size-3.5" />Stop</> : <><Play className="size-3.5" />Play</>}
              </Button>
              <Button size="sm" variant="outline" onClick={() => setGrid(SEQ_LANES.map(() => Array(8).fill(false)))}>
                <Trash2 className="size-3.5" />Clear
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-1">
              <span className="mr-1 text-xs text-muted-foreground">Presets:</span>
              {SEQ_PRESETS.map((pr) => (
                <Button
                  key={pr.name}
                  size="sm"
                  variant="ghost"
                  className="h-7 px-2.5 text-xs"
                  onClick={() => setGrid(pr.grid.map((r) => [...r]))}
                >
                  {pr.name}
                </Button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Speed</span>
              <div className="w-24 shrink-0">
                <Slider
                  aria-label="Beat speed"
                  min={80}
                  max={150}
                  step={2}
                  value={[bpm]}
                  onValueChange={(v) => setBpm(Array.isArray(v) ? v[0] : v)}
                />
              </div>
              <Badge variant="outline" className="font-mono text-xs tabular-nums">{bpm}</Badge>
            </div>
          </div>

          <div className="grid gap-1.5 rounded-xl border border-border/70 bg-background/40 p-3">
            {/* Beat number header */}
            <div className="grid grid-cols-[5.5rem_1fr] items-center gap-2.5 pb-0.5">
              <span className="text-[11px] font-medium text-muted-foreground">Sound</span>
              <div className="grid grid-cols-8 gap-1.5 text-center font-mono text-[10px] text-muted-foreground">
                {Array.from({ length: 8 }, (_, col) => {
                  const current = playingSeq && step === col
                  return (
                    <span
                      key={col}
                      className={current ? "font-semibold text-primary" : col === 4 ? "border-l border-border/60" : undefined}
                    >
                      {col + 1}
                    </span>
                  )
                })}
              </div>
            </div>

            {SEQ_LANES.map((lane, row) => {
              const Icon = lane.icon
              return (
                <div key={lane.label} className="grid grid-cols-[5.5rem_1fr] items-center gap-2.5">
                  <button
                    type="button"
                    data-tone={lane.tone}
                    onClick={() => auditionLane(lane)}
                    className="flex cursor-pointer items-center gap-1.5 rounded-md px-1.5 py-1 text-left text-xs text-muted-foreground transition hover:bg-accent/60 hover:text-foreground"
                  >
                    <span className="size-2 shrink-0 rounded-full bg-[var(--tone-solid)]" aria-hidden />
                    <Icon className="size-3.5 shrink-0" aria-hidden />
                    <span className="truncate font-medium">{lane.label}</span>
                  </button>
                  <div className="grid grid-cols-8 gap-1.5">
                    {grid[row].map((on, col) => {
                      const current = playingSeq && step === col
                      return (
                        <button
                          key={col}
                          type="button"
                          data-tone={lane.tone}
                          aria-label={`${lane.label} step ${col + 1}`}
                          aria-pressed={on}
                          onClick={() =>
                            setGrid((prev) => prev.map((r, ri) => (ri === row ? r.map((c, ci) => (ci === col ? !c : c)) : r)))
                          }
                          style={
                            on && current
                              ? {
                                  boxShadow:
                                    "0 0 20px 2px var(--tone-solid), inset 0 0 10px rgba(255,255,255,0.7)",
                                }
                              : on
                                ? {
                                    boxShadow:
                                      "0 0 10px -2px color-mix(in srgb, var(--tone-solid) 55%, transparent)",
                                  }
                                : undefined
                          }
                          className={`h-9 cursor-pointer rounded-lg border transition-all duration-150 ${
                            on && current
                              ? "scale-[1.03] border-white/80 bg-[var(--tone-solid)]"
                              : on
                                ? "border-[color-mix(in_srgb,var(--tone-solid)_75%,#fff)] bg-[color-mix(in_srgb,var(--tone-solid)_78%,transparent)]"
                                : current
                                  ? "border-foreground/25 bg-accent/55"
                                  : "border-border/70 bg-background/50 hover:border-foreground/30 hover:bg-accent/40"
                          }`}
                        />
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </TabsContent>
      </Tabs>
    </Card>
  )
}
