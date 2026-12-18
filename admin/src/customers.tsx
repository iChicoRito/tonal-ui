"use client"
import { useState } from "react"
import { Grid, Detail, Badge } from "@/shared"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import type { ScreenProps, User } from "./types"

const usd = (amount?: number) => (amount == null ? "" : "$" + amount.toFixed(2))
const mask = (key: { last4: string }) => "•••• •••• " + key.last4
const today = (n = 0) => new Date(Date.now() + 86400000 * n).toISOString().slice(0, 10)
function History({ rows }: { rows: string[] }) {
  return rows.length ? (
    <ul className="divide-y">
      {rows.map((text, i) => (
        <li key={i} className="py-3 whitespace-pre-wrap break-words">
          {text}
        </li>
      ))}
    </ul>
  ) : (
    <p className="py-4 text-muted-foreground">No records yet.</p>
  )
}
function Extend({ user, run }: { user: User; run: ScreenProps["run"] }) {
  const [expiry, setExpiry] = useState("")
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input
        className="w-auto"
        aria-label="New expiry"
        min={user.expiry}
        type="date"
        value={expiry}
        onChange={(e) => setExpiry(e.target.value)}
      />
      <Button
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
    <Button variant="ghost" onClick={() => go("users", uid)}>
      {contact(uid)}
    </Button>
  )
  const action = (name: string, target = id, input = {}) => (
    <Button
      size="sm"
      variant={["Delete account", "Ban user", "Revoke"].includes(name) ? "destructive" : "outline"}
      onClick={() => run(name, target, input)}
    >
      {name}
    </Button>
  )
  const group = "flex flex-wrap items-center gap-2"
  const fields = "grid gap-3 border-t pt-4"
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
          <Detail title={u.name} onClose={close}>
            <p>
              {u.email} · {id}
            </p>
            <Tabs key={id} defaultValue="Overview" className="min-w-0 gap-5">
              <div className="overflow-x-auto pb-1">
                <TabsList>
                  {tabs.map((t) => (
                    <TabsTrigger key={t} value={t}>
                      {t}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>
              <TabsContent value="Overview" className="space-y-5">
                <div className={group}>
                  <Badge value={u.plan} />
                  <Badge value={u.status} />
                  {u.source}
                  {u.expiry && " · Expires " + u.expiry}
                </div>
                {key && (
                  <Button variant="outline" onClick={() => go("licenses", key.id)}>
                    {mask(key)}
                  </Button>
                )}
                {team && (
                  <Button variant="ghost" onClick={() => go("teams", team.id)}>
                    {team.id} · {team.ownerId === id ? "Owner" : "Member"}
                  </Button>
                )}
                {admin && u.source !== "Team" && (
                  <section className={fields}>
                    <h3 className="font-semibold">Plans and access</h3>
                    {team && <p>Removing Ultra access also closes this team and removes all seats.</p>}
                    <div className={group}>
                      <select
                        className="control"
                        aria-label="Grant plan"
                        value={plan}
                        onChange={(e) => setPlan(e.target.value)}
                      >
                        <option>Premium</option>
                        <option>Ultra</option>
                      </select>
                      <select
                        className="control capitalize"
                        aria-label="Grant type"
                        value={source}
                        onChange={(e) => setSource(e.target.value)}
                      >
                        {["gift", "compensation", "partner", "test"].map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                      {plan === "Premium" && (
                        <Input
                          className="w-auto"
                          type="date"
                          aria-label="Grant expiry"
                          min={today(1)}
                          value={expiry}
                          onChange={(e) => setExpiry(e.target.value)}
                        />
                      )}
                      <Button
                        title={plan === u.plan ? "Already on this plan" : undefined}
                        disabled={plan === u.plan}
                        onClick={() => run("Grant access", id, { plan, source, expiry })}
                      >
                        Grant access
                      </Button>
                    </div>
                    {u.plan === "Premium" && <Extend user={u} run={run} />}
                    {u.plan !== "Free" && <div>{action("Downgrade to Free")}</div>}
                  </section>
                )}
                <section className={fields}>
                  <h3 className="font-semibold">Account · {u.sessions} active sessions</h3>
                  <div className={group}>
                    {action("Resend sign-in email")}
                    {admin && (
                      <>
                        {action("Sign out all sessions")}
                        {u.status !== "banned" && (
                          <>
                            {action(u.status === "active" ? "Suspend user" : "Unsuspend")}
                            {action("Ban user")}
                          </>
                        )}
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
                      </>
                    )}
                  </div>
                  {u.emailSent && <p>Sign-in email simulated at {new Date(u.emailSent).toLocaleString()}</p>}
                </section>
              </TabsContent>
              <TabsContent value="Orders">
                {db.orders
                  .filter((o) => o.userId === id)
                  .map((o) => (
                    <div className={group} key={o.id}>
                      <Button variant="ghost" onClick={() => go("orders", o.id)}>
                        {o.id}
                      </Button>
                      {admin ? o.date : o.plan} <Badge value={o.status} /> {usd(o.amount)}{" "}
                      {!!o.refunded && usd(o.refunded) + " returned"}
                    </div>
                  ))}
                {!db.orders.some((o) => o.userId === id) && "No orders yet."}
              </TabsContent>
              <TabsContent value="Downloads">
                {downloads.length} downloads
                <History rows={downloads.slice(0, 20).map((d) => d.date + " · " + d.soundId)} />
              </TabsContent>
              <TabsContent value="Sign-ins">
                <History rows={u.signIns.map((s) => [s.date, s.device, s.location].join(" · "))} />
              </TabsContent>
              <TabsContent value="Support">
                {!tickets.length && "No messages yet."}
                {tickets.map((t) => (
                  <section key={t.id}>
                    <Button variant="outline" onClick={() => go("support", t.id)}>
                      {t.subject}
                    </Button>
                    <History rows={t.messages.map((m) => m.author + " · " + m.body)} />
                  </section>
                ))}
              </TabsContent>
              <TabsContent value="Notes" className="space-y-3">
                <textarea
                  className="control w-full"
                  aria-label="Internal note"
                  placeholder="Internal note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
                <Button
                  disabled={!note.trim()}
                  onClick={async () => {
                    if (await run("Add note", id, { note })) setNote("")
                  }}
                >
                  Add note
                </Button>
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
          <Detail title={t.id + " · " + t.seats + " seats"} onClose={close}>
            {t.members.map((m) => (
              <div className={fields} key={m.email}>
                <div>{m.userId ? link(m.userId) : m.email}</div>
                <div className={group}>
                  <Badge value={m.userId === t.ownerId ? "Owner" : m.userId ? "active" : "invited"} />
                  {m.joined && "Joined " + m.joined}
                </div>
                {admin && m.userId !== t.ownerId && (
                  <div className={group}>
                    {m.userId && action("Transfer ownership", id, { email: m.email })}
                    {action(m.userId ? "Remove member" : "Cancel invite", id, { email: m.email })}
                  </div>
                )}
              </div>
            ))}
            {admin &&
              (t.members.length === 5 ? (
                <p>All five seats are in use.</p>
              ) : (
                <div className={fields}>
                  <Input
                    type="email"
                    aria-label="Invite email"
                    placeholder="Member email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <Button
                    disabled={!email}
                    onClick={async () => {
                      if (await run("Invite member", id, { email })) setEmail("")
                    }}
                  >
                    Invite member
                  </Button>
                </div>
              ))}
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
          <Detail title={k.key} onClose={close}>
            <div>{link(k.userId)}</div>
            <div className={group}>
              <Badge value={k.plan} />
              <Badge value={k.status} />
              Created {k.created}
            </div>
            {k.revoked && <p>Revoked {k.revoked}</p>}
            <section className={fields}>
              <h3 className="font-semibold">Usage · {k.devices} devices</h3>
              <History rows={k.usage} />
            </section>
            {admin && (
              <div className={group}>
                {k.status === "active" && action("Revoke")}
                {accounts.get(k.userId)?.plan === k.plan &&
                  !rows.some((r) => r.id !== id && r.userId === k.userId && r.status === "active") &&
                  action("Reissue")}
              </div>
            )}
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
          <Detail title={s.id} onClose={close}>
            <div>{link(s.userId)}</div>
            <div className={group}>
              Premium <Badge value={s.status} />
            </div>
            <p>
              Started {s.started} ·{" "}
              {s.status === "active"
                ? "Renews"
                : s.status === "canceled"
                  ? "Access until"
                  : s.status === "grace"
                    ? "Grace period ends"
                    : "Ended"}{" "}
              {s.renewal}
            </p>
            {["active", "grace", "canceled"].includes(s.status) && (
              <>
                <div>{action(s.status === "canceled" ? "Resume renewal" : "Cancel renewal")}</div>
                <Extend user={accounts.get(s.userId)!} run={run} />
              </>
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
          title={o.id}
          onClose={() => {
            setProvider(false)
            close()
          }}
        >
          {!admin ? (
            <div className={group}>
              <Badge value={o.plan} />
              <Badge value={o.status} />
            </div>
          ) : (
            <>
              <div>{link(o.userId)}</div>
              <div className={group}>
                <Badge value={o.status} />
                {o.date} · {o.reference}
              </div>
              <section className={fields}>
                <h3 className="font-semibold">Line items</h3>
                <p>
                  1 × {o.plan} {o.plan === "Ultra" ? "lifetime" : "annual"} · {o.type}
                </p>
                {admin && (
                  <>
                    <p>Coupon · {o.coupon || "None"}</p>
                    <p>
                      Total · {usd(o.amount)} USD including {usd(o.tax)} tax
                    </p>
                    {db.refunds
                      .filter((r) => r.orderId === id)
                      .map((r, i) => (
                        <p key={i}>
                          {r.date} · Refunded {usd(r.amount)} · {r.reason}
                        </p>
                      ))}
                  </>
                )}
              </section>
              <section className={fields}>
                <h3 className="font-semibold">Provider events</h3>
                <History rows={o.events} />
              </section>
            </>
          )}
          {admin && (
            <>
              <div className={group}>
                <Button variant="outline" onClick={() => setProvider(!provider)}>
                  {provider ? "Close provider dashboard" : "Open provider dashboard"}
                </Button>
                {o.status !== "failed" && action("Resend receipt")}
              </div>
              {provider && (
                <section className={fields}>
                  <h3 className="font-semibold">Mock provider dashboard</h3>
                  <p>
                    {o.reference} · {o.user}
                  </p>
                  <p>
                    {usd(o.amount)} USD · {o.status}
                  </p>
                  <p>Refunded · {usd(o.refunded)}</p>
                </section>
              )}
              {o.receipt && <p>Receipt simulated at {new Date(o.receipt).toLocaleString()}</p>}
              {["paid", "partially refunded"].includes(o.status) && (
                <form
                  key={balance}
                  className={fields}
                  onSubmit={(e) => {
                    e.preventDefault()
                    run("Refund", id, { amount: String(new FormData(e.currentTarget).get("amount")) })
                  }}
                >
                  <label htmlFor="amount">Refund amount (USD) · {balance} remaining</label>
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
                  {db.users.some((u) => u.orderId === id) && (
                    <p>A full refund removes access and revokes active keys, including team seats.</p>
                  )}
                  <Button type="submit">Refund</Button>
                </form>
              )}
            </>
          )}
        </Detail>
      )}
    </>
  )
}
