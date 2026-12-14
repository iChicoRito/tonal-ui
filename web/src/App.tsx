import * as React from "react"

import Grainient, { type GrainientProps } from "@/components/Grainient"
import { toast } from "@/components/ui/toast"
import { attachAnalyser } from "@/lib/audio-analyser"
import { BY_KEY, CATS } from "@/lib/catalog"
import { playAny } from "@/lib/previews"
import { settings, switches, type Spatial } from "@/lib/ui-sounds"
import { Header } from "@/sections/header"
import { Hero } from "@/sections/hero"
import { HowItWorks, Footer } from "@/sections/how"
import { currentDoc, Docs } from "@/sections/docs"
import { Library, SoundShowcase } from "@/sections/library"
import { MiniPlayer } from "@/sections/mini-player"
import { Playground } from "@/sections/playground"
import { Pricing } from "@/sections/pricing"
import { SettingsSheet } from "@/sections/settings-sheet"

export type Material = "solid" | "glass" | "frost" | "aurora"
export type Prefs = {
  volume: number; pitch: number; randomPitch: boolean; variation: number; humanize: boolean
  spatial: Spatial; width: number; space: number; muted: boolean
  cur: string; favs: string[]; hover: boolean; kbSw: string; material: Material
}
export const DEF: Prefs = {
  volume: 0.8, pitch: 1, randomPitch: true, variation: 0.04, humanize: true, spatial: "3d", width: 0.7, space: 0.5, muted: false,
  cur: "cta", favs: [], hover: false, kbSw: "holy-panda", material: "solid",
}
const KEY = "tonal-ui-settings"

// Stored values are untrusted: keep only known keys with the right type.
function load(): Prefs {
  const p = { ...DEF }
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || "null")
    if (!o || typeof o !== "object") return p
    for (const k of ["volume", "pitch", "randomPitch", "variation", "humanize", "spatial", "width", "space", "muted", "hover"] as const)
      if (k in o && typeof o[k] === typeof DEF[k]) (p as Record<string, unknown>)[k] = o[k]
    if (!["off", "stereo", "3d"].includes(p.spatial)) p.spatial = DEF.spatial
    if (o.cur === "fav" || CATS.some(([c]) => c === o.cur)) p.cur = o.cur
    if (Array.isArray(o.favs)) p.favs = o.favs.filter((k: unknown) => typeof k === "string" && BY_KEY.has(k))
    if (switches.some((s) => s.id === o.kbSw)) p.kbSw = o.kbSw
    // Finish picker removed: everyone gets "solid" (Normal), even if an older visit saved another finish.
  } catch { /* corrupt storage: use defaults */ }
  return p
}

const FINISH_GRAINIENT: Record<Material, Omit<GrainientProps, "lightMode" | "className">> = {
  solid: {
    colors: ["#000000", "#05070e", "#0a0d1a", "#111629"],
    type: "radial",
    speed: 0.2,
    flow: 0.15,
    grainAmount: 0.04,
    softness: 0.95,
  },
  glass: {
    colors: ["#1e293b", "#334155", "#0f172a", "#4f6bff"],
    type: "radial",
    speed: 0.35,
    flow: 0.3,
    grainAmount: 0.08,
    softness: 0.9,
  },
  frost: {
    colors: ["#2445e6", "#38bdf8", "#a78bfa", "#34d399"],
    type: "linear",
    angle: 135,
    speed: 0.55,
    flow: 0.5,
    grainAmount: 0.06,
    softness: 0.85,
  },
  aurora: {
    colors: ["#4f6bff", "#06b6d4", "#ec4899", "#8b5cf6"],
    type: "radial",
    speed: 1.0,
    flow: 0.85,
    grainAmount: 0.07,
    softness: 0.95,
  },
}

export type Now = { key: string; n: number } | null

type Page = "home" | "sounds" | "playground" | "docs" | "pricing"
// shortcut: path check instead of a router, fine for a few pages; the host must serve index.html for /sounds, /docs, /docs/*, /playground, and /pricing.
const path = location.pathname.replace(/\/+$/, "")
const page: Page =
  path === "/docs" || path.startsWith("/docs/")
    ? "docs"
    : path === "/playground"
      ? "playground"
      : path === "/sounds"
        ? "sounds"
        : path === "/pricing"
          ? "pricing"
          : "home"
if (page === "docs") document.title = `${currentDoc().title} · Docs · Tonal UI sounds`
else if (page === "playground") document.title = "Playground · Tonal UI sounds"
else if (page === "sounds") document.title = "Sounds · Tonal UI sounds"
else if (page === "pricing") document.title = "Pricing · Tonal UI sounds"

export default function App() {
  const [prefs, setPrefs] = React.useState(load)
  const [now, setNow] = React.useState<Now>(null)
  const [dockNow, setDockNow] = React.useState<Now>(null)
  const [playing, setPlaying] = React.useState(false)
  const [settingsOpen, setSettingsOpen] = React.useState(false)
  const playT = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  const update = React.useCallback((p: Partial<Prefs>) => setPrefs((o) => ({ ...o, ...p })), [])

  React.useEffect(() => {
    const { cur: _c, favs: _f, hover: _h, kbSw: _k, material: _m, ...engine } = prefs
    Object.assign(settings, engine)
    document.documentElement.dataset.material = prefs.material
    try { localStorage.setItem(KEY, JSON.stringify(prefs)) } catch { /* storage full or blocked */ }
  }, [prefs])

  React.useEffect(() => () => clearTimeout(playT.current), [])

  // `fire` lets the library start a loop (startLoop) instead of a one-shot, with the same glow and mini player.
  const play = React.useCallback((key: string, fire: (k: string) => unknown = playAny, showDock = false) => {
    if (settings.muted) { toast.add({ title: "Sounds are muted", description: "Open Settings to unmute." }); return }
    if (fire(key) === null) return
    attachAnalyser()
    setNow((o) => ({ key, n: (o?.n ?? 0) + 1 }))
    if (showDock) setDockNow((o) => ({ key, n: (o?.n ?? 0) + 1 }))
    setPlaying(true)
    clearTimeout(playT.current)
    playT.current = setTimeout(() => setPlaying(false), 900)
  }, [])
  const playCard = React.useCallback((key: string, fire?: (k: string) => unknown) => play(key, fire, true), [play])

  const setMuted = (m: boolean) => {
    update({ muted: m })
    settings.muted = m
    toast.add({ title: m ? "All sounds muted" : "Sounds on" })
  }

  return (
    <div className={`relative isolate flex min-h-dvh flex-col bg-transparent ${page === "playground" || !dockNow ? "" : "pb-28"} text-foreground`}>
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <Grainient
          key={prefs.material}
          {...FINISH_GRAINIENT[prefs.material]}
          interactive={false}
          dpr={1} // sits under an 85% overlay: extra pixels on high-DPI screens are not visible
          className="size-full"
        />
        <div className="absolute inset-0 bg-background/85" />
      </div>
      <Header material={prefs.material} playing={playing} page={page} />
      {page === "docs" ? (
        <main className="flex-1"><Docs /></main>
      ) : page === "playground" ? (
        <main className="flex-1"><Playground prefs={prefs} update={update} play={play} now={now} setMuted={setMuted} /></main>
      ) : page === "pricing" ? (
        <main className="flex-1"><Pricing /></main>
      ) : page === "sounds" ? (
        <main className="flex-1"><Library prefs={prefs} update={update} play={playCard} now={now} /></main>
      ) : (
        <main className="flex-1">
          <Hero play={play} now={now} playing={playing} />
          <SoundShowcase prefs={prefs} update={update} play={playCard} now={now} />
          <HowItWorks />
        </main>
      )}
      <Footer />
      {page !== "playground" && (
        <MiniPlayer now={dockNow} playing={playing} play={playCard} onAdjust={() => setSettingsOpen(true)} />
      )}
      <SettingsSheet open={settingsOpen} onOpenChange={setSettingsOpen} prefs={prefs} update={update} setMuted={setMuted} play={play} />
    </div>
  )
}
