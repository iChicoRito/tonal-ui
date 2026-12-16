import type { Metadata } from "next"

import { PlaygroundClient } from "./playground-client"

export const metadata: Metadata = {
  title: "Playground",
}

export default function PlaygroundPage() {
  return <PlaygroundClient />
}
