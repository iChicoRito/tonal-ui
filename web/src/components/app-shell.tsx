"use client"

import * as React from "react"
import { usePathname } from "next/navigation"

import Grainient, { type GrainientProps } from "@/components/Grainient"
import { useSound, type Material } from "@/components/sound-provider"
import { Toaster } from "@/components/ui/toast"
import { Header } from "@/sections/header"
import { Footer } from "@/sections/how"
import { MiniPlayer } from "@/sections/mini-player"
import { SettingsSheet } from "@/sections/settings-sheet"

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

type Page = "home" | "sounds" | "playground" | "docs" | "pricing" | "login" | "register" | "legal"

function pageFromPath(pathname: string): Page {
  const path = pathname.replace(/\/+$/, "") || "/"
  if (path === "/docs" || path.startsWith("/docs/")) return "docs"
  if (path === "/playground") return "playground"
  if (path === "/sounds") return "sounds"
  if (path === "/pricing") return "pricing"
  if (path === "/login") return "login"
  if (path === "/register") return "register"
  if (path === "/legal" || path.startsWith("/legal/")) return "legal"
  return "home"
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const page = pageFromPath(pathname)
  const { prefs, update, dockNow, playing, settingsOpen, setSettingsOpen, play, playCard, setMuted } = useSound()

  return (
    <Toaster>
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
        <main className="flex-1">{children}</main>
        <Footer />
        {page !== "playground" && (
          <MiniPlayer now={dockNow} playing={playing} play={playCard} onAdjust={() => setSettingsOpen(true)} />
        )}
        <SettingsSheet open={settingsOpen} onOpenChange={setSettingsOpen} prefs={prefs} update={update} setMuted={setMuted} play={play} />
      </div>
    </Toaster>
  )
}
