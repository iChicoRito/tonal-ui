"use client"

import * as React from "react"
import { Keyboard, Sliders } from "lucide-react"

import { type Now, type Prefs } from "@/components/sound-provider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { settings } from "@/lib/ui-sounds"
import { KeyboardSim } from "./playground/keyboard-sim"
import { RoomSpectrum, type ActiveSource, type VoiceBlip } from "./playground/room-spectrum"
import { SynthPad } from "./playground/synth-pad"

type Props = {
  prefs: Prefs
  update: (p: Partial<Prefs>) => void
  play: (k: string, fire?: (k: string) => unknown) => void
  now: Now
  setMuted: (m: boolean) => void
}

type PlaygroundTab = "playground" | "keyboard"

export function Playground({ prefs, update, play }: Props) {
  const [tab, setTab] = React.useState<PlaygroundTab>("playground")

  React.useEffect(() => {
    if (window.location.hash === "#keyboard" || new URLSearchParams(window.location.search).get("tab") === "keyboard") {
      setTab("keyboard")
    }
  }, [])
  const [originPan, setOriginPan] = React.useState<number | null>(null)
  const [source, setSource] = React.useState<ActiveSource>({
    label: "Touch Pad",
    detail: "Ready",
    mode: "synth",
  })
  const voicesRef = React.useRef<VoiceBlip[]>([])

  React.useEffect(() => {
    settings.onVoice = (pan, low, up) => {
      voicesRef.current.push({ pan, low, up, at: performance.now() })
      if (voicesRef.current.length > 48) voicesRef.current.shift()
    }
    return () => {
      settings.onVoice = null
    }
  }, [])

  const switchTab = (next: string) => {
    const t: PlaygroundTab = next === "keyboard" ? "keyboard" : "playground"
    setTab(t)
    const url = new URL(window.location.href)
    url.hash = t === "keyboard" ? "#keyboard" : ""
    window.history.replaceState(null, "", url.pathname + url.search + url.hash)
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-6">
      <Tabs value={tab} onValueChange={switchTab} className="gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-4">
          <div>
            <h1 className="font-heading text-2xl font-semibold tracking-tight">Playground</h1>
            <p className="text-sm text-muted-foreground">
              Play with sounds in a virtual room, or test mechanical keyboard switches.
            </p>
          </div>
          <TabsList>
            <TabsTrigger value="playground">
              <Sliders className="size-4" />
              Sound Playground
            </TabsTrigger>
            <TabsTrigger value="keyboard">
              <Keyboard className="size-4" />
              Mechanical Keyboard
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Tab 1: Sound Playground */}
        <TabsContent value="playground" className="grid gap-4">
          <RoomSpectrum
            prefs={prefs}
            update={update}
            originPan={originPan}
            onOriginChange={setOriginPan}
            voicesRef={voicesRef}
            source={source}
            play={play}
          />

          <SynthPad muted={prefs.muted} originPan={originPan} onSource={setSource} />
        </TabsContent>

        {/* Tab 2: Mechanical Keyboard Simulator */}
        <TabsContent value="keyboard">
          <KeyboardSim kbSw={prefs.kbSw} muted={prefs.muted} onSwitch={(kbSw) => update({ kbSw })} />
        </TabsContent>
      </Tabs>
    </section>
  )
}
