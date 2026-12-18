"use client"
import { useEffect, useState, useRef } from "react"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogHeader, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState, Field } from "@/shared"
import { groups, allowed, Navigation, Bar } from "./navigation"
import { confirmation, demo, load, perform, reset, type Simulation, type Session } from "./service"
import type { Role, ScreenProps, Input as Fields } from "./types"
import Customers from "./customers"
import Library from "./library"
import Insights from "./insights"
import { Clock3, DatabaseZap, Inbox, ShieldAlert, ShieldX, TriangleAlert } from "lucide-react"

type Prompt = { action: string; id: string; word?: string; answer: (fields: Fields | null) => void }
function Confirm({ action, id, word, answer }: Prompt) {
  const destructive = action === reset || /delete|ban|revoke|remove|cancel|suspend|downgrade/i.test(action)
  return (
    <Dialog
      open
      onOpenChange={(o) => {
        if (!o) answer(null)
      }}
    >
      <DialogContent className="gap-0 overflow-hidden rounded-xl p-0 sm:max-w-md">
        <DialogHeader className="gap-2 border-b px-6 pt-5 pb-4 pr-14">
          <div className="flex items-center gap-2.5">
            <span
              className={
                "grid size-7 shrink-0 place-items-center rounded-md border " +
                (destructive
                  ? "border-destructive/25 bg-destructive/10 text-destructive"
                  : "border-border bg-muted text-muted-foreground")
              }
            >
              {destructive ? <TriangleAlert className="size-4" /> : <ShieldAlert className="size-4" />}
            </span>
            <DialogTitle className="text-base font-semibold tracking-tight">{action}</DialogTitle>
          </div>
          <DialogDescription className="break-words">
            {action === reset ? (
              "This permanently replaces all local demo changes, including the audit history."
            ) : (
              <>
                Target:{" "}
                <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">{id}</code>
              </>
            )}
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            answer(Object.fromEntries(new FormData(e.currentTarget)) as Fields)
          }}
        >
          <div className="grid gap-4 px-6 py-5">
            {action !== reset && (
              <Field label="Reason">
                <Input required name="reason" pattern=".*\S.*" placeholder="Why is this change needed?" />
              </Field>
            )}
            {word && (
              <Field label={`Type ${word}`}>
                <Input required autoComplete="off" name="confirmation" pattern={word} placeholder={word} />
              </Field>
            )}
          </div>
          <DialogFooter className="mx-0 mb-0 rounded-b-xl border-t bg-muted/35 px-6 py-3.5">
            <Button type="button" variant="outline" onClick={() => answer(null)}>
              Cancel
            </Button>
            <Button type="submit" variant={destructive ? "destructive" : "default"}>
              Confirm
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
function current() {
  return {
    page: location.pathname.slice(1) || "dashboard",
    id: new URLSearchParams(location.search).get("id") || "",
  }
}
export default function Console() {
  const [route, show] = useState({ page: "dashboard", id: "" })
  const [mode, simulate] = useState<Simulation>("Normal")
  const [session, setSession] = useState<Session>()
  const [error, fail] = useState(""),
    [attempt, retry] = useState(0)
  const [prompt, ask] = useState<Prompt>(),
    busy = useRef(false)
  const [working, work] = useState(false)
  useEffect(() => {
    function back() {
      show(current())
    }
    back()
    window.addEventListener("popstate", back)
    document.documentElement.classList.toggle(
      "dark",
      (localStorage.getItem("admin-theme") ??
        (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")) === "dark",
    )
    return () => window.removeEventListener("popstate", back)
  }, [])
  useEffect(() => {
    let active = true
    load(mode)
      .then((s) => {
        if (active) setSession(s)
      })
      .catch((e) => {
        if (active) fail(e.message)
      })
    return () => {
      active = false
    }
  }, [attempt, mode])
  function reload(next: Simulation = "Normal") {
    fail("")
    setSession(undefined)
    simulate(next)
    retry((n) => n + 1)
  }
  if (error)
    return (
      <div role="alert" className="grid min-h-dvh place-items-center p-6">
        <EmptyState
          icon={TriangleAlert}
          title="Could not load the workspace"
          className="max-w-md"
          action={<Button onClick={() => reload()}>Retry</Button>}
        >
          {error}
        </EmptyState>
      </div>
    )
  if (!session)
    return (
      <div role="status" aria-label="Loading workspace" className="flex min-h-dvh">
        <div className="hidden w-64 shrink-0 flex-col gap-3 border-r p-4 min-[1100px]:flex">
          <Skeleton className="mb-4 h-8 w-36" />
          {Array.from({ length: 6 }, (_, g) => (
            <div key={g} className="grid gap-2 pb-3">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-7 w-full" />
              <Skeleton className="h-7 w-4/5" />
            </div>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-16 items-center gap-3 border-b px-3 lg:px-7">
            <Skeleton className="size-7" />
            <Skeleton className="h-9 w-52 xl:w-72" />
            <Skeleton className="ml-auto h-7 w-24 rounded-full" />
            <Skeleton className="size-8 rounded-full" />
          </div>
          <div className="mx-auto grid w-full max-w-[1680px] gap-5 p-4 md:p-7 lg:p-8">
            <Skeleton className="h-8 w-48" />
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,12rem),1fr))] gap-3">
              {Array.from({ length: 4 }, (_, i) => (
                <Skeleton key={i} className="h-24 rounded-xl" />
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <Skeleton className="h-9 w-64" />
              <Skeleton className="h-9 w-28" />
              <Skeleton className="h-9 w-28" />
            </div>
            <div className="grid gap-3 rounded-xl border p-4">
              {Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="flex gap-4">
                  <Skeleton className="h-4 flex-1" />
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-20" />
                </div>
              ))}
            </div>
          </div>
        </div>
        <span className="sr-only">Loading workspace…</span>
      </div>
    )
  const { actor } = session,
    { page, id } = route
  const item = Object.values(groups)
    .flat()
    .find((i) => i[0] === page)
  function go(page: string, id = "") {
    history.pushState(
      null,
      "",
      "/" + (page === "dashboard" ? "" : page) + (id ? "?id=" + encodeURIComponent(id) : ""),
    )
    if (page !== route.page) window.scrollTo(0, 0)
    show({ page, id })
  }
  function switchTo(role: Role) {
    demo.switchRole(role)
    go("dashboard")
    reload()
  }
  const run: ScreenProps["run"] = async (action, target, input = {}) => {
    if (busy.current) {
      toast.add({ title: "Please wait for the current action to finish." })
      return false
    }
    busy.current = true
    try {
      const { risky, word } = confirmation(action)
      if (risky) {
        const fields = await new Promise<Fields | null>((resolve) =>
          ask({
            action,
            id: target,
            word,
            answer: (v) => {
              ask(undefined)
              resolve(v)
            },
          }),
        )
        if (!fields) return false
        input = { ...input, ...fields }
      }
      work(true)
      const { session, message } = await perform(action, target, input, mode)
      setSession(session)
      toast.add({ title: message, type: "success" })
      if (action === reset) go("dashboard")
      return true
    } catch (e) {
      toast.add({ type: "error", title: e instanceof Error ? e.message : "Unable to save changes" })
      return false
    } finally {
      busy.current = false
      work(false)
    }
  }
  const props = { ...session, go, run, page, id }
  const Screen = ["users", "orders", "teams", "subscriptions", "licenses"].includes(page)
    ? Customers
    : ["sounds", "tiers", "jobs"].includes(page)
      ? Library
      : Insights
  const permitted = item && allowed(item, actor.role)
  return (
    <TooltipProvider>
      <Toaster>
        <SidebarProvider style={{ "--sidebar-width": "16rem" } as React.CSSProperties}>
          <Navigation page={page} go={go} role={actor.role} />
          <SidebarInset className="min-w-0">
            <Bar {...props} mode={mode} simulate={reload} switchTo={switchTo} />
            <div className="p-4 md:p-7 lg:p-8 w-full max-w-[1680px] mx-auto space-y-5">
              <h1 className="text-2xl font-bold tracking-tight">
                {!item ? "Page not found" : permitted ? item[1] : "Access restricted"}
              </h1>
              {!permitted ? (
                <EmptyState
                  icon={ShieldX}
                  title={item ? "You do not have access to this page" : "This page does not exist"}
                  className="py-16"
                  action={<Button onClick={() => go("dashboard")}>Back to dashboard</Button>}
                />
              ) : item[4] ? (
                <EmptyState icon={Clock3} title="Coming soon" className="py-16">
                  This page is planned but not built yet.
                </EmptyState>
              ) : mode === "Empty" ? (
                <EmptyState
                  icon={Inbox}
                  title="No records yet"
                  className="py-16"
                  action={
                    <Button variant="outline" onClick={() => reload()}>
                      <DatabaseZap />
                      Show demo data
                    </Button>
                  }
                />
              ) : (
                <Screen key={page} {...props} />
              )}
            </div>
          </SidebarInset>
          {prompt && <Confirm {...prompt} />}
          {working && (
            <div role="status" className="fixed z-[100] top-0 h-1 bg-primary inset-x-0 animate-pulse">
              <span className="sr-only">Saving…</span>
            </div>
          )}
        </SidebarProvider>
      </Toaster>
    </TooltipProvider>
  )
}
