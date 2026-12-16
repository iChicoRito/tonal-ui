import type { Metadata } from "next"

import { Docs } from "@/sections/docs"
import { PAGES } from "@/sections/docs-pages"

export function generateStaticParams() {
  return PAGES.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const doc = PAGES.find((p) => p.slug === slug) ?? PAGES[0]
  return { title: `${doc.title} · Docs` }
}

export default async function DocsSlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <Docs slug={slug} />
}
