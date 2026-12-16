"use client"

import * as React from "react"
import Link from "next/link"
import { AudioLines, Briefcase, Code, Crown, Gem, InfinityIcon, Keyboard, Music, RefreshCw, SlidersHorizontal, TextCursorInput, User, Users, Zap, type LucideIcon } from "lucide-react"

import { PixelBurst } from "@/components/sound-glow"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/components/ui/toast"

type Tier = {
  id: "free" | "premium" | "ultra"
  name: string
  icon: LucideIcon
  badge?: string
  price: string
  note: string
  blurb: string
  sounds: string
  scope: string
  includes: string
  features: [LucideIcon, string][]
  cta: string
}

const TIERS: Tier[] = [
  {
    id: "free",
    name: "Free",
    icon: Music,
    price: "$0",
    note: "forever",
    blurb: "Try tonal sounds in a side project.",
    sounds: "150 sounds",
    scope: "Hand-picked from 57 categories",
    includes: "What's included",
    features: [[Code, "playSound snippets for free code sounds"], [SlidersHorizontal, "Full Playground"], [User, "Personal use"]],
    cta: "Browse free sounds",
  },
  {
    id: "premium",
    name: "Premium",
    icon: Crown,
    badge: "Most popular",
    price: "$15",
    note: "per year",
    blurb: "The core UI library, renewed yearly.",
    sounds: "1,850 sounds",
    scope: "The core UI sounds, no keyboard packs",
    includes: "Everything in Free, plus",
    features: [[Code, "Code for every sound"], [Briefcase, "Commercial use in 1 product"], [RefreshCw, "Updates while subscribed"]],
    cta: "Get Premium",
  },
  {
    id: "ultra",
    name: "Ultra",
    icon: Gem,
    price: "$39.99",
    note: "lifetime",
    blurb: "Pay once, own every sound, keyboards included.",
    sounds: "3,000 sounds",
    scope: "All 60 categories, incl. 150 keyboard sounds",
    includes: "Everything in Premium, plus",
    features: [[Keyboard, "3 keyboard switch packs"], [TextCursorInput, "Typing pad"], [InfinityIcon, "Unlimited commercial projects"], [Users, "Team seats (up to 5)"], [Zap, "Early access and priority requests"]],
    cta: "Get Ultra",
  },
]

// Fixed positions from the index (not random) so the dots stay put between renders.
function Particles() {
  return (
    <span aria-hidden className="tier-particles">
      {Array.from({ length: 16 }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 37 + 7) % 100}%`,
            animationDuration: `${5 + (i % 4) * 1.5}s`,
            animationDelay: `${-((i * 1.3) % 8)}s`,
            width: 2 + (i % 2),
            height: 2 + (i % 2),
          }}
        />
      ))}
    </span>
  )
}

// No backend yet: paid plans cannot check out.
const soon = () => toast.add({ title: "Checkout opens at launch" })

const FLASH_MS = 1200

// One card. [data-tier] picks its look; the looks are separate layers that cross-fade (see index.css).
export function Pricing() {
  const [tier, setTier] = React.useState<Tier["id"]>("premium")
  const t = TIERS.find((x) => x.id === tier) ?? TIERS[1]

  // Ultra: the click effect from the sound cards (pixel shimmer + glow) lights up, then fades.
  const [pulse, setPulse] = React.useState(0)
  const [flash, setFlash] = React.useState(false)
  const flashT = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(flashT.current), [])
  const fire = () => {
    setPulse((p) => p + 1)
    setFlash(true)
    clearTimeout(flashT.current)
    flashT.current = setTimeout(() => setFlash(false), FLASH_MS)
  }
  const pick = (v: Tier["id"]) => {
    setTier(v)
    if (v === "ultra") fire()
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-16 sm:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">Start free. Upgrade when you need more.</h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          150 sounds are free. Premium is $15 a year for 1,850 sounds. Ultra is a $39.99 one-time payment for all 3,000 with the keyboard packs and team seats.
        </p>
      </div>

      <div data-tier={tier} className="pc relative isolate mt-12 rounded-2xl" onPointerEnter={() => tier === "ultra" && fire()}>
        <span aria-hidden className="pc-layer pc-gold-glow" />
        <span aria-hidden className="pc-layer pc-mythic-glow" />
        <span aria-hidden className="pc-layer pc-free" />
        <span aria-hidden className="pc-layer pc-gold" />
        <span aria-hidden className="pc-layer pc-mythic" />
        <span aria-hidden data-on={flash} className="pc-flash" />
        <Particles />
        <div aria-hidden data-tone="iris" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] opacity-40">
          <PixelBurst active={tier === "ultra"} pulse={pulse} />
        </div>

        <Tabs value={tier} onValueChange={(v) => pick(v as Tier["id"])} className="relative grid gap-0 p-2 md:min-h-96 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="pc-panel flex flex-col rounded-xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
            <TabsList>
              {TIERS.map((x) => (
                <TabsTrigger key={x.id} value={x.id} className="px-3">
                  <x.icon aria-hidden />
                  {x.name}
                </TabsTrigger>
              ))}
            </TabsList>
            {t.badge && <span key={t.id} className="pc-badge rounded-full px-2.5 py-1 text-xs font-medium animate-in fade-in duration-500">{t.badge}</span>}
            </div>
            {TIERS.map((x) => (
              <TabsContent key={x.id} value={x.id} className="mt-8 flex flex-1 flex-col animate-in duration-500 fade-in slide-in-from-bottom-1">
                <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="pc-price font-heading text-6xl font-semibold tracking-tight sm:text-7xl">{x.price}</span>
                  <span className="pc-muted text-base">{x.note}</span>
                </p>
                <p className="pc-muted mt-4 mb-8 text-base">{x.blurb}</p>
                {x.id === "free" ? (
                  <Button size="lg" className="pc-cta mt-auto h-12 rounded-full px-8 font-semibold sm:self-start" render={<Link href="/sounds" />} nativeButton={false}>
                    {x.cta}
                  </Button>
                ) : (
                  <Button size="lg" onClick={soon} className="pc-cta mt-auto h-12 rounded-full px-8 font-semibold sm:self-start">
                    {x.cta}
                  </Button>
                )}
              </TabsContent>
            ))}
          </div>

          <div key={t.id} className="flex flex-col p-6 animate-in duration-500 fade-in slide-in-from-bottom-1 sm:p-8">
            <p className="flex items-center gap-2.5 text-2xl font-semibold tracking-tight">
              <AudioLines className="pc-accent size-5" aria-hidden />
              {t.sounds}
            </p>
            <p className="pc-muted mt-1 text-sm">{t.scope}</p>
            <p className="pc-name mt-8 text-sm font-medium">{t.includes}</p>
            <ul className="mt-4 flex flex-col gap-3.5 text-base">
              {t.features.map(([Icon, f]) => (
                <li key={f} className="flex items-start gap-3">
                  <Icon className="pc-accent mt-0.5 size-5 shrink-0" aria-hidden />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </Tabs>
      </div>
    </section>
  )
}
