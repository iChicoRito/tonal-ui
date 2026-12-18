import { useEffect, useState, useEffectEvent } from "react"
import {
  AudioLines,
  LayoutDashboard,
  Users,
  UsersRound,
  Inbox,
  Lightbulb,
  Receipt,
  CalendarSync,
  KeyRound,
  Tags,
  Library,
  Layers,
  Workflow,
  Rocket,
  Download,
  ChartNoAxesCombined,
  Fingerprint,
  ShieldCheck,
  History,
  Mail,
  Settings,
  Lock,
  Search,
  Moon,
  Sun,
  ChevronRight,
  ChevronsUpDown,
  SearchX,
  type LucideIcon,
} from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Kbd } from "@/components/ui/kbd"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge, Choice, EmptyState, Field, Section } from "@/shared"
import { development, search, type Simulation } from "./service"
import type { Role, ScreenProps } from "./types"

type Item = [string, string, LucideIcon, ("all" | "owner" | "staff")?, boolean?]
export const groups: Record<string, Item[]> = {
  Overview: [["dashboard", "Dashboard", LayoutDashboard, "all"]],
  Customers: [
    ["users", "Users", Users, "all"],
    ["teams", "Team seats", UsersRound, "all"],
    ["support", "Support inbox", Inbox, "all"],
    ["requests", "Sound requests", Lightbulb, "staff", true],
  ],
  Billing: [
    ["orders", "Orders and payments", Receipt, "all"],
    ["subscriptions", "Subscriptions", CalendarSync],
    ["licenses", "License keys", KeyRound, "all"],
    ["coupons", "Coupons and promos", Tags, "staff", true],
  ],
  Library: [
    ["sounds", "Sound library", Library, "all"],
    ["tiers", "Tier manager", Layers],
    ["jobs", "Render jobs", Workflow],
    ["releases", "Release manager", Rocket, "staff", true],
  ],
  Insights: [
    ["downloads", "Downloads and usage", Download],
    ["analytics", "Analytics", ChartNoAxesCombined, "staff", true],
    ["leaks", "Leak tracking", Fingerprint, "staff", true],
  ],
  Settings: [
    ["admins", "Admin roles", ShieldCheck, "owner"],
    ["audit", "Audit log", History],
    ["emails", "Emails", Mail, "staff", true],
    ["settings", "Site settings", Settings, "owner", true],
    ["security", "Security center", Lock, "owner", true],
  ],
}
export function allowed(item: Item, role: Role) {
  return role === "Owner" || item[3] === "all" || (role === "Admin" && item[3] !== "owner")
}
export function Navigation({ page, go, role }: { page: string; go: ScreenProps["go"]; role: Role }) {
  const { setOpenMobile, setOpen } = useSidebar()
  const resize = useEffectEvent((wide: boolean) => setOpen(wide))
  useEffect(() => {
    const media = matchMedia("(min-width: 1100px)")
    const adapt = () => resize(media.matches)
    adapt()
    media.addEventListener("change", adapt)
    return () => media.removeEventListener("change", adapt)
  }, [])
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-16 justify-center">
        <SidebarMenuButton
          className="h-10 gap-3 font-bold text-lg tracking-tight"
          onClick={() => go("dashboard")}
          aria-label="tonal/ui home"
        >
          <AudioLines className="size-5! text-primary" />
          <span>
            tonal/ui <span className="text-muted-foreground font-medium text-sm ml-1">Admin</span>
          </span>
        </SidebarMenuButton>
      </SidebarHeader>
      <SidebarContent className="overflow-hidden">
        <ScrollArea className="min-h-0 flex-1">
          <div className="flex flex-col gap-1 pb-6">
        {Object.entries(groups).map(([group, list]) => {
          const entries = list.filter((v) => allowed(v, role))
          return (
            entries.length > 0 && (
              <SidebarGroup key={group} className="py-0">
                <SidebarGroupLabel className="text-xs font-semibold">{group}</SidebarGroupLabel>
                <SidebarMenu>
                  {entries.map(([slug, label, Icon, , soon]) => (
                    <SidebarMenuItem key={slug}>
                      <SidebarMenuButton
                        className="h-9 gap-2.5 font-medium data-active:font-semibold data-active:text-primary"
                        tooltip={label}
                        isActive={page === slug}
                        onClick={() => {
                          go(slug)
                          setOpenMobile(false)
                        }}
                      >
                        <Icon />
                        <span>{label}</span>
                        {soon && (
                          <span
                            className="ml-auto text-[10px] text-muted-foreground"
                            aria-label="Coming soon"
                          >
                            Soon
                          </span>
                        )}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroup>
            )
          )
        })}
          </div>
        </ScrollArea>
      </SidebarContent>
    </Sidebar>
  )
}
type BarProps = ScreenProps & {
  mode: Simulation
  simulate: (m: Simulation) => void
  switchTo: (role: Role) => void
}
export function Bar({ db, actor, go, run, mode, simulate, switchTo, page }: BarProps) {
  const [menu, open] = useState(""),
    [q, query] = useState(""),
    [dark, setDark] = useState(false)
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"))
    function key(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault()
        open("search")
      }
    }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  }, [])
  const results = search(db, q)
  const section = Object.keys(groups).find((g) => groups[g].some((i) => i[0] === page))
  const env = process.env.NEXT_PUBLIC_ADMIN_ENV || "Development"
  return (
    <header className="sticky top-0 z-20 flex h-16 gap-2 items-center border-b bg-background/95 backdrop-blur px-3 lg:px-7">
      <SidebarTrigger />
      <span className="hidden lg:inline border-l ml-1 pl-4 font-medium text-muted-foreground">{section}</span>
      <Button
        variant="outline"
        aria-label="Global search"
        onClick={() => {
          query("")
          open("search")
        }}
        className="md:ml-4 md:w-52 xl:w-72 justify-start text-muted-foreground"
      >
        <Search />
        <span className="hidden md:inline">Search…</span>
        <Kbd className="hidden md:inline-flex ml-auto">Ctrl K</Kbd>
      </Button>
      <span className="ml-auto hidden min-[460px]:inline-flex gap-1.5 items-center rounded-full border px-2.5 py-1 text-xs">
        <span className="size-1.5 rounded-full bg-amber-500" />
        {env}
      </span>
      <Button
        className="max-[459px]:ml-auto"
        variant="ghost"
        size="icon"
        aria-label="Toggle theme"
        onClick={() => {
          document.documentElement.classList.toggle("dark", !dark)
          localStorage.setItem("admin-theme", dark ? "light" : "dark")
          setDark(!dark)
        }}
      >
        {dark ? <Sun /> : <Moon />}
      </Button>
      {development && (
        <Choice
          label="Switch role"
          value={actor.role}
          onChange={(v) => switchTo(v as Role)}
          options={["Owner", "Admin", "Support"]}
        />
      )}
      <Button variant="ghost" aria-label="Admin menu" onClick={() => open("account")} className="px-1">
        <span className="size-8 text-sm rounded-full bg-primary/10 text-primary grid place-items-center uppercase">
          {actor.email.slice(0, 2)}
        </span>
        <ChevronsUpDown className="hidden sm:block" />
      </Button>
      <Dialog
        open={!!menu}
        onOpenChange={(v) => {
          if (!v) open("")
        }}
      >
        <DialogContent
          className={
            menu === "search"
              ? "gap-0 overflow-hidden rounded-xl p-0 sm:max-w-lg"
              : "gap-0 overflow-hidden rounded-xl p-0 sm:max-w-md"
          }
        >
          {menu === "search" ? (
            <>
              <DialogTitle className="sr-only">Search</DialogTitle>
              <div className="flex items-center gap-2.5 border-b px-4 py-3 pr-12">
                <Search className="size-4 shrink-0 text-muted-foreground" />
                <Input
                  autoFocus
                  placeholder="Email, order ID or sound"
                  value={q}
                  onChange={(e) => query(e.target.value)}
                  className="h-8 border-0 bg-transparent px-0 shadow-none focus-visible:border-transparent focus-visible:ring-0 dark:bg-transparent"
                />
              </div>
              <div className="max-h-[55dvh] overflow-auto p-2">
                {!q && (
                  <p className="px-3 py-8 text-center text-xs text-muted-foreground">
                    Type an email, order ID, or sound key to jump directly to a record.
                  </p>
                )}
                {results.map((r) => (
                  <button
                    key={r.page + r.id}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-muted"
                    onClick={() => {
                      open("")
                      go(r.page, r.id)
                    }}
                  >
                    <span className="w-16 shrink-0 rounded-md bg-muted px-2 py-0.5 text-center text-xs font-medium capitalize text-muted-foreground">
                      {r.page}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{r.text}</span>
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground/60" />
                  </button>
                ))}
                {q && !results.length && (
                  <EmptyState icon={SearchX} title="No matching records" className="border-0 py-10">
                    Try an email, order ID or sound key.
                  </EmptyState>
                )}
              </div>
            </>
          ) : (
            <>
              <DialogHeader className="border-b px-6 pt-5 pb-4 pr-14">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-medium uppercase text-primary">
                    {actor.email.slice(0, 2)}
                  </span>
                  <div className="min-w-0 grid gap-1">
                    <DialogTitle className="truncate text-base font-semibold tracking-tight">
                      {actor.email}
                    </DialogTitle>
                    <DialogDescription className="flex flex-wrap items-center gap-1.5" render={<div />}>
                      <Badge value={actor.role} />
                      <span className="text-xs text-muted-foreground">
                        {env} · Mock data
                      </span>
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>
              <div className="grid gap-5 px-6 py-5">
                {development && (
                  <Section title="Workspace" surface>
                    <Field label="Service simulation">
                      <Choice
                        label="Service simulation"
                        className="w-full"
                        value={mode}
                        onChange={(v) => {
                          open("")
                          simulate(v as Simulation)
                        }}
                        options={["Normal", "Occasional errors", "Empty", "Error"]}
                      />
                    </Field>
                  </Section>
                )}
                {actor.role === "Owner" && (
                  <Section
                    title="Reset demo"
                    tone="danger"
                    note="Restore all seeded customers, orders, tiers, and audit history."
                  >
                    <Button
                      size="sm"
                      variant="destructive"
                      className="justify-self-start"
                      onClick={() => {
                        open("")
                        void run("Reset demo", "All local changes")
                      }}
                    >
                      Reset demo
                    </Button>
                  </Section>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </header>
  )
}
