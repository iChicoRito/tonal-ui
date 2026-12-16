"use client"

import { useSound } from "@/components/sound-provider"
import { Playground } from "@/sections/playground"

export function PlaygroundClient() {
  const { prefs, update, play, now, setMuted } = useSound()
  return <Playground prefs={prefs} update={update} play={play} now={now} setMuted={setMuted} />
}
