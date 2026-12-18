import type { Metadata } from "next"

import { TermsContent } from "@/sections/legal"

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of Service for tonal/ui.",
}

export default function TermsPage() {
  return <TermsContent />
}
