"use client"
import { useEffect, useRef, useState } from "react"
import { Play, Plus, ChevronRight } from "lucide-react"
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from "recharts"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge, Detail, Grid, Stats } from "@/shared"
import { applies, categories, jobState, soundRows, type Tiers } from "./library-service"
import type { ScreenProps } from "./types"

const count = (n: number) => n.toLocaleString("en-US")
const groups = Array.from(new Set(categories.map((c) => c.group)))
const heading = "font-semibold text-base"
const stack = "grid gap-2 text-sm font-medium"
const actions = "flex flex-wrap gap-2"
const date = (s: string) => (s ? new Date(s).toLocaleString() : "—")

export default function Library(props: ScreenProps) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    setNow(Date.now())
    if (props.page === "tiers" || !props.db.jobs.some((j) => !jobState(j, Date.now()).finished)) return
    const timer = setInterval(() => {
      const time = Date.now()
      setNow(time)
      if (props.db.jobs.every((j) => jobState(j, time).finished)) clearInterval(timer)
    }, 750)
    return () => clearInterval(timer)
  }, [props.db.jobs, props.page])
  if (props.page === "tiers") return <TierManager {...props} />
  if (props.page === "jobs") return <Jobs {...props} now={now} />
  return <Sounds {...props} now={now} />
}

function Player({ preview }: { preview: string }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [sample, setSample] = useState(!preview)
  const [error, setError] = useState(false)
  async function play() {
    const player = audio.current!
    setError(false)
    player.src = sample
      ? "/sample.wav"
      : (process.env.NEXT_PUBLIC_WEB_ORIGIN || "http://localhost:3000") + "/api/sounds/" + preview
    try {
      await player.play()
    } catch {
      if (!player.isConnected) return
      if (!sample) {
        setSample(true)
        player.src = "/sample.wav"
        try {
          await player.play()
          return
        } catch {}
      }
      setError(true)
    }
  }
  return (
    <div className={stack}>
      <audio ref={audio} controls className="h-10 w-full" />
      <Button variant="outline" onClick={play}>
        <Play />
        {sample ? "Play sample" : "Play preview"}
      </Button>
      {sample && <p className="text-muted-foreground">Sample audio · Original preview unavailable</p>}
      {error && <p role="alert">Audio failed. Press play to retry.</p>}
    </div>
  )
}

function Sounds({ db, id, go, run, actor, now }: ScreenProps & { now: number }) {
  const rows = soundRows(db, now)
  const s = rows.find((r) => r.id === id)
  const edit = actor.role !== "Support"
  const close = () => go("sounds")
  const downloads = db.downloads.filter((d) => d.soundId === id)
  const weeks = Array.from({ length: 6 }, (_, i) => ({
    label: i === 5 ? "Now" : "−" + (5 - i) + "w",
    downloads: downloads.filter((d) => Math.floor((now - Date.parse(d.date)) / 604800000) === 5 - i).length,
  }))
  return (
    <>
      <Stats
        items={[
          { label: "Main", value: count(rows.filter((r) => r.collection === "Main").length) },
          { label: "Keyboard", value: count(rows.filter((r) => r.collection === "Keyboard").length) },
          { label: "Render failures", value: rows.filter((r) => r.status === "failed").length },
          { label: "Hidden sounds", value: rows.filter((r) => r.visibility === "Hidden").length },
        ]}
      />
      <Grid
        rows={rows}
        columns={{
          name: "Name",
          id: "Key",
          category: "Category",
          collection: "Collection",
          plan: "Plan",
          status: "Render status",
          takes: "Takes",
          loop: "Loop",
          downloads: "Downloads",
          visibility: "Visibility",
        }}
        filters={["collection", "category", "plan", "status", "loop", "visibility"]}
        render={{ plan: (r) => <Badge value={r.plan} />, status: (r) => <Badge value={r.status} /> }}
        onOpen={(r) => go("sounds", r.id)}
      />
      {s && (
        <Detail title={s.name} onClose={close}>
          <div className="space-y-5" key={id}>
            <div className="flex items-center justify-between">
              <code>{id}</code>
              <Badge value={s.plan} />
            </div>
            <Player preview={s.preview} />
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault()
                const data = new FormData(e.currentTarget)
                void run("Save details", id, {
                  name: String(data.get("name")),
                  description: String(data.get("description")),
                  useCase: String(data.get("useCase")),
                })
              }}
            >
              <label className={stack}>
                Sound name
                <Input required readOnly={!edit} name="name" maxLength={100} defaultValue={s.name} />
              </label>
              <label className={stack}>
                Description
                <textarea
                  className="control"
                  readOnly={!edit}
                  required
                  maxLength={500}
                  name="description"
                  defaultValue={s.description}
                />
              </label>
              <label className={stack}>
                Use case
                <Input readOnly={!edit} required maxLength={300} name="useCase" defaultValue={s.useCase} />
              </label>
              {edit && (
                <div className={actions}>
                  <Button type="submit">Save details</Button>
                  <Button type="button" variant="outline" onClick={() => run("Change visibility", id)}>
                    {s.visibility === "Hidden" ? "Make visible" : "Hide sound"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => run("Start job", id, { type: "previews" })}
                  >
                    Re-render
                  </Button>
                </div>
              )}
            </form>
            <h3 className={heading}>Downloads · Last 6 weeks</h3>
            <ResponsiveContainer width="100%" height={120}>
              <BarChart data={weeks}>
                <XAxis dataKey="label" axisLine={false} tickLine={false} fontSize={11} />
                <Tooltip contentStyle={{ background: "var(--background)" }} />
                <Bar dataKey="downloads" fill="var(--primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            {edit && <h3 className={heading}>Render history</h3>}
            {db.jobs
              .filter((j) => applies(j, s))
              .map((j) => {
                const state = jobState(j, now)
                return (
                  <button
                    disabled={!edit}
                    key={j.id}
                    className="flex w-full items-center justify-between border-b pb-3 text-left"
                    onClick={() => go("jobs", j.id)}
                  >
                    <span>
                      {j.id} · {j.type}
                      <small className="block text-muted-foreground">{date(j.started)}</small>
                    </span>
                    <Badge
                      value={
                        state.status === "failed" && !state.failures.includes(id) ? "done" : state.status
                      }
                    />
                  </button>
                )
              })}
          </div>
        </Detail>
      )}
    </>
  )
}

function TierManager({ db, run, actor }: ScreenProps) {
  const [tiers, setTiers] = useState<Tiers>(db.draft ?? db.tiers)
  const [open, setOpen] = useState("")
  const [search, setSearch] = useState("")
  const active = categories.find((c) => c.code === open)
  const close = () => setOpen("")
  const premium = tiers.premium.includes(open)
  function toggle(field: keyof Tiers, key: string) {
    const list = tiers[field]
    setTiers({ ...tiers, [field]: list.includes(key) ? list.filter((k) => k !== key) : [...list, key] })
  }
  const diffs = (["premium", "free"] as const).flatMap((field) => {
    const label = field === "premium" ? "Premium categories" : "Free sounds"
    const delta = (a: Tiers, b: Tiers) =>
      a[field]
        .filter((k) => !b[field].includes(k))
        .map((k) => categories.find((c) => c.code === k)?.label ?? k)
    return [
      { label: label + " added", items: delta(tiers, db.tiers) },
      { label: label + " removed", items: delta(db.tiers, tiers) },
    ]
  })
  const valid = tiers.free.length === 150
  const dirty = diffs.some((d) => d.items.length)
  const totals = (
    <Stats
      items={[
        { label: "Free", value: tiers.free.length, hint: valid ? "150 required" : "Select exactly 150" },
        {
          label: "Premium",
          value: count(db.sounds.filter((s) => tiers.premium.includes(s.code)).length),
          hint: tiers.premium.length + " categories",
        },
        {
          label: "Ultra",
          value: count(db.sounds.filter((s) => s.collection === "Main").length),
          hint: "+ " + db.sounds.filter((s) => s.collection === "Keyboard").length + " keyboard",
        },
      ]}
    />
  )
  const filtered = categories.filter((c) =>
    (c.label + " " + c.group).toLowerCase().includes(search.toLowerCase()),
  )
  const data = { tiers: JSON.stringify(tiers) }
  return (
    <>
      {totals}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Input
          className="max-w-xs"
          placeholder="Find category"
          aria-label="Find category"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className={actions}>
          {db.draft && <Badge value="Draft" />}
          <Button variant="outline" onClick={() => run("Save draft", "Library", data)}>
            Save draft
          </Button>
          <Button onClick={() => setOpen("review")}>Review changes</Button>
        </div>
      </div>
      {!filtered.length && <p>No matching categories.</p>}
      {groups.map((group) => {
        const list = filtered.filter((c) => c.group === group)
        return list.length ? (
          <section key={group}>
            <h2 className="mb-2 font-semibold">{group}</h2>
            <div className="grid gap-px overflow-hidden rounded-xl border bg-border xl:grid-cols-2">
              {list.map((c) => {
                const keyboard = c.group === "Keyboards"
                return (
                  <button
                    key={c.code}
                    disabled={keyboard}
                    aria-label={"Edit " + c.label}
                    onClick={() => setOpen(c.code)}
                    className="flex items-center gap-3 bg-card px-4 py-3 text-left enabled:hover:bg-muted"
                  >
                    <span className="flex-1 font-medium">{c.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {keyboard
                        ? "Locked"
                        : tiers.free.filter((k) => k.startsWith(c.code + ".")).length + " free"}
                    </span>
                    <Badge value={tiers.premium.includes(c.code) ? "Premium" : "Ultra"} />
                    {!keyboard && <ChevronRight size={15} />}
                  </button>
                )
              })}
            </div>
          </section>
        ) : null
      })}
      {active && (
        <Detail title={active.label} onClose={close}>
          <div className="sticky top-0 z-10 grid gap-3 border-b bg-background py-3">
            <label className={stack}>
              Category plan
              <select
                className="control"
                value={premium ? "Premium" : "Ultra"}
                onChange={() => toggle("premium", open)}
              >
                <option>Premium</option>
                <option>Ultra</option>
              </select>
            </label>
            <div className="flex items-center justify-between">
              <strong>{tiers.free.length} / 150 free</strong>
              <Button onClick={close}>Done</Button>
            </div>
          </div>
          {db.sounds
            .filter((s) => s.code === open)
            .map((s) => (
              <label key={s.id} className="flex cursor-pointer gap-3 border-b py-3">
                <input
                  type="checkbox"
                  checked={tiers.free.includes(s.id)}
                  onChange={() => toggle("free", s.id)}
                />
                {s.name}
              </label>
            ))}
        </Detail>
      )}
      {open === "review" && (
        <Detail title="Review changes" onClose={close}>
          <div className="space-y-4">
            {totals}
            {diffs.map((d) => (
              <div key={d.label}>
                <h3 className="font-semibold">{d.label}</h3>
                <p className="break-words text-muted-foreground">{d.items.join(", ") || "None"}</p>
              </div>
            ))}
            {!valid && <p role="alert">Select exactly 150 free sounds to publish.</p>}
            {actor.role === "Owner" ? (
              <Button
                disabled={!valid || !dirty}
                onClick={async () => {
                  if (await run("Publish tiers", "Library", data)) close()
                }}
              >
                Publish tiers
              </Button>
            ) : (
              <p>Only Owners can publish.</p>
            )}
          </div>
        </Detail>
      )}
    </>
  )
}

function Jobs({ db, go, id, run, now }: ScreenProps & { now: number }) {
  const [scope, setScope] = useState("All")
  const [code, setCode] = useState("cta")
  const rows = db.jobs.map((j) => {
    const state = jobState(j, now)
    const label = categories.find((c) => c.code === j.scope)?.label ?? j.scope
    return { ...state, scope: j.retryKeys ? label + " · " + j.retryKeys.length + " retries" : label }
  })
  const job = rows.find((j) => j.id === id)
  const close = () => go("jobs")
  return (
    <>
      <div className="flex justify-end">
        <Button onClick={() => go("jobs", "new")}>
          <Plus />
          New job
        </Button>
      </div>
      <Grid
        rows={rows}
        columns={{
          id: "Job ID",
          scope: "Scope",
          type: "Type",
          status: "Status",
          progress: "Progress",
          started: "Started",
          finished: "Finished",
          startedBy: "Started by",
        }}
        filters={["type", "status"]}
        date="started"
        onOpen={(j) => go("jobs", j.id)}
        render={{
          started: (j) => date(j.started),
          finished: (j) => date(j.finished),
          status: (j) => <Badge value={j.status} />,
          progress: (j) => (
            <span className="flex items-center gap-2">
              <progress className="w-20" max={100} value={j.progress} />
              {j.progress}%
            </span>
          ),
        }}
      />
      {id === "new" && (
        <Detail title="New job" onClose={close}>
          <form
            className="grid gap-4"
            onSubmit={async (e) => {
              e.preventDefault()
              const data = new FormData(e.currentTarget)
              const target = scope === "All" ? "All" : scope === "Category" ? code : String(data.get("sound"))
              if (await run("Start job", target, { type: String(data.get("type")) })) close()
            }}
          >
            <label className={stack}>
              Scope
              <select className="control" value={scope} onChange={(e) => setScope(e.target.value)}>
                <option>All</option>
                <option>Category</option>
                <option>One sound</option>
              </select>
            </label>
            {scope !== "All" && (
              <label className={stack}>
                Category
                <select className="control" value={code} onChange={(e) => setCode(e.target.value)}>
                  {categories.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {scope === "One sound" && (
              <label className={stack}>
                Sound
                <select className="control" name="sound">
                  {db.sounds
                    .filter((s) => s.code === code)
                    .map((s) => (
                      <option value={s.id} key={s.id}>
                        {s.name} · {s.id}
                      </option>
                    ))}
                </select>
              </label>
            )}
            <label className={stack}>
              Render type
              <select className="control" name="type">
                <option>previews</option>
                <option>takes</option>
                <option>loops</option>
              </select>
            </label>
            <Button type="submit">Start job</Button>
          </form>
        </Detail>
      )}
      {job && (
        <Detail title={job.id} onClose={close}>
          <p>
            {job.scope} · {job.type} · {job.progress}% <Badge value={job.status} />
          </p>
          <p>
            Started by {job.startedBy} on {date(job.started)}
          </p>
          {job.retryKeys && <p>Retrying {job.retryKeys.join(", ")}</p>}
          {!job.finished && (
            <Button variant="destructive" onClick={() => run("Cancel job", id)}>
              Cancel job
            </Button>
          )}
          {job.failures.length > 0 && (
            <>
              <h3 className={heading}>Failed sounds</h3>
              {job.failures.map((k) => (
                <div className="flex flex-wrap items-center gap-3" key={k}>
                  <Button variant="outline" onClick={() => go("sounds", k)}>
                    {k}
                  </Button>
                  Audio encoder timed out
                </div>
              ))}
              <Button
                onClick={async () => {
                  if (await run("Retry failed items", id)) close()
                }}
              >
                Retry failed items
              </Button>
            </>
          )}
        </Detail>
      )}
    </>
  )
}
