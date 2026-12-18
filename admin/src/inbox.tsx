import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge, Detail, Grid } from "@/shared"
import type { ScreenProps } from "./types"

export default function Inbox({ db, id, go, page, run }: ScreenProps) {
  const [body, setBody] = useState("")
  const [tag, setTag] = useState("")
  const tickets = db.tickets
    .map((t) => {
      const user = db.users.find((u) => u.id === t.userId)!
      return {
        ...t,
        email: user.email,
        plan: user.plan,
        owner: db.admins.find((a) => a.id === t.assigned)?.email ?? "Unassigned",
        labels: t.tags.join(", "),
      }
    })
    .sort((a, b) => Number(b.priority) - Number(a.priority) || b.updated.localeCompare(a.updated))
  const ticket = tickets.find((t) => t.id === id)
  const user = db.users.find((u) => u.id === ticket?.userId)
  const orders = db.orders
    .filter((o) => o.userId === user?.id)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)
  async function send(action: string) {
    if (await run(action, id, { value: body })) setBody((current) => (current === body ? "" : current))
  }
  return (
    <>
      <Grid
        rows={tickets}
        columns={{
          subject: "Subject",
          email: "User",
          plan: "Plan",
          status: "Status",
          owner: "Assigned to",
          updated: "Last update",
          labels: "Tags",
        }}
        date="updated"
        filters={["plan", "status", "owner"]}
        render={{
          plan: (r) => (
            <>
              <Badge value={r.plan} /> {r.priority && "Priority"}
            </>
          ),
          status: (r) => <Badge value={r.status} />,
          updated: (r) => new Date(r.updated).toLocaleString(),
        }}
        onOpen={(r) => go(page, r.id)}
      />
      {ticket && user && (
        <Detail title={ticket.subject} onClose={() => go(page)}>
          <div className="grid gap-4 @container">
            <aside className="space-y-2 rounded-xl border p-4 text-sm">
              <button className="underline" onClick={() => go("users", user.id)}>
                {user.email}
              </button>{" "}
              <Badge value={user.plan} /> {user.expiry && "Expires " + user.expiry}
              <h3 className="font-semibold">Recent orders</h3>
              {orders.length === 0 && "No orders"}
              {orders.map((o) => (
                <button
                  key={o.id}
                  className="flex w-full justify-between gap-2 hover:underline"
                  onClick={() => go("orders", o.id)}
                >
                  {o.id} · {o.plan} <Badge value={o.status} />
                </button>
              ))}
            </aside>
            <div className="flex flex-wrap gap-2">
              <select
                className="control max-w-full"
                aria-label="Assigned to"
                value={ticket.assigned}
                onChange={(e) => run("Assign ticket", id, { value: e.target.value })}
              >
                <option value="">Unassigned</option>
                {db.admins
                  .filter((a) => a.twoStep)
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.email}
                    </option>
                  ))}
              </select>
              <select
                className="control"
                aria-label="Status"
                value={ticket.status}
                onChange={(e) => run("Change ticket status", id, { value: e.target.value })}
              >
                {["open", "waiting", "solved"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              {ticket.tags.map((t) => (
                <Badge value={t} key={t} />
              ))}
            </div>
            <form
              className="flex gap-2"
              onSubmit={async (e) => {
                e.preventDefault()
                if (await run("Add tag", id, { value: tag }))
                  setTag((current) => (current === tag ? "" : current))
              }}
            >
              <Input
                aria-label="New tag"
                placeholder="New tag"
                value={tag}
                maxLength={32}
                onChange={(e) => setTag(e.target.value)}
              />
              <Button type="submit" variant="outline" disabled={!tag.trim()}>
                Add tag
              </Button>
            </form>
            {ticket.messages.map((m, i) => (
              <article
                key={i}
                className={
                  m.internal ? "rounded-xl border border-amber-500/50 bg-amber-500/10 p-3" : "border-t pt-3"
                }
              >
                <p className="mb-2 text-xs text-muted-foreground">
                  {m.internal && "Internal note · "}
                  {m.author} · {new Date(m.date).toLocaleString()}
                </p>
                <p className="whitespace-pre-wrap wrap-anywhere">{m.body}</p>
              </article>
            ))}
            <textarea
              className="control min-h-28"
              aria-label="Message body"
              placeholder="Write a reply or private note…"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              <Button disabled={!body.trim()} onClick={() => send("Send reply")}>
                Send reply
              </Button>
              <Button variant="outline" disabled={!body.trim()} onClick={() => send("Add internal note")}>
                Add internal note
              </Button>
            </div>
          </div>
        </Detail>
      )}
    </>
  )
}
