"use client"

import { Headphones, RotateCcw } from "lucide-react"

import { DEF, type Prefs } from "@/components/sound-provider"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/components/ui/toast"
import { settings, testSpatial, type Spatial } from "@/lib/ui-sounds"

const MODEH: Record<Spatial, string> = { off: "Same sound in both ears. Best for phone speakers.", stereo: "Notes spread left and right.", "3d": "Notes placed around your head. Best with headphones." }

type Props = { open: boolean; onOpenChange: (o: boolean) => void; prefs: Prefs; update: (p: Partial<Prefs>) => void; setMuted: (m: boolean) => void; play: (k: string) => void }

function Toggle({ id, label, hint, checked, onChange }: { id: string; label: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-center justify-between gap-4">
      <span><span className="block text-sm font-medium">{label}</span><span className="block text-sm text-muted-foreground">{hint}</span></span>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </label>
  )
}

function Range({ label, value, shown, min, max, step, hint, disabled, onChange, onCommit }: {
  label: string; value: number; shown: string; min: number; max: number; step: number; hint?: string; disabled?: boolean
  onChange: (v: number) => void; onCommit: () => void
}) {
  const first = (v: number | readonly number[]) => (Array.isArray(v) ? v[0] : v) as number
  return (
    <div className={`grid gap-2 ${disabled ? "opacity-50" : ""}`}>
      <div className="flex justify-between text-sm"><span className="font-medium">{label}</span><output className="tabular-nums text-muted-foreground">{shown}</output></div>
      {/* Glaze Slider draws one thumb per array item, so the value is always a one-item array. */}
      <Slider aria-label={label} min={min} max={max} step={step} value={[value]} disabled={disabled} onValueChange={(v) => onChange(first(v))} onValueCommitted={onCommit} />
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

export function SettingsSheet({ open, onOpenChange, prefs: p, update, setMuted, play }: Props) {
  const preview = () => play("cta.submit")
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-sm">
        <SheetHeader>
          <SheetTitle>Settings</SheetTitle>
          <SheetDescription>Saved in this browser.</SheetDescription>
        </SheetHeader>
        <div className="grid gap-6 px-4 pb-6">
          <Toggle id="rp" label="Random pitch" hint={p.randomPitch ? "Each play shifts pitch slightly" : "Every play uses the same pitch"} checked={p.randomPitch} onChange={(v) => update({ randomPitch: v })} />
          <Toggle id="hum" label="Humanize" hint="Tiny changes to timing, tone and loudness on every play" checked={p.humanize} onChange={(v) => update({ humanize: v })} />
          <Range label="Variation" value={p.variation * 100} shown={`±${+(p.variation * 100).toFixed(1)}%`} min={0.5} max={10} step={0.5} disabled={!p.randomPitch}
            hint="How much the pitch can change. Around 4% is noticeable but stays in tune." onChange={(v) => update({ variation: v / 100 })} onCommit={preview} />

          <div className="grid gap-2">
            <span className="text-sm font-medium">Spatial audio</span>
            <Tabs value={p.spatial} onValueChange={(v) => { update({ spatial: v as Spatial }); settings.spatial = v as Spatial; play("cta.purchase") }}>
              <TabsList className="w-full">
                <TabsTrigger value="off">Mono</TabsTrigger>
                <TabsTrigger value="stereo">Stereo</TabsTrigger>
                <TabsTrigger value="3d">3D</TabsTrigger>
              </TabsList>
            </Tabs>
            <p className="text-xs text-muted-foreground">{MODEH[p.spatial]}</p>
          </div>
          <Range label="Width" value={Math.round(p.width * 100)} shown={`${Math.round(p.width * 100)}%`} min={0} max={100} step={1} disabled={p.spatial === "off"}
            hint="How far sounds spread to your left and right." onChange={(v) => update({ width: v / 100 })} onCommit={preview} />
          <Range label="Room" value={Math.round(p.space * 100)} shown={`${Math.round(p.space * 100)}%`} min={0} max={100} step={1}
            hint="How much soft room echo surrounds each sound." onChange={(v) => update({ space: v / 100 })} onCommit={preview} />
          <Button variant="outline" size="sm" className="w-fit" onClick={() => {
            if (p.muted) return toast.add({ title: "Sounds are muted", description: "Unmute to run the test." })
            if (p.spatial === "off") { update({ spatial: "stereo" }); settings.spatial = "stereo"; toast.add({ title: "Switched to stereo for the test" }) }
            testSpatial()
          }}><Headphones />Test left and right</Button>

          <Range label="Volume" value={Math.round(p.volume * 100)} shown={`${Math.round(p.volume * 100)}%`} min={0} max={100} step={1} onChange={(v) => update({ volume: v / 100 })} onCommit={preview} />
          <Range label="Base pitch" value={Math.round(p.pitch * 100)} shown={`${p.pitch.toFixed(1)}x`} min={50} max={200} step={5}
            hint="Lower sounds feel calm and heavy, higher ones feel light and playful." onChange={(v) => update({ pitch: v / 100 })} onCommit={preview} />
          <Toggle id="hov" label="Preview on hover" hint="Play a sound when the pointer rests on a card" checked={p.hover} onChange={(v) => update({ hover: v })} />
          <Toggle id="mute" label="Mute all" hint="Silence every sound" checked={p.muted} onChange={setMuted} />
          <Button variant="outline" size="sm" className="w-fit" onClick={() => {
            const { cur, favs, kbSw, material } = p
            update({ ...DEF, cur, favs, kbSw, material })
            toast.add({ title: "Settings reset" })
          }}><RotateCcw />Reset settings</Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
