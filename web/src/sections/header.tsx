import { ChevronDown } from "lucide-react"

import type { Material } from "@/App"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { VoiceOrb } from "@/components/ui/voice-orb"
import { cn } from "@/lib/utils"

const MATERIALS: { value: Material; label: string; note: string; swatch: string }[] = [
  { value: "solid", label: "Normal", note: "Opaque and color-led", swatch: "bg-[var(--primary)]" },
  { value: "glass", label: "Glass", note: "Thick, smoky glass", swatch: "bg-[linear-gradient(135deg,oklch(1_0_0/70%),oklch(0.6_0.02_265/40%))]" },
  { value: "frost", label: "Frost", note: "Clear glass, vivid light", swatch: "bg-[linear-gradient(135deg,oklch(0.8_0.15_200/80%),oklch(0.75_0.17_330/70%))]" },
  { value: "aurora", label: "Aurora", note: "Frost over moving light", swatch: "bg-[conic-gradient(from_0deg,oklch(0.72_0.17_265),oklch(0.8_0.14_200),oklch(0.78_0.15_340),oklch(0.72_0.17_265))]" },
]

const HEADER_SURFACE: Record<Material, string> = {
  solid: "border-border/60 bg-background/80 backdrop-blur",
  glass: "border-white/10 bg-white/[0.04] backdrop-blur-xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]",
  frost: "border-white/15 bg-white/[0.07] backdrop-blur-2xl backdrop-saturate-180 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]",
  aurora: "border-white/15 bg-white/[0.06] backdrop-blur-2xl backdrop-saturate-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_4px_24px_-8px_rgba(79,107,255,0.25)]",
}

export function Header({
  material,
  onMaterial,
  playing,
  page,
}: {
  material: Material
  onMaterial: (m: Material) => void
  playing: boolean
  page: "home" | "sounds" | "playground" | "docs"
}) {
  const current = MATERIALS.find((m) => m.value === material) ?? MATERIALS[0]

  return (
    <header className={cn("sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-300", HEADER_SURFACE[material])}>
      <div className={`flex h-14 items-center gap-4 px-4 ${page === "docs" || page === "sounds" ? "lg:px-6" : "mx-auto max-w-6xl"}`}>
        <a href="/" className="flex items-center gap-2 font-semibold">
          <VoiceOrb size={22} state={playing ? "speaking" : "idle"} />
          tonal/ui
        </a>
        <nav className="ml-auto flex items-center gap-1 text-sm">
          <Button variant={page === "sounds" ? "secondary" : "ghost"} size="sm" render={<a href="/sounds" aria-current={page === "sounds" ? "page" : undefined} />} nativeButton={false}>Sounds</Button>
          <Button variant={page === "playground" ? "secondary" : "ghost"} size="sm" render={<a href="/playground" aria-current={page === "playground" ? "page" : undefined} />} nativeButton={false}>Playground</Button>
          <Button variant={page === "docs" ? "secondary" : "ghost"} size="sm" render={<a href="/docs" aria-current={page === "docs" ? "page" : undefined} />} nativeButton={false}>Docs</Button>
          <Button variant="ghost" size="sm" className="max-sm:hidden" render={<a href="/#how" />} nativeButton={false}>How it works</Button>
        </nav>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="ghost" size="sm" className="h-8 gap-1.5 px-2.5 text-[13px] font-medium" />}
            aria-label={`Finish: ${current.label}`}
          >
            <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full ring-1 ring-black/10", current.swatch)} />
            {current.label}
            <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="text-xs text-muted-foreground">Finish</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={material} onValueChange={(v) => onMaterial(v as Material)}>
                {MATERIALS.map((m) => (
                  <DropdownMenuRadioItem key={m.value} value={m.value} className="gap-2.5 py-1.5">
                    <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full ring-1 ring-black/10", m.swatch)} />
                    <span className="flex flex-col">
                      <span>{m.label}</span>
                      <span className="text-xs text-muted-foreground">{m.note}</span>
                    </span>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
