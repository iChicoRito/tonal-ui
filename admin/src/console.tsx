"use client"
import { useEffect, useState, useRef } from "react"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import { groups, allowed, Navigation, Bar } from "./navigation"
import { confirmation, demo, load, perform, reset, type Simulation, type Session } from "./service"
import type { Role, ScreenProps, Input as Fields } from "./types"
import Customers from "./customers"
import Library from "./library"
import Insights from "./insights"
import { Clock3 } from "lucide-react"

type Prompt = { action: string; id: string; word?: string; answer: (fields: Fields | null) => void }
function Confirm({ action, id, word, answer }: Prompt) {
  return (
    <Dialog
      open
      onOpenChange={(o) => {
        if (!o) answer(null)
      }}
    >
      <DialogContent>
        <DialogTitle>{action}</DialogTitle>
        <DialogDescription className="break-all">
          {action === reset
            ? "This permanently replaces all local demo changes, including the audit history."
            : id}
        </DialogDescription>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            answer(Object.fromEntries(new FormData(e.currentTarget)) as Fields)
          }}
        >
          {action !== reset && (
            <label className="grid gap-2">
              Reason
              <Input required name="reason" pattern=".*\S.*" />
            </label>
          )}
          {word && (
            <label className="grid gap-2">
              Type {word}
              <Input required autoComplete="off" name="confirmation" pattern={word} />
            </label>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => answer(null)}>
              Cancel
            </Button>
            <Button type="submit">Confirm</Button>
          </div>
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
      <div role="alert" className="m-10 space-y-4">
        <p>{error}</p>
        <Button onClick={() => reload()}>Retry</Button>
      </div>
    )
  if (!session)
    return (
      <div role="status" className="p-10 grid gap-6 animate-pulse">
        Loading workspace…
        <div className="h-24 rounded-xl bg-muted" />
        <div className="h-80 rounded-xl bg-muted" />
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
                <Button onClick={() => go("dashboard")}>Back to dashboard</Button>
              ) : item[4] ? (
                <div className="p-16 border rounded-xl grid justify-items-center gap-4 text-muted-foreground">
                  <Clock3 />
                  <p>Coming soon</p>
                </div>
              ) : mode === "Empty" ? (
                <div className="text-center p-10">
                  No records yet.{" "}
                  <Button variant="link" onClick={() => reload()}>
                    Show demo data
                  </Button>
                </div>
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
