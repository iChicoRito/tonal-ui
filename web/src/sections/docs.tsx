import * as React from "react"

import { Button } from "@/components/ui/button"
import { CopySnippet } from "@/components/ui/copy-snippet"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CATS } from "@/lib/catalog"

const USE = `"use client";
import { playSound } from "@/lib/ui-sounds";

export function LikeButton() {
  return <button onClick={() => playSound("cta.like")}>Like</button>;
}`

const TUNE = `import { settings, playKey } from "@/lib/ui-sounds";

settings.randomPitch = true;   // vary pitch on each play
settings.variation = 0.04;     // ±4%
settings.humanize = true;      // tiny timing, tone and level changes
settings.spatial = "3d";       // "off" | "stereo" | "3d"
settings.width = 0.7;          // 0 to 1
settings.space = 0.5;          // room echo, 0 to 1
settings.volume = 0.8;
settings.muted = false;

// Mechanical keyboard: switch, key, pan (-1 left to 1 right)
playKey("holy-panda", "key", -0.4);
playKey("holy-panda", "space");`

const API: [string, string][] = [
  ['playSound(key)', 'Plays a sound, such as "cta.like". Returns the random pitch shift in cents, or null if the key does not exist.'],
  ['playKey(switch, kind, pan?, mode?)', 'Plays a keyboard key. kind is "key", "space", "enter", "back" or "shift"; pan runs from -1 (left) to 1 (right). mode "auto" (default) plays press and release, "down" only the press, "up" only the release.'],
  ['playKeyUp(switch, kind, pan?)', 'Plays only the release of a key, for keyup events.'],
  ['testSpatial()', 'Plays one note on the left, then one on the right, to check headphones.'],
  ['playLoop(key) / stopLoop(id) / stopAllLoops()', 'Starts a loop sound and returns its id; stopLoop fades it out.'],
  ['library', 'Every sound in the file, by category: [id, name, description, use, icon, play, loop?].'],
  ['switches', 'The 30 keyboard switches: { id, brand, name, desc }.'],
]

const SETTINGS: [string, string, string][] = [
  ["volume", "0.8", "Master volume, 0 to 1."],
  ["pitch", "1", "Base pitch multiplier. Below 1 is lower and calmer."],
  ["randomPitch", "true", "Shift pitch a little on every play."],
  ["variation", "0.04", "How far random pitch can move, as a fraction (0.04 = ±4%)."],
  ["humanize", "true", "Tiny changes to timing, tone and loudness on every play."],
  ["spatial", '"3d"', '"off", "stereo" or "3d" placement.'],
  ["width", "0.7", "How far sounds spread left and right, 0 to 1."],
  ["space", "0.5", "Room echo, 0 to 1."],
  ["muted", "false", "Silence every sound."],
]

const Step = ({ id, n, title, children }: { id: string; n: number; title: string; children: React.ReactNode }) => (
  <li id={id} className="grid scroll-mt-20 grid-cols-[2rem_minmax(0,1fr)] gap-4">
    <span className="grid size-8 place-items-center rounded-full bg-muted text-sm font-medium">{n}</span>
    <div className="grid gap-3"><h3 className="mt-1 font-medium">{title}</h3>{children}</div>
  </li>
)

const NAV: [string, [string, string][]][] = [
  ["Getting started", [["install", "Installation"], ["add-file", "Add the file"], ["play", "Play a sound"], ["tune", "Tune the settings"]]],
  ["API reference", [["api", "Sound keys and exports"], ["settings", "settings"]]],
]
const IDS = NAV.flatMap(([, links]) => links.map(([id]) => id))

/** Highlights the section nearest the top of the screen. */
function useActiveId() {
  const [active, setActive] = React.useState(IDS[0])
  React.useEffect(() => {
    const els = IDS.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e)
    const io = new IntersectionObserver(
      (entries) => { const hit = entries.find((e) => e.isIntersecting); if (hit) setActive(hit.target.id) },
      { rootMargin: "-80px 0px -70% 0px" },
    )
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [])
  return active
}

function DocsSidebar() {
  const active = useActiveId()
  return (
    <nav aria-label="Documentation" className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] self-start overflow-y-auto border-r border-border/60 px-3 py-8 lg:block">
      {NAV.map(([group, links], gi) => (
        <div key={group} className={gi > 0 ? "mt-5 border-t border-border/50 pt-5" : ""}>
          <p className="mb-2 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60">{group}</p>
          <ul className="grid gap-0.5">
            {links.map(([id, label]) => (
              <li key={id}>
                <Button
                  variant={active === id ? "secondary" : "ghost"} size="sm"
                  className={`w-full justify-start ${active === id ? "font-medium text-foreground" : "text-foreground/80 hover:text-foreground"}`}
                  render={<a href={`#${id}`} aria-current={active === id ? "location" : undefined} />} nativeButton={false}
                >{label}</Button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}

export function Docs() {
  return (
    <div className="grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <DocsSidebar />
      <section className="min-w-0 px-4 pt-16 pb-16 sm:px-8 sm:pt-20 lg:px-12">
        <h1 className="font-heading text-4xl font-semibold tracking-tight">Documentation</h1>
        <p className="mt-2 text-muted-foreground">One file with no dependencies. Works in React, Next.js, Vue or plain JavaScript.</p>
        <h3 id="install" className="mt-10 scroll-mt-20 text-xl font-semibold tracking-tight">Installation</h3>
        <ol className="mt-6 grid gap-8">
          <Step id="add-file" n={1} title="Add the file">
            <p className="text-muted-foreground">The library is saved as <code className="font-mono text-sm">lib/ui-sounds.js</code>. Downloading the file is not available yet. Free sounds have a Copy code button in the library; premium sounds show a lock and play as previews only.</p>
          </Step>
          <Step id="play" n={2} title="Play a sound">
            <p className="text-muted-foreground">Call it from a click, key press or pointer event, since browsers only allow audio after a user gesture.</p>
            <CopySnippet code={USE} label="like-button.tsx" />
          </Step>
          <Step id="tune" n={3} title="Tune the settings">
            <p className="text-muted-foreground">Change them once at startup, or wire them to your app's settings screen.</p>
            <CopySnippet code={TUNE} label="settings.ts" />
          </Step>
        </ol>

        <h3 id="api" className="mt-14 scroll-mt-20 text-xl font-semibold tracking-tight">API reference</h3>
        <p className="mt-2 text-muted-foreground">
          Sound keys are <code className="font-mono text-sm">category.id</code>. Categories: {CATS.map(([c]) => c).join(", ")}.
          Open any free sound in the library and press Copy code to get its key.
        </p>
        <Table className="mt-4">
          <TableHeader><TableRow><TableHead>Export</TableHead><TableHead>What it does</TableHead></TableRow></TableHeader>
          <TableBody>
            {API.map(([name, desc]) => (
              <TableRow key={name}><TableCell className="align-top font-mono text-xs">{name}</TableCell><TableCell className="whitespace-normal">{desc}</TableCell></TableRow>
            ))}
          </TableBody>
        </Table>
        <h4 id="settings" className="mt-8 scroll-mt-20 font-medium">settings</h4>
        <Table className="mt-2">
          <TableHeader><TableRow><TableHead>Field</TableHead><TableHead>Default</TableHead><TableHead>What it does</TableHead></TableRow></TableHeader>
          <TableBody>
            {SETTINGS.map(([name, def, desc]) => (
              <TableRow key={name}><TableCell className="font-mono text-xs">{name}</TableCell><TableCell className="font-mono text-xs">{def}</TableCell><TableCell className="whitespace-normal">{desc}</TableCell></TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
    </div>
  )
}
