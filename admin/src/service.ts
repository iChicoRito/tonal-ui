import * as customer from "./customer-service"
import * as library from "./library-service"
import * as insight from "./insight-service"
import type { Action, DB, Input, Role } from "./types"

const actions: Record<string, Action> = { ...customer.actions, ...library.actions, ...insight.actions }
export const development = process.env.NODE_ENV === "development"
export const reset = "Reset demo"
export function confirmation(action: string) {
  if (action === reset) return { word: "RESET", risky: true }
  const { risky, word } = actions[action] ?? {}
  return { word, risky: risky || !!word }
}
function seed() {
  const db = { audit: [] } as unknown as DB
  customer.seed(db)
  library.seed(db)
  insight.seed(db)
  return db
}
function admin(db: DB, role: Role) {
  const actor = db.admins.find((a) => a.role === role && a.twoStep && !a.signedOut)
  if (!actor) throw Error("No signed-in administrator with two-step login for this role.")
  return actor
}
function view(db: DB, role: Role) {
  customer.refresh(db)
  library.refresh(db)
  insight.refresh(db)
  const actor = admin(db, role)
  if (role === "Support") {
    customer.redact(db)
    insight.redact(db)
    db.audit = []
    db.jobs = []
    db.draft = null
  }
  return { actor, db }
}
export type Session = ReturnType<typeof view>
export type Simulation = "Normal" | "Occasional errors" | "Error" | "Empty"
export const demo = {
  role(): Role {
    const r = development ? sessionStorage.getItem("admin-role") : null
    return r === "Admin" || r === "Support" ? r : "Owner"
  },
  switchRole(role: Role) {
    if (development) sessionStorage.setItem("admin-role", role)
  },
}
async function latency(mode: Simulation) {
  await new Promise((r) => setTimeout(r, 160 + Math.random() * 200))
  if (mode === "Error" || (mode === "Occasional errors" && Math.random() < 0.15))
    throw Error("DEMO_ERROR · Simulated service interruption. Please retry.")
}

// Keep the mutation and its audit record in the same browser transaction.
function store<T>(task: (db: DB) => T, write = false, clear = false): Promise<T> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("tonal-admin-v1", 1)
    request.onupgradeneeded = () => request.result.createObjectStore("demo")
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const conn = request.result
      const tx = conn.transaction("demo", "readwrite")
      const data = tx.objectStore("demo")
      const lookup = data.get("state")
      let result: T
      tx.oncomplete = () => resolve(result)
      tx.onabort = () => reject(tx.error ?? Error("Unable to save demo data."))
      lookup.onsuccess = () => {
        try {
          const db: DB = clear || !lookup.result ? seed() : lookup.result
          result = task(db)
          if (write || !lookup.result) data.put(db, "state")
        } catch (error) {
          reject(error)
          tx.abort()
        }
      }
      conn.close()
    }
  })
}
export async function load(mode: Simulation): Promise<Session> {
  await latency(mode)
  const role = demo.role()
  return view(await store((db) => db), role)
}
function value(data: unknown) {
  return typeof data === "string" ? data : JSON.stringify(data ?? null)
}
export async function perform(action: string, id: string, input: Input, mode: Simulation) {
  await latency(mode)
  const role = demo.role()
  if (action === reset) {
    if (role !== "Owner" || input.confirmation !== "RESET") throw Error("Owner confirmation required.")
    return { session: view(await store((db) => db, true, true), role), message: "Demo data restored" }
  }
  const { db, message } = await store((db) => {
    const actor = admin(db, role),
      spec = actions[action]
    if (!spec?.roles.includes(actor.role)) throw Error("This action is unavailable for your role.")
    if ((spec.risky || spec.word) && !input.reason?.trim()) throw Error("A reason is required.")
    if (spec.word && input.confirmation !== spec.word) throw Error("Confirmation does not match.")
    const time = new Date().toISOString()
    const change = spec.run(db, id, { ...input, now: time }, actor)
    db.audit.unshift({
      id: "LOG-" + time + "-" + db.audit.length,
      time,
      admin: actor.email,
      action,
      target: id,
      reason: input.reason || "",
      userId: change.userId ?? db.users.find((u) => u.id === id)?.id,
      before: value(change.before),
      after: value(change.after),
    })
    return { db, message: change.message }
  }, true)
  return { session: view(db, role), message: message || action + " completed" }
}
export function search(db: DB, q: string) {
  const term = q.trim().toLowerCase()
  const hit = (s: string) => s.toLowerCase().includes(term)
  return !term
    ? []
    : [
        ...db.users
          .filter((u) => u.status !== "deleted" && hit(u.email))
          .slice(0, 5)
          .map((u) => ({ page: "users", id: u.id, text: u.email })),
        ...db.orders
          .filter((o) => hit(o.id))
          .slice(0, 5)
          .map((o) => ({ page: "orders", id: o.id, text: o.id + " · " + o.plan + " · " + o.status })),
        ...db.sounds
          .filter((s) => hit(s.id) || hit(s.name))
          .slice(0, 5)
          .map((s) => ({ page: "sounds", id: s.id, text: s.name + " · " + s.id })),
      ]
}
