import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { PAGES, type DocPage } from "@/sections/docs-pages"

const GROUP_ORDER = [...new Set(PAGES.map((p) => p.group))]

/** The docs page for the current URL: /docs and unknown slugs show the first page. */
export function currentDoc(): DocPage {
  const slug = location.pathname.replace(/^\/docs\/?/, "").replace(/\/$/, "")
  return PAGES.find((p) => p.slug === slug) ?? PAGES[0]
}

/** Highlights the section nearest the top of the screen. */
function useActiveId(ids: string[]) {
  const [active, setActive] = React.useState(ids[0])
  React.useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e)
    const io = new IntersectionObserver(
      (entries) => { const hit = entries.find((e) => e.isIntersecting); if (hit) setActive(hit.target.id) },
      { rootMargin: "-80px 0px -70% 0px" },
    )
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [ids])
  return active
}

function DocsSidebar({ page }: { page: DocPage }) {
  return (
    <div className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] self-start border-r border-border/60 lg:block"><ScrollArea className="h-full">
    <nav aria-label="Documentation" className="px-3 py-8">
      {GROUP_ORDER.map((group, gi) => (
        <div key={group} className={gi > 0 ? "mt-6" : ""}>
          <p className="mb-2 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60">{group}</p>
          <ul className="grid gap-0.5">
            {PAGES.filter((p) => p.group === group).map((p) => (
              <li key={p.slug}>
                <Button
                  variant={p === page ? "secondary" : "ghost"} size="sm"
                  className={`w-full justify-start gap-2.5 px-2.5 ${p === page ? "font-medium text-foreground" : "text-foreground/75 hover:text-foreground"}`}
                  render={<a href={`/docs/${p.slug}`} aria-current={p === page ? "page" : undefined} />} nativeButton={false}
                ><p.icon className="size-4 shrink-0 opacity-70" aria-hidden />{p.title}</Button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
    </ScrollArea></div>
  )
}

function OnThisPage({ page }: { page: DocPage }) {
  const ids = React.useMemo(() => page.sections.map((s) => s.id), [page])
  const active = useActiveId(ids)
  return (
    <div className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] self-start xl:block"><ScrollArea className="h-full">
    <nav aria-label="On this page" className="py-8 pr-4">
      <p className="mb-3 text-xs font-medium text-foreground">On this page</p>
      <ul className="grid gap-2 border-l border-border/60 text-sm">
        {page.sections.map((s) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              aria-current={active === s.id ? "location" : undefined}
              className={`-ml-px block border-l pl-3 transition-colors ${active === s.id ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            >{s.title}</a>
          </li>
        ))}
      </ul>
    </nav>
    </ScrollArea></div>
  )
}

function PrevNext({ page }: { page: DocPage }) {
  const i = PAGES.indexOf(page)
  const prev = PAGES[i - 1], next = PAGES[i + 1]
  const card = "group grid gap-1 rounded-lg border border-border/70 px-4 py-3 transition-colors hover:bg-muted/50"
  return (
    <div className="mt-16 grid gap-3 border-t border-border/60 pt-8 sm:grid-cols-2">
      {prev ? (
        <a href={`/docs/${prev.slug}`} className={card}>
          <span className="flex items-center gap-1 text-xs text-muted-foreground"><ChevronLeft className="size-3.5" aria-hidden />Previous</span>
          <span className="font-medium">{prev.title}</span>
        </a>
      ) : <span />}
      {next && (
        <a href={`/docs/${next.slug}`} className={`${card} text-right`}>
          <span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">Next<ChevronRight className="size-3.5" aria-hidden /></span>
          <span className="font-medium">{next.title}</span>
        </a>
      )}
    </div>
  )
}

export function Docs() {
  const page = currentDoc()
  return (
    <div data-docs className="grid lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)_14rem]">
      <DocsSidebar page={page} />
      <article className="min-w-0 px-4 pt-12 pb-16 sm:px-8 sm:pt-16 lg:px-12 lg:pt-8">
        <div className="mx-auto max-w-3xl">
          {/* Small screens have no sidebar: a page picker instead. */}
          <select
            aria-label="Documentation page"
            className="mb-8 h-9 w-full rounded-md border border-border bg-background px-3 text-sm lg:hidden"
            value={page.slug}
            onChange={(e) => location.assign(`/docs/${e.target.value}`)}
          >
            {GROUP_ORDER.map((g) => (
              <optgroup key={g} label={g}>{PAGES.filter((p) => p.group === g).map((p) => <option key={p.slug} value={p.slug}>{p.title}</option>)}</optgroup>
            ))}
          </select>
          <p className="text-sm text-muted-foreground">Docs <span aria-hidden>/</span> {page.group}</p>
          <h1 className="mt-2 font-heading text-4xl font-semibold tracking-tight">{page.title}</h1>
          <p className="mt-3 text-lg text-muted-foreground">{page.desc}</p>
          {page.sections.map((s) => (
            <section key={s.id} id={s.id} className="mt-12 grid scroll-mt-20 gap-4">
              <h2 className="group font-heading text-2xl font-semibold tracking-tight">
                <a href={`#${s.id}`}>{s.title}<span aria-hidden className="ml-2 text-muted-foreground/0 transition-colors group-hover:text-muted-foreground">#</span></a>
              </h2>
              {s.body}
            </section>
          ))}
          <PrevNext page={page} />
        </div>
      </article>
      <OnThisPage page={page} />
    </div>
  )
}
