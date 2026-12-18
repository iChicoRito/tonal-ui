import Link from "next/link"
import { ArrowUpRight, Bell, Dices, Headphones, Layers, Music, SlidersHorizontal, Volume2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

const HOW = [
  [Bell, "Real-material resonance", "Marimba, wood, glass, and bell tones are shaped from natural overtones that fade smoothly."],
  [Layers, "Physical layering", "Combining a soft low thump, a subtle click, and a clear tone makes interactions feel tangible."],
  [Music, "Musical intervals", "Success rises a fifth, errors step down, and chords stay in key so feedback feels intuitive."],
  [Dices, "Natural variation", "Tiny pitch and timing shifts on each play keep repeated clicks from sounding robotic."],
  [Headphones, "3D spatial depth", "Sounds spread naturally around your head on headphones while low tones stay centered."],
  [SlidersHorizontal, "Consistent mastering", "Warmth, subtle room echo, and smooth limiting keep every sound cohesive."],
  [Volume2, "Balanced loudness", "Every sound is level-matched so nothing ever startles or disappears."],
] as const

export function HowItWorks() {
  return (
    <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:items-start">
        <div className="lg:sticky lg:top-24">
          <h2 className="font-heading text-3xl font-semibold tracking-tight">
            How the sounds are made
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Every sound is built from live recipes instead of heavy audio files — staying light, instant, and natural on every click.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-5"
            render={<Link href="/playground" />}
            nativeButton={false}
          >
            Try the Playground
            <ArrowUpRight className="size-3.5" aria-hidden />
          </Button>
        </div>

        <Card className="gap-0 divide-y divide-border/60 overflow-hidden p-0">
          {HOW.map(([Icon, title, desc]) => (
            <div
              key={title}
              className="grid grid-cols-[1.25rem_minmax(0,1fr)] items-start gap-4 px-5 py-4 sm:px-6"
            >
              <Icon className="mt-0.5 size-4 text-muted-foreground" aria-hidden />
              <div>
                <h3 className="text-sm font-medium text-foreground">{title}</h3>
                <p className="mt-0.5 text-sm text-muted-foreground">{desc}</p>
              </div>
            </div>
          ))}
        </Card>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-7 text-sm text-muted-foreground">
        <span>tonal/ui · Crisp UI sounds for modern products</span>
        <div className="flex flex-wrap items-center gap-4">
          <span>3,000 sounds across 60 categories · 150 free, 2,850 premium</span>
          <span className="flex items-center gap-3">
            <Link href="/legal/terms" className="underline-offset-4 hover:text-foreground hover:underline">
              Terms
            </Link>
            <Link href="/legal/privacy" className="underline-offset-4 hover:text-foreground hover:underline">
              Privacy Policy
            </Link>
          </span>
        </div>
      </div>
    </footer>
  )
}
