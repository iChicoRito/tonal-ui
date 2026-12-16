import type { Metadata } from "next"

import { SoundsClient } from "./sounds-client"

export const metadata: Metadata = {
  title: "Sounds",
}

export default function SoundsPage() {
  return <SoundsClient />
}
