import type { Metadata } from "next"

import { Docs } from "@/sections/docs"
import { PAGES } from "@/sections/docs-pages"

export const metadata: Metadata = {
  title: `${PAGES[0].title} · Docs`,
}

export default function DocsIndexPage() {
  return <Docs slug={PAGES[0].slug} />
}
