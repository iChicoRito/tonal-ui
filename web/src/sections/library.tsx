"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowUpRight, ChevronDown, Keyboard, ListMusic, PanelLeft, Search, Shuffle, Star, X } from "lucide-react"

import type { Now, Prefs } from "@/components/sound-provider"
import { SoundGlow } from "@/components/sound-glow"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupTextarea } from "@/components/ui/input-group"
import { Kbd } from "@/components/ui/kbd"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { toast } from "@/components/ui/toast"
import { ALL, BY_KEY, CATS, COUNT, GROUPS, catLabel, catTone, type Sound } from "@/lib/catalog"
import { startLoop } from "@/lib/previews"
import { playKey, stopAllLoops, stopLoop, switches, type KeyKind } from "@/lib/ui-sounds"

const LIMIT = 24
const SEARCH_MAX = 150 // 2,900 cards at once would be slow
const ROWS = ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"]

const galaxyCss = `
@keyframes galaxy-drift {
  0% { transform: translate(0, 0) scale(1); opacity: 0.25; }
  50% { transform: translate(var(--dx), var(--dy)) scale(1.35); opacity: 1; }
  100% { transform: translate(0, 0) scale(1); opacity: 0.25; }
}
@keyframes galaxy-swirl {
  0% { transform: translate(-50%, -50%) rotate(0deg) scale(1); }
  50% { transform: translate(-50%, -50%) rotate(180deg) scale(1.08); }
  100% { transform: translate(-50%, -50%) rotate(360deg) scale(1); }
}
@media (prefers-reduced-motion: reduce) {
  .galaxy-anim { animation: none !important; }
}
`

type Spark = { left: string; top: string; size: number; dx: string; dy: string; dur: string; delay: string; bright: boolean }
const makeSparks = (): Spark[] => {
  const n = 12 + Math.floor(Math.random() * 7) // 12 to 18 stars
  return Array.from({ length: n }, () => ({
    left: `${4 + Math.random() * 92}%`,
    top: `${6 + Math.random() * 88}%`,
    size: Math.random() < 0.22 ? 2.5 : Math.random() < 0.55 ? 1.5 : 1,
    dx: `${(Math.random() * 18 - 9).toFixed(1)}px`,
    dy: `${(Math.random() * 14 - 7).toFixed(1)}px`,
    dur: `${(0.7 + Math.random() * 1.1).toFixed(2)}s`,
    delay: `${(Math.random() * 0.9).toFixed(2)}s`,
    bright: Math.random() < 0.3,
  }))
}
// Keys on the left of the keyboard play on the left.
const panOf = (ch: string) => {
  ch = ch.toLowerCase()
  for (const r of ROWS) { const i = r.indexOf(ch); if (i >= 0) return ((i / (r.length - 1)) * 2 - 1) * 0.85 }
  return 0
}

type Props = { prefs: Prefs; update: (p: Partial<Prefs>) => void; play: (k: string, fire?: (k: string) => unknown) => void; now: Now }

// Search text for each sound, built once instead of on every keystroke.
const HAY = new Map(ALL.map((s) => [s, `${s.key} ${s.name} ${s.desc} ${catLabel(s.cat)} ${s.use}`.toLowerCase()]))

function pickRandom(count: number): Sound[] {
  const pool = [...ALL]
  const n = Math.min(count, pool.length)
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(Math.random() * (pool.length - i))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, n)
}

export function SoundShowcase({ prefs, update, play, now }: Props) {
  const [items, setItems] = React.useState<Sound[]>(() => ALL.slice(0, 20))
  const [loop, setLoop] = React.useState<{ key: string; id: number } | null>(null)
  const hovT = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const { favs } = prefs

  React.useEffect(() => () => { clearTimeout(hovT.current); stopAllLoops() }, [])

  const stopLoopNow = () => { if (loop) stopLoop(loop.id); setLoop(null) }
  const toggleLoop = (k: string) => {
    stopLoopNow()
    if (loop?.key === k) return
    let id: number | null = null
    play(k, (key) => (id = startLoop(key)))
    if (id !== null) setLoop({ key: k, id })
  }
  const toggleFav = React.useCallback((k: string) => {
    const on = !favs.includes(k)
    update({ favs: on ? [...favs, k] : favs.filter((x) => x !== k) })
    toast.add({ title: on ? "Added to favorites" : "Removed from favorites" })
  }, [favs, update])
  // Stable callbacks so memoized cards skip re-rendering when another card plays.
  const onPlay = React.useCallback((s: Sound) => (s.loop ? toggleLoop(s.key) : play(s.key)), [loop, play]) // toggleLoop reads only loop and play
  const onHover = React.useCallback((s: Sound, on: boolean) => {
    clearTimeout(hovT.current)
    if (on && prefs.hover && !s.loop) hovT.current = setTimeout(() => play(s.key), 250)
  }, [prefs.hover, play])

  return (
    <section id="showcase" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-heading text-3xl font-semibold tracking-tight">Featured sounds</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">20 sounds picked at random on every visit. Click any card to play.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => { stopLoopNow(); setItems(pickRandom(20)) }}>
            <Shuffle className="size-3.5" aria-hidden />
            Shuffle
          </Button>
          <Button size="sm" render={<Link href="/sounds" />} nativeButton={false}>
            Browse all {ALL.length.toLocaleString()} sounds
            <ArrowUpRight className="size-3.5" aria-hidden />
          </Button>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((s) => (
          <SoundCard
            key={s.key}
            s={s}
            pulse={now?.key === s.key ? now.n : 0}
            fav={favs.includes(s.key)}
            looping={loop?.key === s.key}
            onPlay={onPlay}
            onFav={toggleFav}
            onHover={onHover}
          />
        ))}
      </div>

      <div className="mt-8 flex justify-center">
        <Button variant="outline" render={<Link href="/sounds" />} nativeButton={false}>
          Explore all {ALL.length.toLocaleString()} sounds across {CATS.length} categories
          <ArrowUpRight className="size-4" aria-hidden />
        </Button>
      </div>
    </section>
  )
}

export function Library({ prefs, update, play, now }: Props) {
  const [q, setQ] = React.useState("")
  const [catQ, setCatQ] = React.useState("")
  const [showAll, setShowAll] = React.useState(false)
  const [catsOpen, setCatsOpen] = React.useState(false)
  const [loop, setLoop] = React.useState<{ key: string; id: number } | null>(null)
  const qRef = React.useRef<HTMLInputElement>(null)
  const allT = React.useRef<ReturnType<typeof setTimeout>[]>([])
  const hovT = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const { cur, favs } = prefs
  // Deferred: the input updates at once, the card grid catches up without blocking typing.
  const query = React.useDeferredValue(q.trim().toLowerCase())

  const items = React.useMemo<Sound[]>(() => {
    if (query) return ALL.filter((s) => HAY.get(s)!.includes(query))
    if (cur === "fav") return favs.map((k) => BY_KEY.get(k)).filter((s): s is Sound => !!s)
    return ALL.filter((s) => s.cat === cur)
  }, [query, cur, favs])
  const shown = query ? items.slice(0, SEARCH_MAX) : showAll ? items : items.slice(0, LIMIT)
  const total = query ? Math.min(items.length, SEARCH_MAX) : items.length

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName ?? "")
      if (e.key === "/" && !typing) { e.preventDefault(); qRef.current?.focus() }
      else if (e.key === "Escape" && document.activeElement === qRef.current) { setQ(""); qRef.current?.blur() }
    }
    addEventListener("keydown", onKey)
    return () => { removeEventListener("keydown", onKey); allT.current.forEach(clearTimeout); clearTimeout(hovT.current); stopAllLoops() }
  }, [])

  const stopLoopNow = () => { if (loop) stopLoop(loop.id); setLoop(null) }
  const toggleLoop = (k: string) => {
    stopLoopNow()
    if (loop?.key === k) return
    let id: number | null = null
    play(k, (key) => (id = startLoop(key)))
    if (id !== null) setLoop({ key: k, id })
  }
  const pickCat = (c: string) => {
    update({ cur: c }); setShowAll(false); setQ(""); setCatsOpen(false); stopLoopNow()
    document.getElementById("library")?.scrollIntoView({ block: "start", behavior: "smooth" })
  }
  const toggleFav = React.useCallback((k: string) => {
    const on = !favs.includes(k)
    update({ favs: on ? [...favs, k] : favs.filter((x) => x !== k) })
    toast.add({ title: on ? "Added to favorites" : "Removed from favorites" })
  }, [favs, update])
  // Stable callbacks so memoized cards skip re-rendering when another card plays.
  const onPlay = React.useCallback((s: Sound) => (s.loop ? toggleLoop(s.key) : play(s.key)), [loop, play]) // toggleLoop reads only loop and play
  const onHover = React.useCallback((s: Sound, on: boolean) => {
    clearTimeout(hovT.current)
    if (on && prefs.hover && !s.loop) hovT.current = setTimeout(() => play(s.key), 250)
  }, [prefs.hover, play])
  const playAll = () => {
    allT.current.forEach(clearTimeout)
    stopLoopNow()
    setShowAll(true)
    allT.current = shown.concat(showAll || query ? [] : items.slice(LIMIT)).map((s, i) => setTimeout(() => play(s.key), i * 520))
  }

  const title = query ? "Search results" : cur === "fav" ? "Favorites" : catLabel(cur)
  const count = query && items.length > SEARCH_MAX ? `Showing ${SEARCH_MAX} of ${items.length}` : `${items.length} sounds`
  const empty = !query && cur === "fav"
    ? "No favorites yet. Star any sound to keep it here."
    : `No sounds match “${q}”. Try “bell”, “tick”, “message” or “drag”.`
  const list = <CategoryList cur={query ? "" : cur} favCount={favs.length} filter={catQ} onPick={pickCat} />
  const catSearch = (
    <InputGroup>
      <InputGroupAddon><Search className="size-3.5" /></InputGroupAddon>
      <InputGroupInput
        type="text"
        placeholder="Filter categories..."
        aria-label="Filter categories"
        value={catQ}
        onChange={(e) => setCatQ(e.target.value)}
        className="h-8 text-xs"
      />
      {catQ && (
        <InputGroupAddon align="inline-end">
          <Button variant="ghost" size="icon-sm" className="size-6" aria-label="Clear category filter" onClick={() => setCatQ("")}>
            <X className="size-3" />
          </Button>
        </InputGroupAddon>
      )}
    </InputGroup>
  )

  return (
    <div className="grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <nav aria-label="Categories" className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] self-start border-r border-border/60 lg:flex lg:flex-col">
        <div className="border-b border-border/60 p-3">{catSearch}</div>
        <ScrollArea className="min-h-0 flex-1 overscroll-contain">
          <div className="px-3 py-4">{list}</div>
        </ScrollArea>
      </nav>
      <Sheet open={catsOpen} onOpenChange={setCatsOpen}>
        <SheetContent side="left" className="w-[min(86vw,20rem)]">
          <SheetHeader><SheetTitle>Categories</SheetTitle></SheetHeader>
          <div className="px-3 pb-2">{catSearch}</div>
          <ScrollArea className="min-h-0 flex-1"><nav aria-label="Categories" className="px-2 pr-4 pb-6">{list}</nav></ScrollArea>
        </SheetContent>
      </Sheet>

      <section id="library" className="min-w-0 scroll-mt-20 px-4 pt-10 pb-16 sm:px-8 lg:px-10">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">Sound library</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">{CATS.length} categories, 50 sounds each. Pick a category from the side panel. Loops keep playing until you click them again. Every play shifts pitch and position slightly, so repeated sounds never feel robotic.</p>

        <div className="mt-8">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" className="lg:hidden" onClick={() => setCatsOpen(true)}><PanelLeft />{query ? "Categories" : title}</Button>
            <InputGroup className="min-w-48 flex-1">
              <InputGroupAddon><Search /></InputGroupAddon>
              <InputGroupInput ref={qRef} type="search" placeholder="Search all sounds: like, send, soft" aria-label="Search sounds" value={q} onChange={(e) => setQ(e.target.value)} />
              <InputGroupAddon align="inline-end" className="max-sm:hidden"><Kbd>/</Kbd></InputGroupAddon>
            </InputGroup>
            {items.length > 0 && <Button variant="outline" onClick={playAll}><ListMusic />Play all</Button>}
          </div>

          <div className="mt-6 flex items-baseline gap-3">
            <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
            <span className="text-sm text-muted-foreground tabular-nums">{count}</span>
          </div>

          {(cur === "keyboard" || cur === "switch2" || cur === "keys2") && !query && <TypingPad kbSw={prefs.kbSw} muted={prefs.muted} onSwitch={(s) => update({ kbSw: s })} />}

          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {shown.length === 0 && (
              <p className="col-span-full rounded-xl border border-dashed p-10 text-center text-muted-foreground">{empty}</p>
            )}
            {shown.map((s) => (
              <SoundCard
                key={s.key}
                s={s}
                pulse={now?.key === s.key ? now.n : 0}
                fav={favs.includes(s.key)}
                looping={loop?.key === s.key}
                onPlay={onPlay}
                onFav={toggleFav}
                onHover={onHover}
              />
            ))}
          </div>
          {shown.length < total && (
            <div className="mt-6 flex justify-center">
              <Button variant="outline" onClick={() => setShowAll(true)}>Show all {total} sounds</Button>
            </div>
          )}
          <p className="mt-5 text-sm text-muted-foreground">Click a card to play it. Star sounds to collect them in Favorites. Press <Kbd>/</Kbd> to search, <Kbd>Esc</Kbd> to clear.</p>
        </div>
      </section>
    </div>
  )
}

function CategoryList({ cur, favCount, filter, onPick }: { cur: string; favCount: number; filter: string; onPick: (c: string) => void }) {
  const fq = filter.trim().toLowerCase()
  const showFav = !fq || "favorites".includes(fq)
  const filteredGroups = GROUPS.map(([group, cats]) => {
    if (!fq || group.toLowerCase().includes(fq)) return [group, cats] as const
    return [group, cats.filter(([, label]) => label.toLowerCase().includes(fq))] as const
  }).filter(([, cats]) => cats.length > 0)

  const item = (c: string, label: React.ReactNode, n: number) => (
    <li key={c}>
      <Button
        variant={cur === c ? "secondary" : "ghost"} size="sm" aria-current={cur === c ? "true" : undefined}
        className={`w-full justify-between ${cur === c ? "font-medium text-foreground" : "text-foreground/80 hover:text-foreground"}`}
        onClick={() => onPick(c)}
      ><span className="flex items-center gap-1.5 truncate">{label}</span><span className="text-[11px] tabular-nums text-muted-foreground/60">{n}</span></Button>
    </li>
  )

  if (!showFav && filteredGroups.length === 0) {
    return <p className="px-2.5 py-6 text-center text-xs text-muted-foreground">No categories match “{filter}”.</p>
  }

  return (
    <>
      {showFav && <ul className="grid gap-0.5">{item("fav", <><Star />Favorites</>, favCount)}</ul>}
      {filteredGroups.map(([group, cats], gi) => (
        <div key={group} className={showFav || gi > 0 ? "mt-4 border-t border-border/50 pt-4" : ""}>
          <p className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60">{group}</p>
          <ul className="grid gap-0.5">{cats.map(([c, label]) => item(c, label, COUNT.get(c) ?? 0))}</ul>
        </div>
      ))}
    </>
  )
}

// 3D spring tilt on mouse hover (inspired by React Bits' Tilted Card, zero extra dependencies).
function TiltedCard({ children }: { children: React.ReactNode }) {
  const innerRef = React.useRef<HTMLDivElement>(null)
  const target = React.useRef({ rx: 0, ry: 0, sc: 1 })
  const curr = React.useRef({ rx: 0, ry: 0, sc: 1, vrx: 0, vry: 0, vsc: 0 })
  const raf = React.useRef(0)
  const lastT = React.useRef(0)

  const tick = React.useCallback((now: number) => {
    const dt = Math.min(0.032, (now - (lastT.current || now)) / 1000) || 0.016
    lastT.current = now
    const c = curr.current
    const t = target.current
    const stiffness = 140
    const damping = 22
    const mass = 1.4

    const step = (val: number, vel: number, goal: number): [number, number] => {
      const f = (goal - val) * stiffness - vel * damping
      const nv = vel + (f / mass) * dt
      return [val + nv * dt, nv]
    }
    ;[c.rx, c.vrx] = step(c.rx, c.vrx, t.rx)
    ;[c.ry, c.vry] = step(c.ry, c.vry, t.ry)
    ;[c.sc, c.vsc] = step(c.sc, c.vsc, t.sc)

    const el = innerRef.current
    const settled =
      Math.abs(t.rx - c.rx) < 0.01 &&
      Math.abs(t.ry - c.ry) < 0.01 &&
      Math.abs(t.sc - c.sc) < 0.0005 &&
      Math.abs(c.vrx) < 0.01 &&
      Math.abs(c.vry) < 0.01 &&
      Math.abs(c.vsc) < 0.001

    if (el) {
      if (settled && t.rx === 0 && t.ry === 0 && t.sc === 1) {
        el.style.transform = ""
      } else {
        el.style.transform = `rotateX(${c.rx.toFixed(2)}deg) rotateY(${c.ry.toFixed(2)}deg) scale(${c.sc.toFixed(4)})`
      }
    }

    if (settled) {
      if (el) el.style.willChange = "" // drop the GPU layer once at rest
      raf.current = 0
      lastT.current = 0
    } else {
      raf.current = requestAnimationFrame(tick)
    }
  }, [])

  const kick = React.useCallback(() => {
    if (!raf.current) {
      if (innerRef.current) innerRef.current.style.willChange = "transform"
      lastT.current = 0
      raf.current = requestAnimationFrame(tick)
    }
  }, [tick])

  React.useEffect(() => () => { if (raf.current) cancelAnimationFrame(raf.current) }, [])

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const rect = e.currentTarget.getBoundingClientRect()
    const ox = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2)
    const oy = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2)
    target.current = { rx: -oy * 12, ry: ox * 12, sc: 1.03 }
    kick()
  }

  const onLeave = () => {
    target.current = { rx: 0, ry: 0, sc: 1 }
    kick()
  }

  return (
    <div style={{ perspective: "800px" }} onPointerMove={onMove} onPointerLeave={onLeave} onPointerCancel={onLeave}>
      <div ref={innerRef} data-slot="tilted-card" style={{ transformStyle: "preserve-3d" }}>
        {children}
      </div>
    </div>
  )
}

type CardProps = { s: Sound; pulse: number; fav: boolean; looping: boolean; onPlay: (s: Sound) => void; onFav: (k: string) => void; onHover: (s: Sound, on: boolean) => void }

const SoundCard = React.memo(function SoundCard({ s, pulse, fav, looping, onPlay, onFav, onHover }: CardProps) {
  const tone = catTone(s.cat)
  const [sparks, setSparks] = React.useState<Spark[]>([])
  // Hover layers run endless animations, so mount them only while hovered (+300 ms for the fade-out).
  const [hot, setHot] = React.useState(false)
  const hotT = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(hotT.current), [])
  return (
    <TiltedCard>
      <div data-tone={tone} className="group/star relative isolate rounded-xl p-[1.5px]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/star:opacity-100"
          style={{ boxShadow: "0 0 24px -3px color-mix(in srgb, var(--tone-solid) 65%, transparent)" }}
        />
        {hot && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit] opacity-0 transition-opacity duration-300 animate-in fade-in group-hover/star:opacity-100"
          >
            <span className="absolute top-1/2 left-1/2 aspect-square w-[220%] -translate-x-1/2 -translate-y-1/2 animate-spin bg-[conic-gradient(from_0deg,transparent_0deg,var(--tone-solid)_40deg,color-mix(in_srgb,#fff_75%,var(--tone-solid))_90deg,var(--tone-solid)_140deg,transparent_195deg,transparent_360deg)] [animation-duration:3.2s] motion-reduce:animate-none" />
          </div>
        )}
        <SoundGlow pulse={pulse} tone={tone} hold={looping}>
          <Card
            className="relative grid aspect-[3/2] place-items-center gap-0 bg-transparent px-6 py-0 text-center"
            style={{ transformStyle: "preserve-3d" }}
            onPointerEnter={(e) => {
              if (e.pointerType !== "mouse") return
              clearTimeout(hotT.current)
              setSparks(makeSparks())
              setHot(true)
              onHover(s, true)
            }}
            onPointerLeave={() => {
              clearTimeout(hotT.current)
              hotT.current = setTimeout(() => setHot(false), 300)
              onHover(s, false)
            }}
          >
            {hot && <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] bg-black/75 opacity-0 transition-opacity duration-300 animate-in fade-in group-hover/star:opacity-100 group-data-[lit=true]/glow:opacity-0">
              <style href="card-galaxy" precedence="default">{galaxyCss}</style>
              {/* Subtle dark galaxy nebula */}
              <div
                className="galaxy-anim absolute top-1/2 left-1/2 aspect-square w-[160%] opacity-20 blur-xl"
                style={{
                  background: "radial-gradient(ellipse at 32% 40%, color-mix(in srgb, var(--tone-solid) 22%, transparent) 0%, transparent 58%), radial-gradient(ellipse at 72% 64%, color-mix(in srgb, #4f46e5 18%, transparent) 0%, transparent 60%)",
                  animation: "galaxy-swirl 14s linear infinite",
                }}
              />
              <div
                className="galaxy-anim absolute top-1/2 left-1/2 aspect-square w-[135%] opacity-15 blur-lg"
                style={{
                  background: "conic-gradient(from 40deg, transparent 0deg, color-mix(in srgb, var(--tone-solid) 16%, transparent) 70deg, transparent 150deg, color-mix(in srgb, #fff 8%, var(--tone-solid)) 240deg, transparent 360deg)",
                  animation: "galaxy-swirl 20s linear infinite reverse",
                }}
              />
              {/* Animated star field */}
              {sparks.map((sp, i) => (
                <span
                  key={i}
                  style={
                    {
                      left: sp.left,
                      top: sp.top,
                      width: sp.size,
                      height: sp.size,
                      "--dx": sp.dx,
                      "--dy": sp.dy,
                      animation: `galaxy-drift ${sp.dur} ease-in-out ${sp.delay} infinite`,
                      boxShadow: sp.bright
                        ? "0 0 8px 1px color-mix(in srgb, #fff 60%, var(--tone-solid))"
                        : "0 0 5px var(--tone-solid)",
                    } as React.CSSProperties
                  }
                  className={`galaxy-anim pointer-events-none absolute rounded-full ${sp.bright ? "bg-white" : "bg-[color-mix(in_srgb,#fff_70%,var(--tone-solid))]"}`}
                />
              ))}
            </div>}
            {s.loop > 0 && <Badge variant={looping ? "default" : "outline"} className="pointer-events-none absolute top-2.5 right-3">{looping ? "Looping" : "Loop"}</Badge>}
            <div className="pointer-events-none" style={{ transform: "translateZ(20px)" }}>
              <h3 className="relative text-xl font-medium tracking-tight">
                <span className="transition-opacity duration-500 ease-out group-data-[lit=true]/glow:opacity-0">{s.name}</span>
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(95deg,color-mix(in_srgb,var(--tone-solid)_42%,#9ca3af)_0%,var(--tone-solid)_36%,color-mix(in_srgb,#fff_92%,var(--tone-solid))_64%,var(--tone-solid)_100%)] bg-clip-text text-transparent opacity-0 drop-shadow-[0_0_14px_color-mix(in_srgb,var(--tone-solid)_65%,transparent)] transition-opacity duration-500 ease-out group-data-[lit=true]/glow:opacity-100"
                >
                  {s.name}
                </span>
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.desc}</p>
            </div>
            <button type="button" className="absolute inset-0 cursor-pointer rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={(s.loop ? `${looping ? "Stop" : "Start"} loop ${s.name}` : `Play ${s.name}`) + (s.premium ? ", premium preview" : "")} aria-pressed={s.loop ? looping : undefined} onClick={() => onPlay(s)} />
            <Button variant="ghost" size="icon-sm" className={`absolute right-2 bottom-2 z-10 transition-opacity ${fav ? "" : "[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/glow:opacity-100 [@media(hover:hover)]:focus-visible:opacity-100"}`} aria-pressed={fav} aria-label={fav ? `Remove ${s.name} from favorites` : `Add ${s.name} to favorites`} onClick={() => onFav(s.key)}>
              <Star className={fav ? "fill-current text-amber-400" : undefined} />
            </Button>
          </Card>
        </SoundGlow>
      </div>
    </TiltedCard>
  )
})

function TypingPad({ kbSw, muted, onSwitch }: { kbSw: string; muted: boolean; onSwitch: (s: string) => void }) {
  const ref = React.useRef<HTMLTextAreaElement>(null)
  const hit = (kind: KeyKind, pan: number) => { if (!muted) playKey(kbSw, kind, pan) }
  const current = switches.find((s) => s.id === kbSw) ?? switches[0]
  const mechanical = switches.filter((s) => s.brand !== "Other keyboards")
  const classic = switches.filter((s) => s.brand === "Other keyboards")

  const pickSwitch = (id: string) => {
    onSwitch(id)
    if (!muted) playKey(id, "key", 0)
    ref.current?.focus()
  }

  return (
    <Card className="mt-5 gap-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-2">
          <h3 className="flex items-center gap-2 text-base font-medium">Typing pad <Badge variant="secondary">Pro</Badge></h3>
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{current.name}</span> — {current.desc}. Keys on the left play on your left.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="sm" className="h-8 gap-2 text-xs" />}
              aria-label="Choose keyboard switch"
            >
              <Keyboard className="size-3.5 text-muted-foreground" aria-hidden />
              <span>{current.name}</span>
              <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 overflow-hidden p-0">
              <ScrollArea className="h-72">
                <div className="p-1">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Mechanical</DropdownMenuLabel>
                    <DropdownMenuRadioGroup value={kbSw} onValueChange={pickSwitch}>
                      {mechanical.map((sw) => (
                        <DropdownMenuRadioItem key={sw.id} value={sw.id} className="py-1.5">
                          <span className="flex flex-col">
                            <span>{sw.name}</span>
                            <span className="text-[11px] text-muted-foreground">{sw.desc}</span>
                          </span>
                        </DropdownMenuRadioItem>
                      ))}
                    </DropdownMenuRadioGroup>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Classic &amp; Fun</DropdownMenuLabel>
                    <DropdownMenuRadioGroup value={kbSw} onValueChange={pickSwitch}>
                      {classic.map((sw) => (
                        <DropdownMenuRadioItem key={sw.id} value={sw.id} className="py-1.5">
                          <span className="flex flex-col">
                            <span>{sw.name}</span>
                            <span className="text-[11px] text-muted-foreground">{sw.desc}</span>
                          </span>
                        </DropdownMenuRadioItem>
                      ))}
                    </DropdownMenuRadioGroup>
                  </DropdownMenuGroup>
                </div>
              </ScrollArea>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="ghost"
            size="sm"
            className="h-8 gap-1 text-xs text-muted-foreground"
            render={<Link href="/playground#keyboard" />}
            nativeButton={false}
          >
            Full simulator
            <ArrowUpRight className="size-3.5" aria-hidden />
          </Button>
        </div>
      </div>

      <InputGroup>
        <InputGroupTextarea
          ref={ref} rows={3} className="font-mono" placeholder="Start typing to hear the switch" aria-label="Typing pad"
          autoCapitalize="off" autoComplete="off" spellCheck={false}
          onInput={(e) => {
            const ev = e.nativeEvent as InputEvent, t = ev.inputType || ""
            if (t === "insertLineBreak") hit("enter", 0.85)
            else if (t.startsWith("delete")) hit("back", 0.9)
            else if (t === "insertText" || t === "insertCompositionText" || t === "insertReplacementText") { const ch = (ev.data || "").slice(-1); ch === " " ? hit("space", 0) : hit("key", panOf(ch)) }
          }}
          onKeyDown={(e) => { if (!e.repeat && e.key === "Shift") hit("shift", e.location === 2 ? 0.8 : -0.85) }}
        />
      </InputGroup>
    </Card>
  )
}
