"use client"

import { useSound } from "@/components/sound-provider"
import { Library } from "@/sections/library"

export function SoundsClient() {
  const { prefs, update, playCard, now } = useSound()
  return <Library prefs={prefs} update={update} play={playCard} now={now} />
}
