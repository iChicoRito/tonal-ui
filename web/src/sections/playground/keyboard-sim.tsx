"use client"

import * as React from "react"
import { ChevronDown, Keyboard, RotateCcw } from "lucide-react"

import { AudioWaveform } from "@/components/ui/audio-waveform"
import { Badge } from "@/components/ui/badge"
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
import { Kbd } from "@/components/ui/kbd"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { attachAnalyser, readAudioFrame } from "@/lib/audio-analyser"
import { playKey, switches, type KeyKind } from "@/lib/ui-sounds"

type Props = {
  kbSw: string
  muted: boolean
  onSwitch: (sw: string) => void
}

type TestMode = "15s" | "30s" | "60s" | "free"

type KeyDef = {
  code: string
  label: string
  sub?: string
  u: number
  kind: KeyKind
  ch?: string
  homing?: boolean
}

const ROWS: KeyDef[][] = [
  [
    { code: "Backquote", label: "`", sub: "~", u: 1, kind: "key", ch: "`" },
    { code: "Digit1", label: "1", sub: "!", u: 1, kind: "key", ch: "1" },
    { code: "Digit2", label: "2", sub: "@", u: 1, kind: "key", ch: "2" },
    { code: "Digit3", label: "3", sub: "#", u: 1, kind: "key", ch: "3" },
    { code: "Digit4", label: "4", sub: "$", u: 1, kind: "key", ch: "4" },
    { code: "Digit5", label: "5", sub: "%", u: 1, kind: "key", ch: "5" },
    { code: "Digit6", label: "6", sub: "^", u: 1, kind: "key", ch: "6" },
    { code: "Digit7", label: "7", sub: "&", u: 1, kind: "key", ch: "7" },
    { code: "Digit8", label: "8", sub: "*", u: 1, kind: "key", ch: "8" },
    { code: "Digit9", label: "9", sub: "(", u: 1, kind: "key", ch: "9" },
    { code: "Digit0", label: "0", sub: ")", u: 1, kind: "key", ch: "0" },
    { code: "Minus", label: "-", sub: "_", u: 1, kind: "key", ch: "-" },
    { code: "Equal", label: "=", sub: "+", u: 1, kind: "key", ch: "=" },
    { code: "Backspace", label: "Backspace", u: 2, kind: "back" },
  ],
  [
    { code: "Tab", label: "Tab", u: 1.5, kind: "shift" },
    { code: "KeyQ", label: "Q", u: 1, kind: "key", ch: "q" },
    { code: "KeyW", label: "W", u: 1, kind: "key", ch: "w" },
    { code: "KeyE", label: "E", u: 1, kind: "key", ch: "e" },
    { code: "KeyR", label: "R", u: 1, kind: "key", ch: "r" },
    { code: "KeyT", label: "T", u: 1, kind: "key", ch: "t" },
    { code: "KeyY", label: "Y", u: 1, kind: "key", ch: "y" },
    { code: "KeyU", label: "U", u: 1, kind: "key", ch: "u" },
    { code: "KeyI", label: "I", u: 1, kind: "key", ch: "i" },
    { code: "KeyO", label: "O", u: 1, kind: "key", ch: "o" },
    { code: "KeyP", label: "P", u: 1, kind: "key", ch: "p" },
    { code: "BracketLeft", label: "[", sub: "{", u: 1, kind: "key", ch: "[" },
    { code: "BracketRight", label: "]", sub: "}", u: 1, kind: "key", ch: "]" },
    { code: "Backslash", label: "\\", sub: "|", u: 1.5, kind: "key", ch: "\\" },
  ],
  [
    { code: "CapsLock", label: "Caps", u: 1.75, kind: "shift" },
    { code: "KeyA", label: "A", u: 1, kind: "key", ch: "a" },
    { code: "KeyS", label: "S", u: 1, kind: "key", ch: "s" },
    { code: "KeyD", label: "D", u: 1, kind: "key", ch: "d" },
    { code: "KeyF", label: "F", u: 1, kind: "key", ch: "f", homing: true },
    { code: "KeyG", label: "G", u: 1, kind: "key", ch: "g" },
    { code: "KeyH", label: "H", u: 1, kind: "key", ch: "h" },
    { code: "KeyJ", label: "J", u: 1, kind: "key", ch: "j", homing: true },
    { code: "KeyK", label: "K", u: 1, kind: "key", ch: "k" },
    { code: "KeyL", label: "L", u: 1, kind: "key", ch: "l" },
    { code: "Semicolon", label: ";", sub: ":", u: 1, kind: "key", ch: ";" },
    { code: "Quote", label: "'", sub: '"', u: 1, kind: "key", ch: "'" },
    { code: "Enter", label: "Enter", u: 2.25, kind: "enter" },
  ],
  [
    { code: "ShiftLeft", label: "Shift", u: 2.25, kind: "shift" },
    { code: "KeyZ", label: "Z", u: 1, kind: "key", ch: "z" },
    { code: "KeyX", label: "X", u: 1, kind: "key", ch: "x" },
    { code: "KeyC", label: "C", u: 1, kind: "key", ch: "c" },
    { code: "KeyV", label: "V", u: 1, kind: "key", ch: "v" },
    { code: "KeyB", label: "B", u: 1, kind: "key", ch: "b" },
    { code: "KeyN", label: "N", u: 1, kind: "key", ch: "n" },
    { code: "KeyM", label: "M", u: 1, kind: "key", ch: "m" },
    { code: "Comma", label: ",", sub: "<", u: 1, kind: "key", ch: "," },
    { code: "Period", label: ".", sub: ">", u: 1, kind: "key", ch: "." },
    { code: "Slash", label: "/", sub: "?", u: 1, kind: "key", ch: "/" },
    { code: "ShiftRight", label: "Shift", u: 2.75, kind: "shift" },
  ],
  [
    { code: "ControlLeft", label: "Ctrl", u: 1.25, kind: "shift" },
    { code: "MetaLeft", label: "Win", u: 1.25, kind: "shift" },
    { code: "AltLeft", label: "Alt", u: 1.25, kind: "shift" },
    { code: "Space", label: "Space", u: 6.25, kind: "space", ch: " " },
    { code: "AltRight", label: "Alt", u: 1.25, kind: "shift" },
    { code: "Fn", label: "Fn", u: 1.25, kind: "shift" },
    { code: "ControlRight", label: "Ctrl", u: 1.5, kind: "shift" },
  ],
]

// Precompute stereo pan (-0.85 left to +0.85 right) and KeyKind for each key code
const KEY_META = new Map<string, { pan: number; kind: KeyKind; def: KeyDef }>()
for (const row of ROWS) {
  const totalU = row.reduce((acc, k) => acc + k.u, 0)
  let x = 0
  for (const k of row) {
    const center = (x + k.u / 2) / totalU
    const pan = k.kind === "space" ? 0 : Number(((center * 2 - 1) * 0.85).toFixed(2))
    KEY_META.set(k.code, { pan, kind: k.kind, def: k })
    x += k.u
  }
}

const WORDS = [
  "sound", "tone", "pulse", "click", "press", "keyboard", "switch", "spring", "frame", "glass",
  "metal", "wood", "chime", "echo", "room", "space", "width", "pitch", "tempo", "rhythm",
  "note", "chord", "wave", "signal", "audio", "stereo", "clean", "sharp", "warm", "soft",
  "crisp", "deep", "bright", "smooth", "light", "heavy", "fast", "steady", "quiet", "clear",
  "build", "code", "type", "focus", "flow", "design", "craft", "layer", "motion", "touch",
  "field", "curve", "spark", "glow", "blend", "shift", "scale", "track", "speed", "test",
  "word", "line", "key", "bell", "drum", "pluck", "voice", "synth", "grain", "filter",
  "open", "close", "enter", "return", "hover", "focus", "input", "start", "finish", "ready",
  "panel", "board", "desk", "studio", "clock", "timer", "score", "level", "meter", "index",
  "simple", "modern", "tactile", "linear", "clicky", "thocky", "creamy", "silent", "maple", "amber",
]

function buildPassage(wordCount: number): string {
  const out: string[] = []
  let prev = ""
  for (let i = 0; i < wordCount; i++) {
    let pick = WORDS[Math.floor(Math.random() * WORDS.length)]
    if (pick === prev) pick = WORDS[(WORDS.indexOf(pick) + 1) % WORDS.length]
    out.push(pick)
    prev = pick
  }
  return out.join(" ")
}

const MODE_SECONDS: Record<TestMode, number> = { "15s": 15, "30s": 30, "60s": 60, free: 0 }

export function KeyboardSim({ kbSw, muted, onSwitch }: Props) {
  const [mode, setMode] = React.useState<TestMode>("30s")
  const [target, setTarget] = React.useState(() => WORDS.slice(0, 55).join(" "))
  const [typed, setTyped] = React.useState("")
  const [startedAt, setStartedAt] = React.useState<number | null>(null)
  const [finishedAt, setFinishedAt] = React.useState<number | null>(null)
  const [nowMs, setNowMs] = React.useState(0)
  const [keystrokes, setKeystrokes] = React.useState(0)
  const [errors, setErrors] = React.useState(0)
  const [pressed, setPressed] = React.useState<Set<string>>(() => new Set())
  const [waveLevels, setWaveLevels] = React.useState<number[]>(() => Array(14).fill(0))

  const mechanicalSwitches = React.useMemo(() => switches.filter((s) => s.brand !== "Other keyboards"), [])
  const classicSwitches = React.useMemo(() => switches.filter((s) => s.brand === "Other keyboards"), [])
  const currentSwitch = switches.find((s) => s.id === kbSw) ?? switches[0]

  const restart = React.useCallback((nextMode: TestMode = mode) => {
    setTarget(buildPassage(55))
    setTyped("")
    setStartedAt(null)
    setFinishedAt(null)
    setKeystrokes(0)
    setErrors(0)
    setNowMs(performance.now())
    void nextMode
  }, [mode])

  React.useEffect(() => {
    if (!startedAt || finishedAt) return
    const iv = setInterval(() => {
      const t = performance.now()
      setNowMs(t)
      const limit = MODE_SECONDS[mode]
      if (limit > 0 && (t - startedAt) / 1000 >= limit) {
        setFinishedAt(startedAt + limit * 1000)
      }
    }, 80)
    return () => clearInterval(iv)
  }, [startedAt, finishedAt, mode])

  React.useEffect(() => {
    let frame = 0
    const tick = () => {
      const audio = readAudioFrame()
      if (audio.active) {
        const next: number[] = []
        const usable = Math.floor(audio.freq.length * 0.5)
        for (let i = 0; i < 14; i++) {
          const from = Math.floor((i / 14) * usable)
          const to = Math.max(from + 1, Math.floor(((i + 1) / 14) * usable))
          let sum = 0
          for (let j = from; j < to; j++) sum += audio.freq[j]
          next.push(Math.min(1, sum / (to - from) / 180))
        }
        setWaveLevels(next)
      } else {
        setWaveLevels((prev) => (prev.some((v) => v > 0.02) ? prev.map((v) => v * 0.78) : prev))
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  const applyChar = React.useCallback(
    (ch: string | "BACK" | "ENTER") => {
      if (finishedAt) return
      const now = performance.now()
      if (!startedAt) {
        setStartedAt(now)
        setNowMs(now)
      }
      setKeystrokes((k) => k + 1)

      if (ch === "BACK") {
        setTyped((prev) => prev.slice(0, -1))
        return
      }
      const charToAdd = ch === "ENTER" ? (mode === "free" ? "\n" : " ") : ch
      setTyped((prev) => {
        const idx = prev.length
        if (mode !== "free" && idx < target.length && charToAdd !== target[idx]) {
          setErrors((e) => e + 1)
        }
        const next = prev + charToAdd
        if (mode !== "free" && MODE_SECONDS[mode] > 0 && next.length >= target.length - 10) {
          setTarget((t) => `${t} ${buildPassage(25)}`)
        }
        return next
      })
    },
    [finishedAt, startedAt, mode, target],
  )

  const triggerSound = React.useCallback(
    (code: string, fallbackKey?: string) => {
      const meta = KEY_META.get(code)
      const kind: KeyKind =
        meta?.kind ??
        (fallbackKey === " "
          ? "space"
          : fallbackKey === "Enter"
            ? "enter"
            : fallbackKey === "Backspace"
              ? "back"
              : fallbackKey === "Shift"
                ? "shift"
                : "key")
      const pan = meta?.pan ?? 0
      if (!muted) {
        attachAnalyser()
        playKey(kbSw, kind, pan)
      }
    },
    [kbSw, muted],
  )

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const tag = document.activeElement?.tagName ?? ""
      if (/INPUT|TEXTAREA|SELECT/.test(tag)) return

      if (e.key === "Tab") {
        e.preventDefault()
        restart(mode)
        return
      }
      if ([" ", "Backspace", "'", "/"].includes(e.key)) {
        e.preventDefault()
      }

      if (!e.repeat) {
        setPressed((prev) => {
          const next = new Set(prev)
          next.add(e.code)
          return next
        })
        triggerSound(e.code, e.key)
      }

      if (e.key === "Backspace") applyChar("BACK")
      else if (e.key === "Enter") applyChar("ENTER")
      else if (e.key.length === 1) applyChar(e.key)
    }

    const onKeyUp = (e: KeyboardEvent) => {
      setPressed((prev) => {
        if (!prev.has(e.code)) return prev
        const next = new Set(prev)
        next.delete(e.code)
        return next
      })
    }

    const onBlur = () => setPressed(new Set())

    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("keyup", onKeyUp)
    window.addEventListener("blur", onBlur)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("keyup", onKeyUp)
      window.removeEventListener("blur", onBlur)
    }
  }, [applyChar, mode, restart, triggerSound])

  const elapsedSec = startedAt ? Math.max(0.25, ((finishedAt ?? nowMs) - startedAt) / 1000) : 0
  let correctChars = 0
  if (mode === "free") {
    correctChars = typed.length
  } else {
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === target[i]) correctChars++
    }
  }
  const netWpm = elapsedSec > 0 ? Math.round((correctChars / 5) / (elapsedSec / 60)) : 0
  const accuracy = keystrokes > 0 ? Math.max(0, Math.round(((keystrokes - errors) / keystrokes) * 100)) : 100
  const limit = MODE_SECONDS[mode]
  const timeDisplay = limit > 0 ? `${Math.max(0, Math.ceil(limit - elapsedSec))}s` : `${Math.floor(elapsedSec)}s`

  const pressVirtualKey = (k: KeyDef) => {
    setPressed((prev) => new Set(prev).add(k.code))
    triggerSound(k.code)
    if (k.code === "Backspace") applyChar("BACK")
    else if (k.code === "Enter") applyChar("ENTER")
    else if (k.ch) applyChar(k.ch)
  }

  const releaseVirtualKey = (code: string) => {
    setPressed((prev) => {
      if (!prev.has(code)) return prev
      const next = new Set(prev)
      next.delete(code)
      return next
    })
  }

  return (
    <Card className="gap-4 p-4 sm:p-5">
      {/* 1. Single Organized Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="sm" className="h-8 gap-2 text-xs" />}
              aria-label="Choose keyboard sound"
            >
              <Keyboard className="size-3.5 text-muted-foreground" aria-hidden />
              <span>{currentSwitch.name}</span>
              <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-64 overflow-hidden p-0">
              <ScrollArea className="h-72">
                <div className="p-1">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Mechanical</DropdownMenuLabel>
                    <DropdownMenuRadioGroup
                      value={kbSw}
                      onValueChange={(id) => {
                        onSwitch(id)
                        if (!muted) {
                          attachAnalyser()
                          playKey(id, "key", 0)
                        }
                      }}
                    >
                      {mechanicalSwitches.map((sw) => (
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
                    <DropdownMenuRadioGroup
                      value={kbSw}
                      onValueChange={(id) => {
                        onSwitch(id)
                        if (!muted) {
                          attachAnalyser()
                          playKey(id, "key", 0)
                        }
                      }}
                    >
                      {classicSwitches.map((sw) => (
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

          <Tabs
            value={mode}
            onValueChange={(v) => {
              const next = v as TestMode
              setMode(next)
              restart(next)
            }}
          >
            <TabsList>
              <TabsTrigger value="15s">15s</TabsTrigger>
              <TabsTrigger value="30s">30s</TabsTrigger>
              <TabsTrigger value="60s">60s</TabsTrigger>
              <TabsTrigger value="free">Free</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs tabular-nums text-muted-foreground">
          <span>
            <strong className="text-sm text-foreground">{netWpm}</strong> words/min
          </span>
          <span>
            <strong className="text-sm text-foreground">{accuracy}%</strong>
          </span>
          <span>
            <strong className="text-sm text-foreground">{timeDisplay}</strong>
          </span>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Restart typing test"
            onClick={() => restart(mode)}
          >
            <RotateCcw className="size-3.5" />
          </Button>
        </div>
      </div>

      {/* 2. Distraction-Free Typing Area */}
      {finishedAt ? (
        <div className="flex flex-wrap items-center justify-between gap-4 py-2">
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <div className="text-xs text-muted-foreground">Words/min</div>
              <div className="font-mono text-3xl font-semibold tabular-nums text-primary">{netWpm}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Accuracy</div>
              <div className="font-mono text-xl font-medium tabular-nums">{accuracy}%</div>
            </div>
            <Badge variant="secondary">{currentSwitch.name}</Badge>
          </div>
          <Button size="sm" onClick={() => restart(mode)}>
            <RotateCcw className="size-3.5" />
            Try again
          </Button>
        </div>
      ) : mode === "free" ? (
        <div className="min-h-20 px-1 py-1 font-mono text-base leading-relaxed">
          {typed ? (
            <span className="whitespace-pre-wrap break-words text-foreground">{typed}</span>
          ) : (
            <span className="text-muted-foreground/55">Start typing anywhere or click the keys below...</span>
          )}
          <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-primary align-middle" />
        </div>
      ) : (
        <div
          aria-label="Typing test passage"
          className="min-h-20 select-none px-1 py-1 font-mono text-base leading-relaxed tracking-wide"
        >
          {target.slice(0, Math.max(150, typed.length + 70)).split("").map((ch, i) => {
            const isCurrent = i === typed.length
            const isTyped = i < typed.length
            const isCorrect = isTyped && typed[i] === ch
            const isWrong = isTyped && typed[i] !== ch
            return (
              <span
                key={i}
                className={
                  isCurrent
                    ? "border-b-2 border-primary text-foreground"
                    : isCorrect
                      ? "text-foreground"
                      : isWrong
                        ? "rounded-xs bg-destructive/20 text-destructive"
                        : "text-muted-foreground/45"
                }
              >
                {ch}
              </span>
            )
          })}
        </div>
      )}

      {/* 3. Recessed Mechanical Keyboard Deck */}
      <ScrollArea className="w-full rounded-xl border border-border/70 bg-background/50">
        <div className="p-2.5 sm:p-3">
          <div className="mx-auto flex w-full min-w-[640px] max-w-4xl flex-col gap-1 select-none" role="group" aria-label="Virtual mechanical keyboard">
            {ROWS.map((row, rIdx) => (
              <div key={rIdx} className="flex gap-1">
                {row.map((k) => {
                  const isPressed = pressed.has(k.code)
                  return (
                    <button
                      key={k.code}
                      type="button"
                      aria-pressed={isPressed}
                      style={{ flexGrow: k.u, flexBasis: 0 }}
                      onPointerDown={(e) => {
                        e.preventDefault()
                        pressVirtualKey(k)
                      }}
                      onPointerUp={() => releaseVirtualKey(k.code)}
                      onPointerLeave={() => releaseVirtualKey(k.code)}
                      onPointerCancel={() => releaseVirtualKey(k.code)}
                      className={`relative flex h-10 flex-col items-center justify-center rounded-md border text-xs font-medium transition duration-75 outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        isPressed
                          ? "translate-y-[2px] border-primary bg-primary/20 text-primary shadow-none"
                          : "border-border/80 bg-card/80 text-foreground shadow-[0_3px_0_0_var(--border)] hover:border-primary/50"
                      }`}
                    >
                      {k.sub && (
                        <span className="text-[9px] leading-none text-muted-foreground">{k.sub}</span>
                      )}
                      <span className={k.label.length > 1 ? "text-[11px]" : "text-xs"}>{k.label}</span>
                      {k.homing && (
                        <span aria-hidden className="mt-1 h-0.5 w-3 rounded-full bg-muted-foreground/60" />
                      )}
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </ScrollArea>

      {/* 4. Quiet Single-Line Footer */}
      <div className="flex items-center justify-between gap-3 pt-0.5 text-xs text-muted-foreground">
        <span className="truncate">
          Just start typing · Press <Kbd>Tab</Kbd> to restart
          <span className="hidden sm:inline"> · {currentSwitch.desc}</span>
        </span>
        <AudioWaveform levels={waveLevels} height={18} className="w-24 shrink-0 overflow-hidden text-primary" />
      </div>
    </Card>
  )
}
