import { useState } from "react"
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  PieChart,
  Pie,
} from "recharts"
import { Download, Receipt, MessageSquare } from "lucide-react"
import { Badge, Choice, Detail, EmptyState, Facts, Grid, Section, Stats, chartTick, chartTooltip, when } from "@/shared"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Inbox from "./inbox"
import Staff from "./staff"
import type { ScreenProps, DB, Order } from "./types"

const money = (v: number) => v.toLocaleString("en-US", { style: "currency", currency: "USD" })
const date = (offset: number) => new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10)
const net = (o: Order) =>
  ["paid", "partially refunded", "refunded"].includes(o.status) ? (o.amount ?? 0) : 0
function split(orders: Order[]) {
  const premium = orders.filter((o) => o.plan === "Premium").reduce((n, o) => n + net(o), 0)
  const ultra = orders.filter((o) => o.plan === "Ultra").reduce((n, o) => n + net(o), 0)
  return { value: money(premium + ultra), hint: "Premium " + money(premium) + " · Ultra " + money(ultra) }
}
type Point = { date: string; Revenue: number; Signups: number; Downloads: number }
function Trend({ data, metric }: { data: Point[]; metric: "Revenue" | "Signups" | "Downloads" }) {
  const color = { Revenue: "var(--chart-1)", Signups: "var(--chart-2)", Downloads: "var(--chart-3)" }[metric]
  return (
    <Card className="min-w-0 px-5">
      <h2 className="font-semibold">{metric} over time</h2>
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ left: -16, right: 12, top: 8 }}>
            <defs>
              <linearGradient id={metric} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" style={{ stopColor: color, stopOpacity: 0.35 }} />
                <stop offset="100%" style={{ stopColor: color, stopOpacity: 0.02 }} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
            <XAxis
              dataKey="date"
              tickFormatter={(s) => s.slice(5)}
              tickMargin={10}
              minTickGap={24}
              tick={chartTick}
              tickLine={false}
              axisLine={false}
            />
            <YAxis allowDecimals={false} tick={chartTick} tickLine={false} axisLine={false} />
            <Tooltip
              {...chartTooltip}
              cursor={{ stroke: "var(--muted-foreground)", strokeOpacity: 0.4 }}
              labelFormatter={(label) => when(String(label))}
              formatter={(value) => (metric === "Revenue" ? money(Number(value)) : String(value))}
            />
            <Area
              type="monotone"
              dataKey={metric}
              stroke={color}
              strokeWidth={2}
              activeDot={{ r: 4, fill: color, stroke: "var(--card)", strokeWidth: 2 }}
              fill={"url(#" + metric + ")"}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
function ranking(keys: string[]) {
  const map = new Map<string, number>()
  for (const key of keys) map.set(key, (map.get(key) ?? 0) + 1)
  return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10)
}
function Ranking({
  title,
  keys,
  label,
  open,
}: {
  title: string
  keys: string[]
  label: (key: string) => string
  open?: (key: string) => void
}) {
  const items = ranking(keys)
  return (
    <Card className="min-w-0 px-5">
      <h2 className="font-semibold">{title}</h2>
      {!items.length && <EmptyState icon={Download} title="No downloads in this period" />}
      <ol className="space-y-1">
        {items.map(([key, n], i) => (
          <li key={key}>
            <button
              disabled={!open}
              onClick={() => open?.(key)}
              className="relative flex w-full items-center gap-3 rounded-md px-2 py-2 text-left tabular-nums enabled:hover:bg-muted"
            >
              <span
                className="absolute inset-y-0 left-0 rounded-md bg-primary/10"
                style={{ width: (n / items[0][1]) * 100 + "%" }}
              />
              <span className="w-5 text-xs text-muted-foreground">{i + 1}</span>
              <span className="flex-1 truncate">{label(key)}</span>
              <span>{n}</span>
            </button>
          </li>
        ))}
      </ol>
    </Card>
  )
}
function Alerts({ db, id, page, run, go }: ScreenProps) {
  const rows = db.alerts.map((a) => ({ ...a, email: db.users.find((u) => u.id === a.userId)?.email }))
  const alert = rows.find((a) => a.id === id)
  const user = db.users.find((u) => u.id === alert?.userId)
  return (
    <>
      <h2 className="font-semibold">Download alerts</h2>
      <Grid
        rows={rows}
        bulk={(selected) => (
          <Button
            disabled={!selected.some((a) => a.status === "new")}
            onClick={async () => {
              for (const alert of selected.filter((a) => a.status === "new"))
                if (!(await run("Mark reviewed", alert.id))) break
            }}
          >
            Review selected
          </Button>
        )}
        columns={{ type: "Alert", email: "Account", details: "Details", status: "Status", date: "Detected" }}
        render={{ date: (a) => new Date(a.date).toLocaleString(), status: (a) => <Badge value={a.status} /> }}
        date="date"
        filters={["status", "type"]}
        onOpen={(r) => go(page, r.id)}
      />
      {alert && user && (
        <Detail
          size="md"
          title={alert.type}
          description={"Detected " + when(alert.date)}
          badges={<Badge value={alert.status} />}
          footer={
            alert.status === "new" && (
              <Button onClick={() => run("Mark reviewed", id)}>
                Mark reviewed
              </Button>
            )
          }
          onClose={() => go(page)}
        >
          <Section title="Alert">
            <div className="rounded-lg border bg-muted/20 px-4 py-3 text-sm text-foreground">
              {alert.details}
            </div>
          </Section>
          <Section title="Account">
            <Facts
              items={[
                [
                  "Email",
                  <Button variant="link" className="h-auto p-0 font-normal" onClick={() => go("users", user.id)}>
                    {user.email}
                  </Button>,
                ],
                ["Status", <Badge value={user.status} />],
              ]}
            />
            {user.status === "active" && (
              <div className="flex justify-start">
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => run("Suspend user", user.id)}
                >
                  Suspend user
                </Button>
              </div>
            )}
          </Section>
        </Detail>
      )}
    </>
  )
}
function summary(db: DB, days: number) {
  const points = Array.from({ length: days }, (_, i) => ({
    date: date(i - days + 1),
    Revenue: 0,
    Signups: 0,
    Downloads: 0,
  }))
  const byDate = new Map(points.map((p) => [p.date, p]))
  const start = points[0].date
  const prior = date(1 - days * 2)
  const downloads = db.downloads.filter((d) => d.date >= start)
  for (const d of downloads) {
    const p = byDate.get(d.date.slice(0, 10))
    if (p) p.Downloads++
  }
  // Book refunds on the day they were issued, even for older purchases.
  const payments = new Map(db.orders.map((o) => [o.id, o]))
  const ledger = [
    ...db.orders,
    ...db.refunds.flatMap((r) => {
      const order = payments.get(r.orderId)
      return order ? [{ ...order, status: "paid", date: r.date, amount: -(r.amount ?? 0) }] : []
    }),
  ]
  for (const o of ledger) {
    const p = byDate.get(o.date)
    if (p) p.Revenue += net(o)
  }
  for (const u of db.users) {
    const p = byDate.get(u.signup)
    if (p) p.Signups++
  }
  const active = db.users.filter((u) => u.status !== "deleted")
  const mix = (["Free", "Premium", "Ultra"] as const).map((name, i) => ({
    name,
    value: active.filter((u) => u.plan === name).length,
    fill: ["var(--muted-foreground)", "var(--chart-4)", "var(--chart-1)"][i],
  }))
  const orders = db.orders.filter((o) => o.date >= start).sort((a, b) => b.date.localeCompare(a.date))
  const messages = db.tickets
    .flatMap((t) => t.messages.filter((m) => !m.internal && m.date >= start).map((m) => ({ ...m, id: t.id })))
    .sort((a, b) => b.date.localeCompare(a.date))
  const month = date(0).slice(0, 7)
  const metrics = [
    {
      label: "New signups",
      value: active.filter((u) => u.signup >= start).length,
      hint: "Previously " + active.filter((u) => u.signup >= prior && u.signup < start).length,
    },
    {
      label: "Active Premium",
      value: active.filter((u) => u.plan === "Premium" && u.status === "active").length,
      hint:
        db.subscriptions.filter((s) => s.status === "active" && s.renewal >= date(0) && s.renewal <= date(30))
          .length + " renewals in 30 days",
    },
    { label: "Total Ultra", value: mix[2].value, hint: "Lifetime access" },
    {
      label: "Free-to-paid conversion",
      value: active.length
        ? (
            (active.filter((u) => u.source === "Purchase" && u.plan !== "Free").length / active.length) *
            100
          ).toFixed(1) + "%"
        : "—",
      hint: "Current paying customers",
    },
  ]
  const previous = ledger.filter((o) => o.date >= prior && o.date < start)
  return {
    points,
    downloads,
    mix,
    orders,
    messages,
    metrics,
    comparison: split(previous).value,
    total: split(ledger.filter((o) => o.date >= start)).value,
    revenue: [
      { label: "Revenue today", ...split(ledger.filter((o) => o.date === date(0))) },
      { label: "This month", ...split(ledger.filter((o) => o.date.startsWith(month))) },
      { label: "All-time revenue", ...split(ledger) },
      {
        label: "Failed payments",
        value: orders.filter((o) => o.status === "failed").length,
        hint: db.refunds.filter((r) => r.date.startsWith(month)).length + " refunds this month",
      },
    ],
  }
}

function Report(props: ScreenProps) {
  const { db, go, page, actor } = props
  const [days, setDays] = useState(30)
  const { points, downloads, mix, orders, messages, metrics, revenue, comparison, total } = summary(db, days)
  const financial = actor.role !== "Support"
  const sounds = new Map(db.sounds.map((s) => [s.id, s]))
  const range = (
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
      <div className="flex flex-wrap gap-2 text-muted-foreground">
        {financial && page === "dashboard" && (
          <strong className="text-foreground">{total} net revenue</strong>
        )}
        <span>Previous {days} days</span>
        {financial && page === "dashboard" && <span>· {comparison} in the prior period</span>}
      </div>
      <Choice
        label="Reporting period"
        value={String(days)}
        onChange={(v) => setDays(Number(v))}
        options={[7, 30, 90].map((n) => ({ value: String(n), label: "Last " + n + " days" }))}
      />
    </div>
  )
  const top = (
    <Ranking
      title="Top 10 sounds"
      keys={downloads.map((d) => d.soundId)}
      label={(id) => sounds.get(id)?.name ?? id}
      open={(id) => go("sounds", id)}
    />
  )
  if (page === "downloads")
    return (
      <>
        {range}
        <Trend metric="Downloads" data={points} />
        <Alerts {...props} />
        <div className="grid gap-4 xl:grid-cols-3">
          {top}
          <Ranking
            title="Top categories"
            keys={downloads.map((d) => sounds.get(d.soundId)?.category ?? "Unknown")}
            label={(id) => id}
          />
          <Ranking
            title="Top users"
            keys={downloads.map((d) => d.userId)}
            label={(id) => db.users.find((u) => u.id === id)?.name ?? id}
            open={(id) => go("users", id)}
          />
        </div>
      </>
    )
  return (
    <>
      {range}
      {financial && <Stats items={revenue} />}
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Trend metric={financial ? "Revenue" : "Signups"} data={points} />
        <Card className="px-5">
          <h2 className="font-semibold">Plan mix</h2>
          <div className="relative h-36">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={mix}
                  dataKey="value"
                  innerRadius={50}
                  outerRadius={70}
                  stroke="var(--card)"
                  strokeWidth={3}
                  isAnimationActive={false}
                />
              </PieChart>
            </ResponsiveContainer>
            <strong className="absolute inset-0 grid place-items-center text-2xl">
              {mix.reduce((n, m) => n + m.value, 0)}
            </strong>
          </div>
          <div className="flex flex-wrap justify-around gap-2">
            {mix.map((m) => (
              <div key={m.name}>
                <span className="mr-1 inline-block size-2 rounded-full" style={{ background: m.fill }} />
                {m.name} {m.value}
              </div>
            ))}
          </div>
        </Card>
      </div>
      <Stats items={metrics} />
      <div className="grid gap-4 xl:grid-cols-2">
        <div className="grid min-w-0 gap-4">
          {financial && <Trend metric="Signups" data={points} />}
          <Card className="px-5">
            <h2 className="font-semibold">Recent orders</h2>
            {!orders.length && <EmptyState icon={Receipt} title="No orders in this period" />}
            {orders.slice(0, 5).map((o) => (
              <button
                className="flex flex-wrap justify-between gap-1 hover:underline"
                key={o.id}
                onClick={() => go("orders", o.id)}
              >
                {o.id}
                <Badge value={o.plan} />
                <Badge value={o.status} />
                {financial && money(o.amount ?? 0)}
              </button>
            ))}
          </Card>
        </div>
        {top}
      </div>
      <Card className="px-5">
        <h2 className="font-semibold">Latest support messages</h2>
        {!messages.length && <EmptyState icon={MessageSquare} title="No messages in this period" />}
        {messages.slice(0, 4).map((m, i) => (
          <button key={i} className="truncate text-left hover:underline" onClick={() => go("support", m.id)}>
            <strong>{m.author}</strong> · {m.body}
          </button>
        ))}
      </Card>
    </>
  )
}
export default function Insights(props: ScreenProps) {
  if (props.page === "support") return <Inbox key={props.id} {...props} />
  if (["admins", "audit"].includes(props.page)) return <Staff {...props} />
  return <Report {...props} />
}
