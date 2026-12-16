import * as React from "react"
import Link from "next/link"
import { BookOpen, CircleHelp, Code, Gem, Keyboard, KeyRound, Download, Play, Repeat, Rocket, SlidersHorizontal, Settings2, Music } from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { CopySnippet } from "@/components/ui/copy-snippet"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { COUNT, GROUPS } from "@/lib/catalog"

export type DocSection = { id: string; title: string; body: React.ReactNode }
export type DocPage = { slug: string; group: string; title: string; icon: LucideIcon; desc: string; sections: DocSection[] }

const P = ({ children }: { children: React.ReactNode }) => <p className="leading-7 text-muted-foreground">{children}</p>
const C = ({ children }: { children: React.ReactNode }) => <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">{children}</code>
const Note = ({ children }: { children: React.ReactNode }) => (
  <div className="rounded-lg border border-border/70 bg-muted/40 px-4 py-3 text-sm leading-6 text-muted-foreground">{children}</div>
)
const Ul = ({ items }: { items: React.ReactNode[] }) => (
  <ul className="grid list-disc gap-1.5 pl-5 leading-7 text-muted-foreground marker:text-muted-foreground/50">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>
)
const Ref = ({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) => (
  <Table>
    <TableHeader><TableRow>{head.map((h) => <TableHead key={h}>{h}</TableHead>)}</TableRow></TableHeader>
    <TableBody>
      {rows.map((r, i) => (
        <TableRow key={i}>{r.map((c, j) => <TableCell key={j} className={j < r.length - 1 ? "align-top font-mono text-xs" : "whitespace-normal"}>{c}</TableCell>)}</TableRow>
      ))}
    </TableBody>
  </Table>
)

const MAIN_GROUPS = GROUPS.filter(([g]) => g !== "Keyboards")
const MAIN_TOTAL = MAIN_GROUPS.reduce((n, [, l]) => n + l.reduce((m, [c]) => m + (COUNT.get(c) ?? 0), 0), 0)

export const PAGES: DocPage[] = [
  // ---------------- Getting started ----------------
  {
    slug: "introduction", group: "Getting started", title: "Introduction", icon: BookOpen,
    desc: "A library of UI sounds made from code with the Web Audio API. No audio files, no dependencies.",
    sections: [
      { id: "what", title: "What is Tonal UI sounds?", body: <>
        <P>Tonal UI sounds is one JavaScript file that plays short interface sounds: clicks, notifications, success and error cues, transitions, keyboard presses and more. Every sound is built live in the browser from oscillators, noise and filters, so there is nothing to download or decode.</P>
        <P>Each play is slightly different. Small random changes to pitch, timing and tone keep repeated sounds from feeling robotic.</P>
      </> },
      { id: "in-the-box", title: "What is in the box", body: <>
        <Ul items={[
          <><b className="text-foreground">{MAIN_TOTAL.toLocaleString()} UI sounds</b> in {MAIN_GROUPS.reduce((n, [, l]) => n + l.length, 0)} categories, from Core UI to app types, styles and seasonal sets.</>,
          <><b className="text-foreground">150 keyboard sounds</b> in 3 categories, kept separate, plus 30 tuned mechanical switches for <C>playKey</C>.</>,
          <>A shared <C>settings</C> object for volume, pitch, variation, 3D placement and room echo.</>,
          <>Loops for ambient beds and loading states.</>,
        ]} />
      </> },
      { id: "how", title: "How it works", body: <>
        <P>You call <C>playSound("category.id")</C>. The engine looks up the recipe, builds the sound on an <C>AudioContext</C>, and sends it through a small master chain: volume, stereo or 3D placement, room echo and a limiter.</P>
        <Note>Browsers only allow audio after the user has interacted with the page. Call sounds from a click, key press or pointer event.</Note>
      </> },
      { id: "order", title: "Read the docs in this order", body: <>
        <ol className="grid list-decimal gap-1.5 pl-5 leading-7 text-muted-foreground">
          <li><Link className="text-foreground underline underline-offset-4" href="/docs/quick-start">Quick start</Link>: play your first sound.</li>
          <li><Link className="text-foreground underline underline-offset-4" href="/docs/installation">Installation</Link>: add the file to your project.</li>
          <li><Link className="text-foreground underline underline-offset-4" href="/docs/playing-sounds">Playing sounds</Link>: keys, events and panning.</li>
          <li><Link className="text-foreground underline underline-offset-4" href="/docs/settings-and-feel">Settings and feel</Link>: tune the character.</li>
          <li><Link className="text-foreground underline underline-offset-4" href="/docs/api">API reference</Link>: every export.</li>
        </ol>
      </> },
    ],
  },
  {
    slug: "quick-start", group: "Getting started", title: "Quick start", icon: Rocket,
    desc: "Play your first sound in under a minute.",
    sections: [
      { id: "pick", title: "1. Pick a sound", body: <P>Open the <Link className="text-foreground underline underline-offset-4" href="/sounds">sound library</Link>, play a few sounds, and press <b className="text-foreground">Copy code</b> on one you like. You get its key, such as <C>cta.like</C>.</P> },
      { id: "add", title: "2. Add the file", body: <P>Save the library as <C>lib/ui-sounds.js</C> in your project. See <Link className="text-foreground underline underline-offset-4" href="/docs/installation">Installation</Link>.</P> },
      { id: "call", title: "3. Call it from an event", body: <>
        <CopySnippet label="like-button.tsx" code={`"use client";
import { playSound } from "@/lib/ui-sounds";

export function LikeButton() {
  return <button onClick={() => playSound("cta.like")}>Like</button>;
}`} />
        <P>That is all. The audio engine starts itself on the first play.</P>
      </> },
    ],
  },
  {
    slug: "installation", group: "Getting started", title: "Installation", icon: Download,
    desc: "One file, no packages. Works in React, Next.js, Vue, Svelte or plain JavaScript.",
    sections: [
      { id: "file", title: "Add the file", body: <>
        <P>Put <C>ui-sounds.js</C> anywhere your bundler can import it, for example <C>src/lib/ui-sounds.js</C>. It is a plain ES module with named exports.</P>
        <Note>Downloading the file is not available yet. Free sounds have a Copy code button in the library; premium sounds show a lock and play as previews only.</Note>
      </> },
      { id: "nextjs", title: "Next.js", body: <>
        <P>The engine needs <C>window</C>, so call it only from client components.</P>
        <CopySnippet label="app/page.tsx" code={`"use client";
import { playSound } from "@/lib/ui-sounds";

export default function Page() {
  return <button onClick={() => playSound("cta.primary")}>Continue</button>;
}`} />
      </> },
      { id: "vue", title: "Vue", body: <CopySnippet label="Button.vue" code={`<script setup>
import { playSound } from "@/lib/ui-sounds";
</script>

<template>
  <button @click="playSound('cta.submit')">Submit</button>
</template>`} /> },
      { id: "vanilla", title: "Plain JavaScript", body: <CopySnippet label="main.js" code={`import { playSound } from "./ui-sounds.js";

document.querySelector("#save").addEventListener("click", () => {
  playSound("feedback.success");
});`} /> },
    ],
  },

  // ---------------- Using sounds ----------------
  {
    slug: "playing-sounds", group: "Using sounds", title: "Playing sounds", icon: Play,
    desc: "Sound keys, return values, panning and good places to use sound.",
    sections: [
      { id: "keys", title: "Sound keys", body: <>
        <P>Every sound has a key in the form <C>category.id</C>, for example <C>notification.mention</C> or <C>feedback.error</C>. The full list of categories is on <Link className="text-foreground underline underline-offset-4" href="/docs/sound-keys">Sound keys</Link>.</P>
      </> },
      { id: "return", title: "Return value", body: <>
        <P><C>playSound(key)</C> returns the random pitch shift it used, in cents, or <C>null</C> when the key does not exist. Use the <C>null</C> to catch typos during development.</P>
        <CopySnippet label="check.ts" code={`if (playSound("typo.click") === null) console.warn("Unknown sound key");`} />
      </> },
      { id: "pan", title: "Panning", body: <>
        <P>Pass a second argument from <C>-1</C> (left) to <C>1</C> (right) to place a sound. Without it, the engine picks a small random position inside <C>settings.width</C>.</P>
        <CopySnippet label="pan.ts" code={`// Sound follows the element's position on screen
const r = el.getBoundingClientRect();
const pan = ((r.left + r.width / 2) / innerWidth) * 2 - 1;
playSound("other.open", pan);`} />
      </> },
      { id: "when", title: "When to use sound", body: <Ul items={[
        "Confirm actions the user took: submit, send, like, add to cart.",
        "Mark state changes the user might miss: a new message, a finished upload.",
        "Keep it rare. Hover and scroll sounds get tiring fast.",
        <>Always give users a way to turn sound off. See <C>settings.muted</C>.</>,
      ]} /> },
    ],
  },
  {
    slug: "loops", group: "Using sounds", title: "Loops", icon: Repeat,
    desc: "Ambient beds and loading states that play until you stop them.",
    sections: [
      { id: "start-stop", title: "Start and stop", body: <>
        <P><C>playLoop(key)</C> starts a loop and returns an id. <C>stopLoop(id)</C> fades it out. It returns <C>null</C> if the key is not a loop sound.</P>
        <CopySnippet label="upload.ts" code={`import { playLoop, stopLoop, playSound } from "@/lib/ui-sounds";

const id = playLoop("loop.loading-dots");
await upload(file);
stopLoop(id);
playSound("feedback.success");`} />
      </> },
      { id: "stop-all", title: "Stop everything", body: <P><C>stopAllLoops()</C> stops every running loop, for example when the page is hidden or the user mutes sound.</P> },
      { id: "variation", title: "Variation", body: <P>Each cycle is built fresh, so a loop never repeats exactly. The first cycle starts at full level instead of fading in.</P> },
      { id: "tier", title: "Availability", body: <Note>The Loops category is premium. In the site library, premium loops play as recorded previews.</Note> },
    ],
  },
  {
    slug: "keyboard-sounds", group: "Using sounds", title: "Keyboard sounds", icon: Keyboard,
    desc: "30 tuned mechanical switches for typing feedback, with separate press and release.",
    sections: [
      { id: "press", title: "Press a key", body: <>
        <P><C>playKey(switch, kind, pan?, mode?)</C> plays one key. <C>kind</C> is <C>"key"</C>, <C>"space"</C>, <C>"enter"</C>, <C>"back"</C> or <C>"shift"</C>. Bigger keys sound deeper and rattle more.</P>
        <CopySnippet label="typing.ts" code={`import { playKey, playKeyUp } from "@/lib/ui-sounds";

const kind = (e: KeyboardEvent) =>
  e.key === " " ? "space" : e.key === "Enter" ? "enter" : e.key === "Backspace" ? "back" : e.key === "Shift" ? "shift" : "key";

input.addEventListener("keydown", (e) => { if (!e.repeat) playKey("holy-panda", kind(e), 0, "down"); });
input.addEventListener("keyup", (e) => playKeyUp("holy-panda", kind(e)));`} />
      </> },
      { id: "modes", title: "Press and release", body: <P>Leave <C>mode</C> out to play the full press and release in one go. Use <C>"down"</C> on keydown and <C>playKeyUp</C> on keyup to match the user's real timing.</P> },
      { id: "switches", title: "Switches", body: <P>The <C>switches</C> export lists all 30: <C>{"{ id, brand, name, desc }"}</C>. Linear switches are smooth and deep, tactile ones have a bump, clicky ones add a sharp click. Try them in the <Link className="text-foreground underline underline-offset-4" href="/playground">Playground</Link>.</P> },
      { id: "separate", title: "Separate from the main library", body: <P>The 150 keyboard sounds (Linear switches, Tactile and clicky switches, More keyboards) are kept apart from the {MAIN_TOTAL.toLocaleString()} UI sounds and play with <C>playSound</C> like any other key.</P> },
    ],
  },
  {
    slug: "settings-and-feel", group: "Using sounds", title: "Settings and feel", icon: SlidersHorizontal,
    desc: "One shared settings object controls the character of every sound.",
    sections: [
      { id: "set", title: "Change settings", body: <>
        <P>Change fields once at startup, or wire them to your app's settings screen. Changes apply to the next sound played.</P>
        <CopySnippet label="settings.ts" code={`import { settings } from "@/lib/ui-sounds";

settings.volume = 0.8;
settings.randomPitch = true;
settings.variation = 0.04;  // ±4%
settings.humanize = true;
settings.spatial = "3d";    // "off" | "stereo" | "3d"
settings.width = 0.7;
settings.space = 0.5;`} />
      </> },
      { id: "variation", title: "Pitch and variation", body: <P><C>pitch</C> shifts every sound; below 1 is lower and calmer. <C>randomPitch</C> and <C>variation</C> nudge each play a little, and <C>humanize</C> adds tiny timing, tone and level changes.</P> },
      { id: "space", title: "Space and placement", body: <>
        <P><C>spatial</C> picks <C>"off"</C>, <C>"stereo"</C> or <C>"3d"</C>. <C>width</C> sets how far sounds spread, and <C>space</C> adds room echo.</P>
        <P>Call <C>testSpatial()</C> to play one note on the left and one on the right, to check headphones.</P>
      </> },
      { id: "mute", title: "Muting", body: <P>Set <C>settings.muted = true</C> to silence everything. Save the user's choice, for example in <C>localStorage</C>, and restore it on load.</P> },
    ],
  },
  {
    slug: "custom-tones", group: "Using sounds", title: "Custom tones", icon: Music,
    desc: "Play a one-off tone from the same instruments the library uses.",
    sections: [
      { id: "synth", title: "playSynth", body: <>
        <P><C>playSynth(spec)</C> plays one note from a built-in instrument. Every field is optional.</P>
        <CopySnippet label="synth.ts" code={`import { playSynth } from "@/lib/ui-sounds";

playSynth({ kind: "bell", freq: 880, dur: 0.6 });
playSynth({ kind: "pluck", freq: 392, bright: 0.8, pan: -0.5 });`} />
      </> },
      { id: "kinds", title: "Instruments", body: <P><C>kind</C> is one of: <C>mar</C> (marimba, default), <C>wood</C>, <C>glass</C>, <C>bell</C>, <C>kal</C>, <C>pluck</C>, <C>steel</C>, <C>drum</C>, <C>ep</C>, <C>bowl</C>, <C>tick</C>, <C>thump</C>, <C>tone</C>, <C>nz</C> (noise), <C>orb</C>, <C>vox</C>, <C>sparkle</C>, <C>riser</C>.</P> },
      { id: "fields", title: "Fields", body: <Ref head={["Field", "Default", "What it does"]} rows={[
        ["freq", "523.25", "Pitch in hertz."],
        ["dur", "0.35", "Length in seconds."],
        ["level", "0.22", "Loudness of the note."],
        ["bright", "0.5", "Tone color, 0 (dark) to 1 (bright)."],
        ["pan", "null", "-1 left to 1 right; null keeps it centered."],
        ["to", "-", "End pitch for tone and nz sweeps."],
        ["type", '"sine"', "Oscillator or filter type for tone and nz."],
        ["gain", "2.2", "Overall gain of the voice."],
      ]} /> },
    ],
  },

  // ---------------- Reference ----------------
  {
    slug: "api", group: "Reference", title: "API reference", icon: Code,
    desc: "Every export of ui-sounds.js.",
    sections: [
      { id: "playing", title: "Playing", body: <Ref head={["Export", "What it does"]} rows={[
        ["playSound(key, pan?)", 'Plays a sound such as "cta.like". Returns the random pitch shift in cents, or null if the key does not exist.'],
        ["playSynth(spec?)", "Plays one note from a built-in instrument. See Custom tones."],
        ["testSpatial()", "Plays one note on the left, then one on the right."],
      ]} /> },
      { id: "loops", title: "Loops", body: <Ref head={["Export", "What it does"]} rows={[
        ["playLoop(key)", "Starts a loop sound and returns its id, or null."],
        ["stopLoop(id)", "Fades out one loop."],
        ["stopAllLoops()", "Stops every running loop."],
      ]} /> },
      { id: "keyboard", title: "Keyboard", body: <Ref head={["Export", "What it does"]} rows={[
        ["playKey(switch, kind, pan?, mode?)", 'Plays a key. kind: "key", "space", "enter", "back", "shift". mode: "down" plays only the press.'],
        ["playKeyUp(switch, kind, pan?)", "Plays only the release, for keyup events."],
        ["switches", "The 30 switches: { id, brand, name, desc }."],
      ]} /> },
      { id: "data", title: "Data", body: <Ref head={["Export", "What it does"]} rows={[
        ["settings", "Shared settings object. See Settings."],
        ["library", "Every sound in the file by category: [id, name, description, use, icon, play, loop?]."],
        ["SOUNDS", 'Every playable sound by key, e.g. SOUNDS["cta.like"].'],
      ]} /> },
    ],
  },
  {
    slug: "settings", group: "Reference", title: "Settings", icon: Settings2,
    desc: "Every field of the settings object, with defaults.",
    sections: [
      { id: "fields", title: "Fields", body: <Ref head={["Field", "Default", "What it does"]} rows={[
        ["volume", "0.8", "Master volume, 0 to 1."],
        ["pitch", "1", "Base pitch multiplier. Below 1 is lower and calmer."],
        ["randomPitch", "true", "Shift pitch a little on every play."],
        ["variation", "0.04", "How far random pitch can move, as a fraction (0.04 = ±4%)."],
        ["humanize", "true", "Tiny changes to timing, tone and loudness on every play."],
        ["spatial", '"3d"', '"off", "stereo" or "3d" placement.'],
        ["width", "0.7", "How far sounds spread left and right, 0 to 1."],
        ["space", "0.5", "Room echo, 0 to 1."],
        ["muted", "false", "Silence every sound."],
      ]} /> },
    ],
  },
  {
    slug: "sound-keys", group: "Reference", title: "Sound keys", icon: KeyRound,
    desc: "Every category and its key prefix. Each category has 50 sounds.",
    sections: GROUPS.map(([group, list]) => ({
      id: group.toLowerCase().replace(/[^a-z]+/g, "-"),
      title: group === "Keyboards" ? "Keyboards (separate)" : group,
      body: <Ref head={["Prefix", "Sounds", "Category"]} rows={list.map(([c, label]) => [`${c}.`, String(COUNT.get(c) ?? 0), label])} />,
    })),
  },
  {
    slug: "free-and-premium", group: "Reference", title: "Free and premium", icon: Gem,
    desc: "What you can use today, and how premium sounds play on this site.",
    sections: [
      { id: "free", title: "Free sounds", body: <P>150 sounds are free. They have a Copy code button in the library and play live from code.</P> },
      { id: "premium", title: "Premium sounds", body: <P>Premium sounds show a lock. On this site they play as pre-rendered previews, so their recipes are not shipped to the browser. See <Link className="text-foreground underline underline-offset-4" href="/pricing">Pricing</Link> for the packs.</P> },
    ],
  },
  {
    slug: "faq", group: "Reference", title: "FAQ", icon: CircleHelp,
    desc: "Common questions.",
    sections: [
      { id: "no-sound", title: "Why is there no sound?", body: <Ul items={[
        "Browsers block audio until the user interacts with the page. Play from a click or key press.",
        <>Check <C>settings.muted</C> and <C>settings.volume</C>.</>,
        <>Check the key. <C>playSound</C> returns <C>null</C> for unknown keys.</>,
      ]} /> },
      { id: "ssr", title: "Does it work with server rendering?", body: <P>Yes, as long as sounds are only played in the browser. In Next.js, call them from client components.</P> },
      { id: "size", title: "Does it add audio files to my bundle?", body: <P>No. Sounds are built from code at play time, so there are no audio files to load.</P> },
      { id: "browsers", title: "Which browsers are supported?", body: <P>Any modern browser with the Web Audio API: Chrome, Edge, Firefox and Safari.</P> },
    ],
  },
]
