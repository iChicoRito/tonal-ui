import type { Metadata } from "next"

import { AppShell } from "@/components/app-shell"
import { SoundProvider } from "@/components/sound-provider"
import { CATEGORY_TONE_CSS } from "@/lib/catalog"
import "@/index.css"

export const metadata: Metadata = {
  title: {
    default: "Tonal UI sounds",
    template: "%s · Tonal UI sounds",
  },
  description: "3,000 UI sounds synthesized with the Web Audio API.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" data-material="solid" suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: CATEGORY_TONE_CSS }} />
      </head>
      <body>
        <SoundProvider>
          <AppShell>{children}</AppShell>
        </SoundProvider>
      </body>
    </html>
  )
}
