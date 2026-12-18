import catalog from "./catalog.json" with { type: "json" }
import type { Action, DB, Sound, Role } from "./types"

export type Tiers = { free: string[]; premium: string[] }
type Entry = Sound &
  (typeof catalog.sounds)[number] & {
    visibility: "Visible" | "Hidden"
    loop: string
    takes: number
    status: string
  }
type Job = {
  id: string
  scope: string
  type: string
  started: string
  startedBy: string
  failures: string[]
  retryKeys?: string[]
  canceled?: string
}
export type Library = { sounds: Entry[]; tiers: Tiers; draft: Tiers | null; jobs: Job[] }
export const categories = catalog.categories
const editors: Role[] = ["Owner", "Admin"]
const category = new Map(categories.map((c) => [c.code, c]))
const main = new Set(categories.filter((c) => c.group !== "Keyboards").map((c) => c.code))
const keys = new Set(catalog.sounds.filter((s) => main.has(s.code)).map((s) => s.id))

export function seed(db: DB) {
  db.tiers = { free: [...catalog.free], premium: [...catalog.premium] }
  db.draft = null
  db.sounds = catalog.sounds.map((s, i) => ({
    ...s,
    category: category.get(s.code)!.label,
    plan: "Ultra",
    downloads: 0,
    collection: main.has(s.code) ? "Main" : "Keyboard",
    visibility: i % 221 === 135 ? "Hidden" : "Visible",
    loop: s.loopLength ? "Yes" : "No",
    takes: 3 + (i % 4),
    status: "done",
  }))
  db.jobs = [
    {
      id: "JOB-003",
      scope: "cta",
      type: "previews",
      started: "2026-12-15T11:03:00Z",
      startedBy: "Studio",
      failures: ["cta.submit", "cta.primary"],
    },
    {
      id: "JOB-002",
      scope: "loop",
      type: "loops",
      started: "2026-12-14T09:30:00Z",
      startedBy: "Studio",
      failures: [],
    },
    {
      id: "JOB-001",
      scope: "All",
      type: "takes",
      started: "2026-12-12T08:15:00Z",
      startedBy: "Studio",
      failures: [],
    },
  ]
  refresh(db)
}

export function jobState(job: Job, now: number) {
  const elapsed = Date.parse(job.canceled || "") || now
  const progress = Math.max(0, Math.min(100, Math.floor((elapsed - Date.parse(job.started) - 2000) / 150)))
  const status = job.canceled
    ? "canceled"
    : progress === 100
      ? job.failures.length
        ? "failed"
        : "done"
      : progress
        ? "running"
        : "queued"
  const finished =
    job.canceled || (progress === 100 ? new Date(Date.parse(job.started) + 17000).toISOString() : "")
  return { ...job, progress, status, finished, failures: status === "failed" ? job.failures : [] }
}

export function applies(job: Job, s: Entry) {
  return job.retryKeys
    ? job.retryKeys.includes(s.id)
    : job.scope === "All" || job.scope === s.id || job.scope === s.code
}

export function soundRows(db: DB, now: number) {
  const jobs = db.jobs.map((j) => jobState(j, now)).filter((j) => j.status !== "canceled")
  return db.sounds.map((s) => {
    const job = jobs.find((j) => applies(j, s))
    const status =
      job?.status === "failed" && !job.failures.includes(s.id) ? "done" : (job?.status ?? s.status)
    return { ...s, status }
  })
}

export function refresh(db: DB) {
  db.sounds = soundRows(db, Date.now())
  const counts = new Map<string, number>()
  for (const d of db.downloads ?? []) counts.set(d.soundId, (counts.get(d.soundId) ?? 0) + 1)
  const free = new Set(db.tiers.free),
    premium = new Set(db.tiers.premium)
  for (const s of db.sounds) {
    s.downloads = counts.get(s.id) ?? 0
    s.plan = free.has(s.id) ? "Free" : premium.has(s.code) ? "Premium" : "Ultra"
  }
}

function validate(value: string, publish = false): Tiers {
  const { free, premium } = JSON.parse(value)
  for (const [list, allowed] of [
    [free, keys],
    [premium, main],
  ] as const) {
    if (!Array.isArray(list) || new Set(list).size !== list.length || list.some((k) => !allowed.has(k)))
      throw Error("Check category and free sound selections.")
  }
  if (publish && free.length !== 150) throw Error("Select exactly 150 free sounds.")
  return { free, premium }
}

function enqueue(
  db: DB,
  scope: string,
  type: string,
  started: string,
  startedBy: string,
  retryKeys?: string[],
) {
  if (!["takes", "previews", "loops"].includes(type)) throw Error("Choose a render type.")
  const matches = db.sounds.filter((s) => scope === "All" || s.code === scope || s.id === scope)
  if (!matches.length) throw Error("Choose a sound or category.")
  const id = "JOB-" + String(db.jobs.length + 1).padStart(3, "0")
  // Simulate occasional failures in batch jobs. Retries process only the failed subset.
  const failures = !retryKeys && matches.length > 1 && db.jobs.length % 2 === 1 ? [matches[1].id] : []
  const job = { id, scope, type, started, startedBy, failures, retryKeys }
  db.jobs.unshift(job)
  return { after: { id, scope, type, retryKeys }, message: id + " queued" }
}

export const actions: Record<string, Action> = {
  "Save details": {
    roles: editors,
    run(db, id, input) {
      const sound = db.sounds.find((s) => s.id === id)!
      const before = { name: sound.name, description: sound.description, useCase: sound.useCase }
      const after = {
        name: input.name.trim(),
        description: input.description.trim(),
        useCase: input.useCase.trim(),
      }
      if (Object.values(after).some((s) => !s)) throw Error("Complete all sound details.")
      Object.assign(sound, after)
      return { before, after }
    },
  },
  "Change visibility": {
    roles: editors,
    risky: true,
    run(db, id, input) {
      const sound = db.sounds.find((s) => s.id === id)!
      const before = sound.visibility
      sound.visibility = before === "Visible" ? "Hidden" : "Visible"
      return { before, after: sound.visibility }
    },
  },
  "Save draft": {
    roles: editors,
    run(db, id, input) {
      const before = db.draft ?? db.tiers
      db.draft = validate(input.tiers)
      return { before, after: db.draft }
    },
  },
  "Publish tiers": {
    roles: ["Owner"],
    risky: true,
    word: "PUBLISH",
    run(db, id, input) {
      const before = db.tiers
      db.tiers = validate(input.tiers, true)
      db.draft = null
      return { before, after: db.tiers }
    },
  },
  "Start job": {
    roles: editors,
    run(db, id, input, actor) {
      return enqueue(db, id, input.type, input.now, actor.email)
    },
  },
  "Cancel job": {
    roles: editors,
    risky: true,
    run(db, id, input) {
      const job = db.jobs.find((j) => j.id === id)!
      const before = jobState(job, Date.parse(input.now)).status
      if (!["queued", "running"].includes(before)) throw Error("Job already finished.")
      job.canceled = input.now
      return { before, after: "canceled" }
    },
  },
  "Retry failed items": {
    roles: editors,
    run(db, id, input, actor) {
      const job = db.jobs.find((j) => j.id === id)!
      const { failures } = jobState(job, Date.parse(input.now))
      if (!failures.length) throw Error("No failures to retry.")
      return enqueue(db, job.scope, job.type, input.now, actor.email, failures)
    },
  },
}
