"use client"

import { useSound } from "@/components/sound-provider"
import { Hero } from "@/sections/hero"
import { HowItWorks } from "@/sections/how"
import { SoundShowcase } from "@/sections/library"

export function HomeClient() {
  const { prefs, update, play, playCard, now, playing } = useSound()
  return (
    <>
      <Hero play={play} now={now} playing={playing} />
      <SoundShowcase prefs={prefs} update={update} play={playCard} now={now} />
      <HowItWorks />
    </>
  )
}
