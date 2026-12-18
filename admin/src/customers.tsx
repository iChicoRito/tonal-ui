"use client"
import { useState } from "react"
import { History as HistoryIcon, MessageSquare, Receipt } from "lucide-react"
import { Grid, Detail, Badge, Choice, EmptyState, Section, Facts, Field, DatePicker, Timeline, when, plural } from "@/shared"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import type { ScreenProps, User } from "./types"

const usd = (amount?: number) => (amount == null ? "" : "$" + amount.toFixed(2))
const mask = (key: { last4: string }) => "•••• •••• " + key.last4
const today = (n = 0) => new Date(Date.now() + 86400000 * n).toISOString().slice(0, 10)
function History({ rows }: { rows: string[] }) {
  return <Timeline rows={rows} empty={<EmptyState icon={HistoryIcon} title="No records yet" />} />
}
function Extend({ user, run }: { user: User; run: ScreenProps["run"] }) {
  const [expiry, setExpiry] = useState("")
  return (
    <div className="flex flex-wrap items-center gap-2">
      <DatePicker
        label="New expiry"
        placeholder="New expiry date"
        min={user.expiry}
        value={expiry}
        onChange={setExpiry}
      />
      <Button
        variant="outline"
        disabled={!expiry || expiry <= user.expiry}
        onClick={() => run("Extend expiry", user.id, { expiry })}
      >
        Extend expiry
      </Button>
    </div>
  )
}

export default function Customers(props: ScreenProps) {
  const { db, id, actor, run, go, page } = props
  const admin = actor.role !== "Support"
  const [view, setView] = useState("All subscriptions")
  const [plan, setPlan] = useState("Premium")
  const [source, setSource] = useState("gift")
  const [expiry, setExpiry] = useState(today(365))
  const [notes, setNotes] = useState<Record<string, string>>({})
  const note = notes[id] || ""
  const setNote = (text: string) => setNotes((old) => ({ ...old, [id]: text }))
  const [email, setEmail] = useState("")
  const [provider, setProvider] = useState(false)
  const close = () => go(page)
  const accounts = new Map(db.users.map((u) => [u.id, u]))
  const contact = (uid: string) => accounts.get(uid)?.email || "Deleted account"
  const link = (uid: string) => (
    <Button variant="link" className="h-auto p-0 font-normal" onClick={() => go("users", uid)}>
      {contact(uid)}
    </Button>
  )
  const action = (name: string, target = id, input = {}, size: "sm" | "default" = "sm") => (
    <Button
      size={size}
      variant={["Delete account", "Ban user", "Revoke"].includes(name) ? "destructive" : "outline"}
      onClick={() => run(name, target, input)}
    >
      {name}
    </Button>
  )
  const group = "flex flex-wrap items-center gap-2"
  const rowList = "divide-y rounded-lg border text-sm"
  const row = "flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2.5"
  if (page === "users") {
    const rows = db.users
      .filter((u) => u.status !== "deleted")
      .map((u) => ({
        ...u,
        team: db.teams.some((t) => t.members.some((m) => m.userId === u.id)) ? "Yes" : "No",
      }))
    const u = rows.find((u) => u.id === id)
    const team = db.teams.find((t) => t.members.some((m) => m.userId === id))
    const key = db.licenses.find((k) => k.userId === id && k.status === "active")
    const downloads = db.downloads.filter((d) => d.userId === id).sort((a, b) => b.date.localeCompare(a.date))
    const tickets = db.tickets.filter((t) => t.userId === id)
    const tabs = [
      "Overview",
      "Orders",
      "Downloads",
      "Sign-ins",
      "Support",
      "Notes",
      ...(admin ? ["Activity"] : []),
    ]
    return (
      <>
        <Grid
          rows={rows}
          columns={{
            email: "Email",
            name: "Name",
            plan: "Plan",
            status: "Status",
            expiry: "Expiry",
            signup: "Signed up",
            lastLogin: "Last sign-in",
            team: "Has team",
            ...(admin ? { spent: "Total spent", id: "Access" } : {}),
          }}
          render={{
            plan: (r) => <Badge value={r.plan} />,
            status: (r) => <Badge value={r.status} />,
            spent: (r) => usd(r.spent),
            id: (r) =>
              r.source === "Team" ? (
                "Team seat"
              ) : (
                <Button variant="outline" size="sm" onClick={() => go(page, r.id)}>
                  Grant access
                </Button>
              ),
          }}
          filters={["plan", "status", "team"]}
          date="signup"
          onOpen={(r) => go(page, r.id)}
        />
        {u && (
          <Detail
            size="lg"
            title={u.name}
            description={
              <>
                {u.email} <span className="font-mono text-xs">· {id}</span>
              </>
            }
            badges={
              <>
                <Badge value={u.plan} />
                <Badge value={u.status} />
              </>
            }
            onClose={close}
          >
            <Tabs key={id} defaultValue="Overview" className="min-w-0 gap-5">
              <ScrollArea className="pb-2.5">
                <TabsList className="mb-px">
                  {tabs.map((t) => (
                    <TabsTrigger key={t} value={t}>
                      {t}
                    </TabsTrigger>
                  ))}
                </TabsList>
                <ScrollBar orientation="horizontal" />
              </ScrollArea>
              <TabsContent value="Overview" className="grid gap-6">
                <Section title="Access">
                  <Facts
                    items={[
                      ["Source", u.source],
                      ["Expires", u.expiry ? when(u.expiry) : "Never"],
                      [
                        "License key",
                        key ? (
                          <Button variant="link" className="h-auto p-0 font-mono font-normal" onClick={() => go("licenses", key.id)}>
                            {mask(key)}
                          </Button>
                        ) : (
                          "None"
                        ),
                      ],
                      [
                        "Team",
                        team ? (
                          <Button variant="link" className="h-auto p-0 font-normal" onClick={() => go("teams", team.id)}>
                            {team.id} · {team.ownerId === id ? "Owner" : "Member"}
                          </Button>
                        ) : (
                          "None"
                        ),
                      ],
                    ]}
                  />
                </Section>
                {admin && u.source !== "Team" && (
                  <Section
                    title="Change plan"
                    surface
                    note={team ? "Removing Ultra access also closes this team and removes all seats." : undefined}
                  >
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Plan">
                        <Choice
                          label="Grant plan"
                          className="w-full"
                          value={plan}
                          onChange={setPlan}
                          options={["Premium", "Ultra"]}
                        />
                      </Field>
                      <Field label="Grant type">
                        <Choice
                          label="Grant type"
                          className="w-full capitalize"
                          value={source}
                          onChange={setSource}
                          options={["gift", "compensation", "partner", "test"].map((s) => ({
                            value: s,
                            label: <span className="capitalize">{s}</span>,
                          }))}
                        />
                      </Field>
                      {plan === "Premium" && (
                        <Field label="Expiry">
                          <DatePicker
                            label="Grant expiry"
                            className="w-full"
                            min={today(1)}
                            value={expiry}
                            onChange={setExpiry}
                          />
                        </Field>
                      )}
                      <div className="flex items-end sm:justify-end sm:col-start-2">
                        <Button
                          title={plan === u.plan ? "Already on this plan" : undefined}
                          disabled={plan === u.plan}
                          onClick={() => run("Grant access", id, { plan, source, expiry })}
                        >
                          Grant access
                        </Button>
                      </div>
                    </div>
                    {u.plan === "Premium" && (
                      <div className="grid gap-2 border-t pt-4">
                        <Field label="Extend current expiry">
                          <Extend user={u} run={run} />
                        </Field>
                      </div>
                    )}
                  </Section>
                )}
                <Section title="Account" surface hint={plural(u.sessions, "active session")}>
                  <div className={group}>
                    {action("Resend sign-in email")}
                    {admin && action("Sign out all sessions")}
                    {admin && u.status === "suspended" && action("Unsuspend")}
                  </div>
                  {u.emailSent && (
                    <p className="text-xs text-muted-foreground">
                      Sign-in email simulated {when(u.emailSent)}
                    </p>
                  )}
                </Section>
                {admin && (
                  <Section title="Danger zone" tone="danger" note="These take effect right away.">
                    <div className={group}>
                      {u.source !== "Team" && u.plan !== "Free" && action("Downgrade to Free")}
                      {u.status === "active" && action("Suspend user")}
                      {u.status !== "banned" && action("Ban user")}
                      {actor.role === "Owner" && (
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={async () => {
                            if (await run("Delete account", id)) close()
                          }}
                        >
                          Delete account
                        </Button>
                      )}
                    </div>
                  </Section>
                )}
              </TabsContent>
              <TabsContent value="Orders">
                {db.orders.some((o) => o.userId === id) ? (
                  <ul className="divide-y overflow-hidden rounded-lg border bg-muted/15 text-sm">
                    {db.orders
                      .filter((o) => o.userId === id)
                      .map((o) => (
                        <li className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3.5 py-2.5 transition-colors hover:bg-muted/40" key={o.id}>
                          <Button variant="link" className="h-auto p-0 font-mono text-xs" onClick={() => go("orders", o.id)}>
                            {o.id}
                          </Button>
                          <span className="text-xs text-muted-foreground">{admin ? when(o.date) : o.plan}</span>
                          <Badge value={o.status} />
                          <span className="ml-auto font-medium tabular-nums">
                            {usd(o.amount)}
                            {!!o.refunded && (
                              <span className="font-normal text-muted-foreground"> · {usd(o.refunded)} returned</span>
                            )}
                          </span>
                        </li>
                      ))}
                  </ul>
                ) : (
                  <EmptyState icon={Receipt} title="No orders yet" />
                )}
              </TabsContent>
              <TabsContent value="Downloads" className="grid gap-4">
                <p className="text-xs text-muted-foreground">
                  {plural(downloads.length, "download")}
                  {downloads.length > 20 && " · latest 20 shown"}
                </p>
                <History rows={downloads.slice(0, 20).map((d) => d.date + " · " + d.soundId)} />
              </TabsContent>
              <TabsContent value="Sign-ins">
                <History rows={u.signIns.map((s) => [s.date, s.device, s.location].join(" · "))} />
              </TabsContent>
              <TabsContent value="Support" className="grid gap-6">
                {!tickets.length && <EmptyState icon={MessageSquare} title="No messages yet" />}
                {tickets.map((t) => (
                  <Section
                    key={t.id}
                    title={
                      <Button variant="link" className="h-auto p-0 font-semibold" onClick={() => go("support", t.id)}>
                        {t.subject}
                      </Button>
                    }
                  >
                    <History rows={t.messages.map((m) => m.author + " · " + m.body)} />
                  </Section>
                ))}
              </TabsContent>
              <TabsContent value="Notes" className="grid gap-5">
                <div className="grid gap-3 rounded-lg border bg-muted/20 p-3.5">
                  <Textarea
                    aria-label="Internal note"
                    placeholder="Write an internal note…"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                  <Button
                    size="sm"
                    className="justify-self-end"
                    disabled={!note.trim()}
                    onClick={async () => {
                      if (await run("Add note", id, { note })) setNote("")
                    }}
                  >
                    Add note
                  </Button>
                </div>
                <History rows={u.notes} />
              </TabsContent>
              {admin && (
                <TabsContent value="Activity">
                  <History
                    rows={db.audit
                      .filter((a) => a.userId === id || a.target === id)
                      .map((a) => [a.time, a.admin, a.action, a.reason].filter(Boolean).join(" · "))}
                  />
                </TabsContent>
              )}
            </Tabs>
          </Detail>
        )}
      </>
    )
  }
  if (page === "teams") {
    const rows = db.teams.map((t) => ({
      ...t,
      owner: contact(t.ownerId),
      seats: t.members.length + " / 5",
    }))
    const t = rows.find((t) => t.id === id)
    return (
      <>
        <Grid
          rows={rows}
          columns={{ id: "Team", owner: "Owner", seats: "Seats", created: "Created" }}
          date="created"
          onOpen={(r) => go(page, r.id)}
        />
        {t && (
          <Detail size="md" title={t.id} description={"Owned by " + t.owner + " · created " + when(t.created)} onClose={close}>
            <Section title="Members" hint={t.seats + " seats used"}>
              <ul className="divide-y overflow-hidden rounded-lg border bg-muted/15 text-sm">
                {t.members.map((m) => (
                  <li className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3.5 py-2.5" key={m.email}>
                    <div className="grid min-w-0 gap-1">
                      <div className="truncate font-medium">{m.userId ? link(m.userId) : m.email}</div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <Badge value={m.userId === t.ownerId ? "Owner" : m.userId ? "active" : "invited"} />
                        {m.joined && <span>Joined {when(m.joined)}</span>}
                      </div>
                    </div>
                    {admin && m.userId !== t.ownerId && (
                      <div className="ml-auto flex flex-wrap gap-2">
                        {m.userId && action("Transfer ownership", id, { email: m.email })}
                        {action(m.userId ? "Remove member" : "Cancel invite", id, { email: m.email })}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </Section>
            {admin && (
              <Section title="Invite member" surface>
                {t.members.length === 5 ? (
                  <p className="text-sm text-muted-foreground">All five seats are in use.</p>
                ) : (
                  <form
                    className="flex flex-wrap gap-2 sm:flex-nowrap"
                    onSubmit={async (e) => {
                      e.preventDefault()
                      if (await run("Invite member", id, { email })) setEmail("")
                    }}
                  >
                    <Input
                      type="email"
                      aria-label="Invite email"
                      placeholder="member@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                    <Button type="submit" disabled={!email} className="shrink-0">
                      Invite member
                    </Button>
                  </form>
                )}
              </Section>
            )}
          </Detail>
        )}
      </>
    )
  }

  if (page === "licenses") {
    const rows = db.licenses.map((k) => ({
      ...k,
      key: mask(k),
      user: contact(k.userId),
      devices: k.usage.length,
    }))
    const k = rows.find((k) => k.id === id)
    return (
      <>
        <Grid
          rows={rows}
          columns={{
            key: "License key",
            user: "User",
            plan: "Plan",
            created: "Created",
            status: "Status",
            devices: "Devices",
          }}
          render={{ plan: (r) => <Badge value={r.plan} />, status: (r) => <Badge value={r.status} /> }}
          filters={["plan", "status"]}
          date="created"
          onOpen={(r) => go(page, r.id)}
        />
        {k && (
          <Detail
            size="md"
            title={<span className="font-mono">{k.key}</span>}
            description={<>Issued to {link(k.userId)}</>}
            badges={
              <>
                <Badge value={k.plan} />
                <Badge value={k.status} />
              </>
            }
            footer={
              admin && (
                <>
                  {accounts.get(k.userId)?.plan === k.plan &&
                    !rows.some((r) => r.id !== id && r.userId === k.userId && r.status === "active") &&
                    action("Reissue", id, {}, "default")}
                  {k.status === "active" && action("Revoke", id, {}, "default")}
                </>
              )
            }
            onClose={close}
          >
            <Section title="Key">
              <Facts
                items={[
                  ["Created", when(k.created)],
                  ...(k.revoked ? [["Revoked on", when(k.revoked)] as [string, string]] : []),
                ]}
              />
            </Section>
            <Section title="Devices" hint={plural(k.devices, "device")}>
              <History rows={k.usage} />
            </Section>
          </Detail>
        )}
      </>
    )
  }
  if (page === "subscriptions") {
    if (!admin) return null
    const rows = db.subscriptions.map((s) => ({ ...s, user: contact(s.userId) }))
    const s = rows.find((s) => s.id === id)
    const views: Record<string, typeof rows> = {
      "All subscriptions": rows,
      "Renewing this week": rows.filter(
        (r) => r.status === "active" && r.renewal >= today() && r.renewal <= today(7),
      ),
      "Failed renewals": rows.filter((r) =>
        db.orders.some((o) => o.userId === r.userId && o.status === "failed" && o.type === "renewal"),
      ),
      "Recently expired": rows.filter((r) => r.status === "expired" && r.renewal >= today(-30)),
      "Upgraded to Ultra": rows.filter((r) => r.status === "upgraded"),
    }
    return (
      <>
        <div className={group}>
          {Object.keys(views).map((v) => (
            <Button key={v} size="sm" variant={view === v ? "default" : "outline"} onClick={() => setView(v)}>
              {v}
            </Button>
          ))}
        </div>
        <Grid
          key={view}
          rows={views[view]}
          columns={{
            id: "Subscription",
            user: "User",
            status: "Status",
            renewal: "Renewal / end",
            started: "Started",
          }}
          date="renewal"
          filters={["status"]}
          render={{ status: (r) => <Badge value={r.status} /> }}
          onOpen={(r) => go(page, r.id)}
        />
        {s && (
          <Detail
            size="md"
            title={s.id}
            description={<>Billed to {link(s.userId)}</>}
            badges={
              <>
                <Badge value="Premium" />
                <Badge value={s.status} />
              </>
            }
            onClose={close}
          >
            <Section title="Billing period">
              <Facts
                items={[
                  ["Started", when(s.started)],
                  [
                    s.status === "active"
                      ? "Renews"
                      : s.status === "canceled"
                        ? "Access until"
                        : s.status === "grace"
                          ? "Grace period ends"
                          : "Ended",
                    when(s.renewal),
                  ],
                ]}
              />
            </Section>
            {["active", "grace", "canceled"].includes(s.status) && (
              <Section title="Renewal" surface>
                <div className={group}>{action(s.status === "canceled" ? "Resume renewal" : "Cancel renewal")}</div>
                <div className="border-t pt-4">
                  <Field label="Extend current expiry">
                    <Extend user={accounts.get(s.userId)!} run={run} />
                  </Field>
                </div>
              </Section>
            )}
          </Detail>
        )}
      </>
    )
  }
  const rows = db.orders.map((o) => ({ ...o, user: contact(o.userId), currency: "USD" }))
  const o = rows.find((o) => o.id === id)
  const balance = o?.amount != null ? (o.amount - (o.refunded || 0)).toFixed(2) : ""
  return (
    <>
      <Grid
        rows={rows}
        columns={{
          id: "Order ID",
          ...(admin ? { user: "User", type: "Type" } : {}),
          plan: "Plan",
          ...(admin ? { amount: "Amount", currency: "Currency" } : {}),
          status: "Status",
          ...(admin ? { date: "Date", reference: "Provider reference" } : {}),
        }}
        render={{
          plan: (r) => <Badge value={r.plan} />,
          status: (r) => <Badge value={r.status} />,
          amount: (r) => usd(r.amount),
        }}
        filters={admin ? ["plan", "status", "type"] : ["plan", "status"]}
        date={admin ? "date" : undefined}
        onOpen={(r) => go(page, r.id)}
      />
      {o && (
        <Detail
          size="lg"
          title={o.id}
          description={admin ? <>{link(o.userId)} · {when(o.date)}</> : undefined}
          badges={
            <>
              <Badge value={o.plan} />
              <Badge value={o.status} />
            </>
          }
          footer={
            admin && (
              <>
                <Button variant="outline" onClick={() => setProvider(!provider)}>
                  {provider ? "Close provider dashboard" : "Open provider dashboard"}
                </Button>
                {o.status !== "failed" && action("Resend receipt", id, {}, "default")}
                {["paid", "partially refunded"].includes(o.status) && (
                  <Button type="submit" form="refund">
                    Refund
                  </Button>
                )}
              </>
            )
          }
          onClose={() => {
            setProvider(false)
            close()
          }}
        >
          {admin && (
            <>
              <Section title="Summary">
                <div className="overflow-hidden rounded-lg border bg-card text-sm tabular-nums">
                  <div className="grid gap-2.5 p-4">
                    <div className="flex justify-between gap-4">
                      <span>
                        {o.plan} {o.plan === "Ultra" ? "lifetime" : "annual"}
                        <span className="capitalize text-muted-foreground"> · {o.type}</span>
                      </span>
                      <span>{usd((o.amount ?? 0) - (o.tax ?? 0))}</span>
                    </div>
                    <div className="flex justify-between gap-4 text-muted-foreground">
                      <span>Coupon</span>
                      <span>{o.coupon || "None"}</span>
                    </div>
                    <div className="flex justify-between gap-4 text-muted-foreground">
                      <span>Tax</span>
                      <span>{usd(o.tax)}</span>
                    </div>
                    {db.refunds
                      .filter((r) => r.orderId === id)
                      .map((r, i) => (
                        <div key={i} className="flex justify-between gap-4 text-destructive/90">
                          <span className="min-w-0">
                            Refund · {when(r.date)} · {r.reason}
                          </span>
                          <span className="shrink-0">−{usd(r.amount)}</span>
                        </div>
                      ))}
                  </div>
                  <div className="flex justify-between gap-4 border-t bg-muted/30 px-4 py-3 font-semibold">
                    <span>Total paid</span>
                    <span>{usd(o.amount)} USD</span>
                  </div>
                </div>
                <Facts
                  items={[
                    ["Reference", <span className="font-mono text-xs">{o.reference}</span>],
                    ...(o.receipt ? [["Receipt sent", when(o.receipt)] as [string, string]] : []),
                  ]}
                />
              </Section>
              <Section title="Provider events">
                <History rows={o.events} />
              </Section>
              {provider && (
                <Section title="Mock provider dashboard">
                  <Facts
                    items={[
                      ["Customer", o.user],
                      ["Charged", usd(o.amount) + " USD · " + o.status],
                      ["Refunded", usd(o.refunded) || "$0.00"],
                    ]}
                  />
                </Section>
              )}
              {["paid", "partially refunded"].includes(o.status) && (
                <Section
                  title="Refund"
                  surface
                  note={
                    db.users.some((u) => u.orderId === id)
                      ? "A full refund removes access and revokes active keys, including team seats."
                      : undefined
                  }
                >
                  <form
                    id="refund"
                    key={balance}
                    className="grid max-w-xs gap-2"
                    onSubmit={(e) => {
                      e.preventDefault()
                      run("Refund", id, { amount: String(new FormData(e.currentTarget).get("amount")) })
                    }}
                  >
                    <label htmlFor="amount" className="text-xs font-medium text-muted-foreground">
                      Refund amount (USD) <span className="font-normal">· ${balance} remaining</span>
                    </label>
                    <Input
                      id="amount"
                      name="amount"
                      type="number"
                      step="0.01"
                      min="0.01"
                      max={balance}
                      defaultValue={balance}
                      required
                    />
                  </form>
                </Section>
              )}
            </>
          )}
          {!admin && <Facts items={[["Plan", o.plan], ["Status", o.status]]} />}
        </Detail>
      )}
    </>
  )
}
