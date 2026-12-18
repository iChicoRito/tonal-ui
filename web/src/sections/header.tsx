"use client"

import Link from "next/link"
import type { Material } from "@/components/sound-provider"
import { Button } from "@/components/ui/button"
import { VoiceOrb } from "@/components/ui/voice-orb"
import { cn } from "@/lib/utils"

const HEADER_SURFACE: Record<Material, string> = {
  solid: "border-border/60 bg-background/80 backdrop-blur",
  glass: "border-white/10 bg-white/[0.04] backdrop-blur-xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]",
  frost: "border-white/15 bg-white/[0.07] backdrop-blur-2xl backdrop-saturate-180 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]",
  aurora: "border-white/15 bg-white/[0.06] backdrop-blur-2xl backdrop-saturate-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_4px_24px_-8px_rgba(79,107,255,0.25)]",
}

export function Header({
  material,
  playing,
  page,
}: {
  material: Material
  playing: boolean
  page: "home" | "sounds" | "playground" | "docs" | "pricing" | "login" | "register" | "legal"
}) {
  return (
    <header className={cn("sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-300", HEADER_SURFACE[material])}>
      <div className={`flex h-14 items-center gap-4 px-4 ${page === "docs" || page === "sounds" ? "lg:px-6" : "mx-auto max-w-6xl"}`}>
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <VoiceOrb size={22} state={playing ? "speaking" : "idle"} />
          tonal/ui
        </Link>
        <nav className="ml-auto flex items-center gap-1 text-sm">
          <Button variant={page === "sounds" ? "secondary" : "ghost"} size="sm" render={<Link href="/sounds" aria-current={page === "sounds" ? "page" : undefined} />} nativeButton={false}>Sounds</Button>
          <Button variant={page === "playground" ? "secondary" : "ghost"} size="sm" render={<Link href="/playground" aria-current={page === "playground" ? "page" : undefined} />} nativeButton={false}>Playground</Button>
          <Button variant={page === "docs" ? "secondary" : "ghost"} size="sm" render={<Link href="/docs" aria-current={page === "docs" ? "page" : undefined} />} nativeButton={false}>Docs</Button>
          <Button variant={page === "pricing" ? "secondary" : "ghost"} size="sm" render={<Link href="/pricing" aria-current={page === "pricing" ? "page" : undefined} />} nativeButton={false}>Pricing</Button>
          <Button variant="ghost" size="sm" className="max-sm:hidden" render={<Link href="/#how" />} nativeButton={false}>How it works</Button>
          <span aria-hidden className="mx-1 h-4 w-px bg-border/60 max-sm:hidden" />
          <Button variant={page === "login" ? "secondary" : "ghost"} size="sm" render={<Link href="/login" aria-current={page === "login" ? "page" : undefined} />} nativeButton={false}>Log in</Button>
          <Button variant={page === "register" ? "secondary" : "outline"} size="sm" render={<Link href="/register" aria-current={page === "register" ? "page" : undefined} />} nativeButton={false}>Sign up</Button>
        </nav>
      </div>
    </header>
  )
}
