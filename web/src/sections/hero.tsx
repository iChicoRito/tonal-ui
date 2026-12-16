"use client"

import * as React from "react"
import Link from "next/link"
import { Headphones, Play } from "lucide-react"

import type { Now } from "@/components/sound-provider"
import { PixelBurst } from "@/components/sound-glow"
import { useSimulatedLevels } from "@/components/ui/audio-waveform"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { VoiceOrb } from "@/components/ui/voice-orb"
import { ALL, BY_KEY, catTone } from "@/lib/catalog"

const TRY = ["cta.purchase", "notification.message", "feedback.success", "system.boot", "switch2.holy-panda-key"]
const ONE_SHOTS = ALL.filter((s) => !s.loop)
const ANTICIPATION_MS = 95 // brief pull-in before impact burst + sound
const ORB_LIT_MS = 1200
const ORB_FADE_MS = 900

const orbImpactCss = `
@keyframes hero-orb-impact {
  0% { transform: scale(1); }
  18% { transform: scale(0.84); }
  42% { transform: scale(1.13); }
  66% { transform: scale(0.97); }
  84% { transform: scale(1.02); }
  100% { transform: scale(1); }
}
@keyframes hero-orb-shockwave {
  0% { transform: scale(0.88); opacity: 0.95; }
  100% { transform: scale(1.78); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .hero-orb-anim, .hero-orb-wave { animation: none !important; }
}
`

export function Hero({ play, now, playing }: { play: (k: string) => void; now: Now; playing: boolean }) {
  const tone = now ? catTone(BY_KEY.get(now.key)?.cat ?? "") : "iris"
  const [clickSeq, setClickSeq] = React.useState(0)
  const [orbPulse, setOrbPulse] = React.useState(0)
  const [orbPhase, setOrbPhase] = React.useState<"off" | "charging" | "on" | "fading">("off")
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([])
  React.useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const active = playing || orbPhase === "on"
  const levels = useSimulatedLevels(active, 8)
  const level = levels.reduce((a, b) => a + b, 0) / levels.length
  const lit = orbPhase === "on" || orbPhase === "fading"
  const op = orbPhase === "on" ? 1 : 0
  const fade = { opacity: op, transition: `opacity ${orbPhase === "on" ? 70 : ORB_FADE_MS}ms ease-out` }
  const k = orbPhase === "on" ? Math.min(1, 0.92 + level * 0.25) : 0.92

  const playRandom = () => {
    if (!ONE_SHOTS.length) return
    let pick = ONE_SHOTS[(Math.random() * ONE_SHOTS.length) | 0]
    if (pick.key === now?.key && ONE_SHOTS.length > 1) {
      pick = ONE_SHOTS[(ONE_SHOTS.indexOf(pick) + 1) % ONE_SHOTS.length]
    }
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    const delay = reduce ? 0 : ANTICIPATION_MS
    timers.current.forEach(clearTimeout)
    setClickSeq((n) => n + 1)

    const triggerImpact = () => {
      play(pick.key)
      setOrbPulse((n) => n + 1)
      setOrbPhase("on")
      timers.current = [
        setTimeout(() => setOrbPhase("fading"), ORB_LIT_MS),
        setTimeout(() => setOrbPhase("off"), ORB_LIT_MS + ORB_FADE_MS),
      ]
    }

    if (delay === 0) {
      triggerImpact()
    } else {
      setOrbPhase("charging")
      timers.current = [setTimeout(triggerImpact, delay)]
    }
  }

  return (
    <section id="top" className="relative isolate mx-auto flex max-w-3xl flex-col items-center px-4 pt-16 pb-12 text-center sm:pt-24">
      <style href="hero-orb-impact" precedence="default">{orbImpactCss}</style>
      {/* Hero-wide pixel ripple spreading out from the orb with smooth faded edges */}
      {lit && (
        <div
          data-tone={tone}
          aria-hidden
          className="pointer-events-none absolute inset-y-0 -inset-x-4 -z-10 sm:-inset-x-24"
          style={fade}
        >
          <PixelBurst
            active={orbPhase === "on"}
            pulse={orbPulse}
            gap={10}
            origin={[0.5, 0.72]}
            ripple={0.38}
            duration={1350}
            className="opacity-70 [mask-image:radial-gradient(ellipse_closest-side_at_50%_58%,#000_0%,rgba(0,0,0,0.85)_36%,rgba(0,0,0,0.32)_68%,transparent_100%)]"
          />
        </div>
      )}
      <Badge variant="outline" className="mb-6 gap-1.5"><Headphones />Best with headphones</Badge>
      <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">Your UI looks great. Sound better.</h1>
      <p className="mt-4 max-w-xl text-lg text-pretty text-muted-foreground">
        3,000 crisp, ready-to-use UI sounds across 60 categories, from delicate taps and notifications to keyboards and ambient loops. Built-in 3D spatial audio and natural variation included.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        <Button size="lg" render={<Link href="/sounds" />} nativeButton={false}><Play />Browse sounds</Button>
        <Button size="lg" variant="outline" render={<Link href="/docs" />} nativeButton={false}>Use it in your app</Button>
      </div>
      <div data-tone={tone} className="relative isolate mt-14 grid place-items-center">
        {lit && (
          <div aria-hidden className="pointer-events-none absolute -inset-16 -z-10" style={fade}>
            {/* Wide intense neon aura */}
            <div
              className="absolute inset-0 rounded-full blur-3xl saturate-[1.8]"
              style={{
                background: "radial-gradient(circle, var(--tone-solid) 0%, color-mix(in oklab, var(--tone-solid) 55%, transparent) 44%, transparent 74%)",
                opacity: 0.9 * k,
                transform: `scale(${0.95 + level * 0.18})`,
              }}
            />
          </div>
        )}

        {/* Expanding impact shockwave ring fired at peak release */}
        {orbPulse > 0 && lit && (
          <span
            key={orbPulse}
            aria-hidden
            className="hero-orb-wave pointer-events-none absolute inset-0 -z-10 rounded-full"
            style={{
              border: "2px solid color-mix(in srgb, #fff 78%, var(--tone-solid))",
              boxShadow: "0 0 18px 2px var(--tone-solid), inset 0 0 12px 1px color-mix(in srgb, #fff 60%, var(--tone-solid))",
              animation: "hero-orb-shockwave 520ms cubic-bezier(0.16, 1, 0.3, 1) forwards",
            }}
          />
        )}

        <button
          type="button"
          onClick={playRandom}
          aria-label="Play a random sound"
          title="Click for a random sound"
          className="group relative cursor-pointer rounded-full outline-none transition-transform duration-150 ease-out hover:scale-[1.03] active:scale-[0.9] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
        >
          <span
            key={clickSeq}
            className="hero-orb-anim relative block rounded-full"
            style={clickSeq > 0 ? { animation: "hero-orb-impact 540ms cubic-bezier(0.22, 1, 0.36, 1)" } : undefined}
          >
            {/* Subtle inward charge glow during anticipation pull-in */}
            {orbPhase === "charging" && (
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 z-10 rounded-full"
                style={{
                  boxShadow: "inset 0 0 22px 6px #ffffffb0, 0 0 14px 2px color-mix(in srgb, #fff 55%, var(--tone-solid))",
                }}
              />
            )}
            {lit && (
              <>
                {/* Blazing white-hot inner halo */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute -inset-4 -z-10 rounded-full blur-xl"
                  style={{
                    ...fade,
                    background: "radial-gradient(circle, #fff 0%, color-mix(in srgb, #fff 60%, var(--tone-solid)) 48%, var(--tone-solid) 72%, transparent 100%)",
                    opacity: op * 0.95 * k,
                  }}
                />
                {/* Intense bright circular rim hugging the orb */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 z-10 rounded-full"
                  style={{
                    ...fade,
                    boxShadow:
                      "inset 0 0 18px 4px #ffffffcc, 0 0 0 2px color-mix(in srgb, #fff 88%, var(--tone-solid)), 0 0 24px 6px color-mix(in srgb, #fff 65%, var(--tone-solid)), 0 0 56px 14px var(--tone-solid)",
                  }}
                />
              </>
            )}
            <VoiceOrb
              data-tone={tone}
              size={150}
              state={active ? "speaking" : "idle"}
              level={active ? 0.55 + level * 0.45 : 0}
              role="presentation"
              aria-label={undefined}
            />
          </span>
        </button>
      </div>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
        <span className="mr-1 text-sm text-muted-foreground">Try:</span>
        {TRY.map((k) => (
          <Button key={k} variant="secondary" size="sm" onClick={() => play(k)}>{BY_KEY.get(k)?.name}</Button>
        ))}
      </div>
    </section>
  )
}
