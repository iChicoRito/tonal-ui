"use client"

import * as React from "react"
import Link from "next/link"
import { Code, Crown, RotateCcw, SlidersHorizontal } from "lucide-react"

import type { Now } from "@/components/sound-provider"
import { AudioWaveform, useSimulatedLevels } from "@/components/ui/audio-waveform"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { CopySnippet } from "@/components/ui/copy-snippet"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { VoiceOrb } from "@/components/ui/voice-orb"
import { BY_KEY, catLabel, catTone, usageCode } from "@/lib/catalog"

const SPARKS = [
  "top-1 left-2 size-1 animate-pulse [animation-duration:1.8s]",
  "top-1.5 right-3 size-0.5 animate-ping [animation-duration:2.2s]",
  "bottom-1.5 left-5 size-0.5 animate-ping [animation-duration:2.6s] [animation-delay:0.6s]",
  "bottom-1 right-2 size-1 animate-pulse [animation-duration:2s] [animation-delay:0.4s]",
] as const

function PremiumBadge() {
  return (
    <Link href="/pricing" aria-label="Premium sound: see pricing" className="relative inline-flex h-9 cursor-pointer items-center overflow-hidden rounded-full p-px shadow-[0_0_18px_-4px_rgba(251,191,36,0.5)] outline-none transition hover:brightness-110 hover:shadow-[0_0_22px_-2px_rgba(251,191,36,0.65)] focus-visible:ring-2 focus-visible:ring-amber-300/70">
      {/* Animated rotating golden border */}
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 aspect-square w-[220%] -translate-x-1/2 -translate-y-1/2 animate-spin bg-[conic-gradient(from_0deg,transparent_0deg,#f59e0b_45deg,#fef08a_90deg,#f59e0b_135deg,transparent_180deg,transparent_360deg)] [animation-duration:3.2s]"
      />
      <span className="relative inline-flex h-full items-center gap-1.5 overflow-hidden rounded-full bg-gradient-to-b from-amber-950/90 via-neutral-950/95 to-amber-950/85 px-3.5 text-xs font-semibold tracking-wide text-amber-200">
        {SPARKS.map((cls, i) => (
          <span key={i} aria-hidden className={`pointer-events-none absolute rounded-full bg-amber-200/90 shadow-[0_0_6px_#fde047] ${cls}`} />
        ))}
        <Crown className="size-3.5 text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.8)]" aria-hidden />
        <span className="bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 bg-clip-text text-transparent">
          Premium
        </span>
      </span>
    </Link>
  )
}

/** Bottom dock: slides in after the first play, shows what played, and opens its code before copying (free sounds only). */
export function MiniPlayer({ now, playing, play, onAdjust }: { now: Now; playing: boolean; play: (k: string) => void; onAdjust: () => void }) {
  const [open, setOpen] = React.useState(false)
  const levels = useSimulatedLevels(playing, 24)
  const s = now ? BY_KEY.get(now.key) : undefined
  const tone = s ? catTone(s.cat) : "iris"

  const openCode = (o: boolean) => {
    setOpen(o)
  }

  return (
    <>
      <div
        aria-hidden={!s}
        inert={!s}
        className={`pointer-events-none fixed inset-x-0 bottom-5 z-30 flex justify-center px-3 transition duration-500 ease-out ${s ? "translate-y-0 opacity-100" : "translate-y-[140%] opacity-0"}`}
      >
        <div className="pointer-events-auto relative isolate w-full max-w-[680px]">
          {/* Soft local blur feathered right around the dock card only */}
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-x-6 -top-5 -bottom-5 -z-10 backdrop-blur-md"
            style={{
              maskImage: "radial-gradient(ellipse 68% 66% at 50% 58%, #000 0%, #000 42%, transparent 100%)",
              WebkitMaskImage: "radial-gradient(ellipse 68% 66% at 50% 58%, #000 0%, #000 42%, transparent 100%)",
              background: "radial-gradient(ellipse 68% 66% at 50% 58%, color-mix(in srgb, var(--background) 65%, transparent) 0%, transparent 100%)",
            }}
          />
          <Card className="w-full flex-row items-center gap-3.5 bg-card/75 px-3.5 py-3 shadow-2xl backdrop-blur-xl sm:gap-4">
            <VoiceOrb data-tone={tone} size={44} state={playing ? "speaking" : "idle"} level={playing ? 0.5 : 0} />
            <div className="min-w-0 flex-1">
              <div className="truncate font-medium">{s?.name}</div>
              <AudioWaveform levels={levels} height={18} className="mt-1.5 max-w-40 justify-start overflow-hidden text-primary" data-tone={tone} aria-hidden />
            </div>
            <Button variant="ghost" size="icon" aria-label="Play again" onClick={() => now && play(now.key)}><RotateCcw /></Button>
            <Button variant="ghost" className="max-sm:hidden" onClick={onAdjust}><SlidersHorizontal />Adjust</Button>
            {s?.premium
              ? <PremiumBadge />
              : <Button onClick={() => openCode(true)}><Code />Copy code</Button>}
          </Card>
        </div>
      </div>

      <Dialog open={open && !s?.premium} onOpenChange={openCode}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{s?.name}</DialogTitle>
            <DialogDescription>
              {s && <><Badge variant="secondary" className="mr-2">{catLabel(s.cat)}</Badge>{s.desc}. Use for: {s.use}.</>}
            </DialogDescription>
          </DialogHeader>
          {s && (
            <div className="grid min-w-0 gap-4">
              <CopySnippet code={usageCode(s.snippet ?? s.key)} label="example.tsx" />
              <CopySnippet code={`playSound("${s.snippet ?? s.key}")`} label="Sound key" />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
