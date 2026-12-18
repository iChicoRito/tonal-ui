"use client"
import { useEffect, useRef, useState } from "react"
import { Play, Plus, ChevronRight, SearchX } from "lucide-react"
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from "recharts"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Progress } from "@/components/ui/progress"
import { Badge, Choice, Detail, EmptyState, Facts, Field, Grid, Section, Stats, chartTick, chartTooltip, plural, when } from "@/shared"
import { applies, categories, jobState, soundRows, type Tiers } from "./library-service"
import type { ScreenProps } from "./types"

const count = (n: number) => n.toLocaleString("en-US")
const groups = Array.from(new Set(categories.map((c) => c.group)))
const stack = "grid gap-2 text-sm font-medium"
const actions = "flex flex-wrap gap-2"
const date = (s: string) => when(s)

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
    <div className="grid gap-2.5 rounded-lg border bg-muted/20 p-3.5">
      <div className="flex flex-wrap items-center gap-2.5">
        <Button variant="outline" size="sm" onClick={play}>
          <Play />
          {sample ? "Play sample" : "Play preview"}
        </Button>
        <audio ref={audio} controls className="h-9 min-w-48 flex-1" />
      </div>
      {sample && <p className="text-xs text-muted-foreground">Original preview unavailable. Playing a sample sound.</p>}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          Audio failed. Press play to retry.
        </p>
      )}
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
        <Detail
          size="lg"
          title={s.name}
          description={
            <>
              {s.category} · <code className="font-mono text-xs">{id}</code>
            </>
          }
          badges={
            <>
              <Badge value={s.plan} />
              <Badge value={s.status} />
              <Badge value={s.visibility} />
            </>
          }
          footer={
            edit && (
              <>
                <Button variant="outline" onClick={() => run("Change visibility", id)}>
                  {s.visibility === "Hidden" ? "Make visible" : "Hide sound"}
                </Button>
                <Button variant="outline" onClick={() => run("Start job", id, { type: "previews" })}>
                  Re-render
                </Button>
                <Button type="submit" form="sound-details">
                  Save details
                </Button>
              </>
            )
          }
          onClose={close}
        >
          <Section title="Preview">
            <Player key={id} preview={s.preview} />
          </Section>
          <Section title="Details" surface>
            <form
              id="sound-details"
              key={id}
              className="grid gap-4"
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
              <Field label="Sound name">
                <Input required readOnly={!edit} name="name" maxLength={100} defaultValue={s.name} />
              </Field>
              <Field label="Description">
                <Textarea readOnly={!edit} required maxLength={500} name="description" defaultValue={s.description} />
              </Field>
              <Field label="Use case">
                <Input readOnly={!edit} required maxLength={300} name="useCase" defaultValue={s.useCase} />
              </Field>
            </form>
          </Section>
          <Section title="Downloads" hint={"Last 6 weeks · " + downloads.length + " total"}>
            <div className="rounded-lg border bg-muted/15 p-3.5">
              <ResponsiveContainer width="100%" height={120}>
                <BarChart data={weeks}>
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={chartTick} />
                  <Tooltip {...chartTooltip} cursor={{ fill: "var(--muted)", opacity: 0.6, stroke: "none" }} />
                  <Bar dataKey="downloads" fill="var(--primary)" fillOpacity={0.85} maxBarSize={28} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Section>
          {edit && (
            <Section title="Render history">
              <ul className="divide-y overflow-hidden rounded-lg border bg-muted/15 text-sm">
                {db.jobs
                  .filter((j) => applies(j, s))
                  .map((j) => {
                    const state = jobState(j, now)
                    return (
                      <li key={j.id}>
                        <button
                          className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-muted/50"
                          onClick={() => go("jobs", j.id)}
                        >
                          <span>
                            <span className="font-mono text-xs">{j.id}</span> · {j.type}
                            <small className="block text-xs text-muted-foreground">{date(j.started)}</small>
                          </span>
                          <Badge
                            value={state.status === "failed" && !state.failures.includes(id) ? "done" : state.status}
                          />
                        </button>
                      </li>
                    )
                  })}
              </ul>
            </Section>
          )}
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
      {!filtered.length && (
        <EmptyState icon={SearchX} title="No matching categories">
          Try another category or group name.
        </EmptyState>
      )}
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
        <Detail
          size="md"
          title={active.label}
          description={active.group}
          badges={<Badge value={premium ? "Premium" : "Ultra"} />}
          footer={
            <>
              <Button onClick={close}>Done</Button>
              <span
                className={
                  "text-sm font-medium tabular-nums sm:order-first sm:mr-auto " +
                  (valid ? "text-muted-foreground" : "text-destructive")
                }
              >
                {tiers.free.length} / 150 free
              </span>
            </>
          }
          onClose={close}
        >
          <Section title="Category plan">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/20 px-4 py-3">
              <span className="text-sm text-muted-foreground">Default tier for sounds in this category</span>
              <Choice
                label="Category plan"
                className="w-full sm:w-44"
                value={premium ? "Premium" : "Ultra"}
                onChange={(v) => {
                  if (v !== (premium ? "Premium" : "Ultra")) toggle("premium", open)
                }}
                options={["Premium", "Ultra"]}
              />
            </div>
          </Section>
          <Section title="Free sounds" note="Checked sounds are free for everyone.">
            <ul className="divide-y overflow-hidden rounded-lg border bg-muted/15 text-sm">
              {db.sounds
                .filter((s) => s.code === open)
                .map((s) => (
                  <li key={s.id}>
                    <label className="flex cursor-pointer items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-muted/50">
                      <Checkbox
                        aria-label={s.name}
                        checked={tiers.free.includes(s.id)}
                        onCheckedChange={() => toggle("free", s.id)}
                      />
                      <span className="flex-1">{s.name}</span>
                      <code className="font-mono text-xs text-muted-foreground">{s.id}</code>
                    </label>
                  </li>
                ))}
            </ul>
          </Section>
        </Detail>
      )}
      {open === "review" && (
        <Detail
          size="lg"
          title="Review changes"
          description={actor.role === "Owner" ? "Publishing updates what every visitor can download." : "Only Owners can publish."}
          footer={
            actor.role === "Owner" && (
              <Button
                disabled={!valid || !dirty}
                onClick={async () => {
                  if (await run("Publish tiers", "Library", data)) close()
                }}
              >
                Publish tiers
              </Button>
            )
          }
          onClose={close}
        >
          <Section title="Totals">
            <div className="grid gap-2.5 sm:grid-cols-3">
              {[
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
              ].map((stat) => (
                <div key={stat.label} className="rounded-lg border bg-muted/20 px-3.5 py-3">
                  <div className="text-xs font-medium text-muted-foreground">{stat.label}</div>
                  <div className="mt-1 text-xl font-semibold tabular-nums">{stat.value}</div>
                  <div className="mt-0.5 text-xs text-muted-foreground tabular-nums">{stat.hint}</div>
                </div>
              ))}
            </div>
          </Section>
          <Section title="Changes">
            <dl className="divide-y divide-border/60 overflow-hidden rounded-lg border bg-muted/20 text-sm">
              {diffs.map((d) => (
                <div
                  key={d.label}
                  className="grid gap-1.5 px-3.5 py-2.5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:items-baseline sm:gap-4"
                >
                  <dt className="text-xs font-medium text-muted-foreground">{d.label}</dt>
                  <dd className="min-w-0">
                    {d.items.length ? (
                      <div className="flex flex-wrap gap-1.5">
                        {d.items.map((item) => (
                          <span
                            key={item}
                            className="rounded-md border bg-background px-2 py-0.5 text-xs text-foreground"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">None</span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </Section>
          {!valid && (
            <p
              role="alert"
              className="rounded-lg border border-destructive/25 bg-destructive/[0.06] px-3.5 py-2.5 text-sm text-destructive"
            >
              Select exactly 150 free sounds to publish.
            </p>
          )}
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
              <Progress className="w-20" value={j.progress} aria-label={j.id + " progress"} />
              {j.progress}%
            </span>
          ),
        }}
      />
      {id === "new" && (
        <Detail
          size="md"
          title="New job"
          description="Render previews, takes or loops for the chosen sounds."
          footer={
            <>
              <Button type="button" variant="outline" onClick={close}>
                Cancel
              </Button>
              <Button type="submit" form="new-job">
                Start job
              </Button>
            </>
          }
          onClose={close}
        >
          <form
            id="new-job"
            className="grid gap-4 rounded-lg border bg-muted/20 p-4 sm:grid-cols-2"
            onSubmit={async (e) => {
              e.preventDefault()
              const data = new FormData(e.currentTarget)
              const target = scope === "All" ? "All" : scope === "Category" ? code : String(data.get("sound"))
              if (await run("Start job", target, { type: String(data.get("type")) })) close()
            }}
          >
            <Field label="Scope">
              <Choice
                label="Scope"
                className="w-full"
                value={scope}
                onChange={setScope}
                options={["All", "Category", "One sound"]}
              />
            </Field>
            <Field label="Render type">
              <Choice label="Render type" name="type" className="w-full" options={["previews", "takes", "loops"]} />
            </Field>
            {scope !== "All" && (
              <Field label="Category">
                <Choice
                  label="Category"
                  className="w-full"
                  value={code}
                  onChange={setCode}
                  options={categories.map((c) => ({ value: c.code, label: c.label }))}
                />
              </Field>
            )}
            {scope === "One sound" && (
              <Field label="Sound">
                <Choice
                  key={code}
                  label="Sound"
                  name="sound"
                  className="w-full"
                  options={db.sounds
                    .filter((s) => s.code === code)
                    .map((s) => ({ value: s.id, label: s.name + " · " + s.id }))}
                />
              </Field>
            )}
          </form>
        </Detail>
      )}
      {job && (
        <Detail
          size="md"
          title={job.id}
          description={job.scope + " · " + job.type}
          badges={<Badge value={job.status} />}
          footer={
            (!job.finished || job.failures.length > 0) && (
              <>
                {!job.finished && (
                  <Button variant="destructive" onClick={() => run("Cancel job", id)}>
                    Cancel job
                  </Button>
                )}
                {job.failures.length > 0 && (
                  <Button
                    onClick={async () => {
                      if (await run("Retry failed items", id)) close()
                    }}
                  >
                    Retry failed items
                  </Button>
                )}
              </>
            )
          }
          onClose={close}
        >
          <Section title="Progress">
            <div className="grid gap-2.5 rounded-lg border bg-muted/20 p-4">
              <div className="flex items-baseline justify-between gap-2 text-xs font-medium text-muted-foreground">
                <span>Completion</span>
                <span className="text-sm font-semibold text-foreground tabular-nums">{job.progress}%</span>
              </div>
              <Progress value={job.progress} aria-label={job.id + " progress"} />
            </div>
            <Facts
              items={[
                ["Started by", job.startedBy],
                ["Started", date(job.started)],
                ["Finished", date(job.finished)],
                ...(job.retryKeys ? [["Retrying", job.retryKeys.join(", ")] as [string, string]] : []),
              ]}
            />
          </Section>
          {job.failures.length > 0 && (
            <Section title="Failed sounds" hint={plural(job.failures.length, "failure") + " · Audio encoder timed out"}>
              <ul className="divide-y divide-destructive/15 overflow-hidden rounded-lg border border-destructive/25 bg-destructive/[0.04] text-sm">
                {job.failures.map((k) => (
                  <li key={k} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                    <Button variant="link" className="h-auto p-0 font-mono text-xs" onClick={() => go("sounds", k)}>
                      {k}
                    </Button>
                    <span className="text-xs text-muted-foreground">Audio encoder timed out</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </Detail>
      )}
    </>
  )
}
