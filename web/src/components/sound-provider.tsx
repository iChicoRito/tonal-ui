"use client"

import * as React from "react"

import { toast } from "@/components/ui/toast"
import { attachAnalyser } from "@/lib/audio-analyser"
import { BY_KEY, CATS } from "@/lib/catalog"
import { playAny } from "@/lib/previews"
import { settings, switches, type Spatial } from "@/lib/ui-sounds"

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
  if (typeof window === "undefined") return p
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

export type Now = { key: string; n: number } | null

type SoundContextValue = {
  prefs: Prefs
  update: (p: Partial<Prefs>) => void
  now: Now
  dockNow: Now
  playing: boolean
  settingsOpen: boolean
  setSettingsOpen: React.Dispatch<React.SetStateAction<boolean>>
  play: (key: string, fire?: (k: string) => unknown, showDock?: boolean) => void
  playCard: (key: string, fire?: (k: string) => unknown) => void
  setMuted: (m: boolean) => void
}

const SoundContext = React.createContext<SoundContextValue | null>(null)

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setPrefs] = React.useState<Prefs>(DEF)
  const [hydrated, setHydrated] = React.useState(false)
  const [now, setNow] = React.useState<Now>(null)
  const [dockNow, setDockNow] = React.useState<Now>(null)
  const [playing, setPlaying] = React.useState(false)
  const [settingsOpen, setSettingsOpen] = React.useState(false)
  const playT = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  const update = React.useCallback((p: Partial<Prefs>) => setPrefs((o) => ({ ...o, ...p })), [])

  React.useEffect(() => {
    setPrefs(load())
    setHydrated(true)
  }, [])

  React.useEffect(() => {
    const { cur: _c, favs: _f, hover: _h, kbSw: _k, material: _m, ...engine } = prefs
    Object.assign(settings, engine)
    document.documentElement.dataset.material = prefs.material
    if (!hydrated) return
    try { localStorage.setItem(KEY, JSON.stringify(prefs)) } catch { /* storage full or blocked */ }
  }, [prefs, hydrated])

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

  const setMuted = React.useCallback((m: boolean) => {
    update({ muted: m })
    settings.muted = m
    toast.add({ title: m ? "All sounds muted" : "Sounds on" })
  }, [update])

  const value = React.useMemo<SoundContextValue>(
    () => ({ prefs, update, now, dockNow, playing, settingsOpen, setSettingsOpen, play, playCard, setMuted }),
    [prefs, update, now, dockNow, playing, settingsOpen, play, playCard, setMuted],
  )

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>
}

export function useSound() {
  const ctx = React.useContext(SoundContext)
  if (!ctx) throw new Error("useSound must be used inside SoundProvider")
  return ctx
}
