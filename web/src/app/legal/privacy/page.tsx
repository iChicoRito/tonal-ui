import type { Metadata } from "next"

import { PrivacyContent } from "@/sections/legal"

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for tonal/ui.",
}

export default function PrivacyPage() {
  return <PrivacyContent />
}
