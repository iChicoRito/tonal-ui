import { useState } from "react"
import { Receipt } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge, Choice, Detail, EmptyState, Facts, Field, Grid, Section, plural, when } from "@/shared"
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
        <Detail
          size="lg"
          title={ticket.subject}
          description={
            <>
              <span className="font-mono text-xs">{ticket.id}</span> · Last update {when(ticket.updated)}
            </>
          }
          badges={
            <>
              <Badge value={ticket.status} />
              {ticket.priority && <Badge value="priority" />}
            </>
          }
          footer={
            <>
              <Button variant="outline" disabled={!body.trim()} onClick={() => send("Add internal note")}>
                Add internal note
              </Button>
              <Button disabled={!body.trim()} onClick={() => send("Send reply")}>
                Send reply
              </Button>
            </>
          }
          onClose={() => go(page)}
        >
          <Section title="Customer">
            <Facts
              items={[
                [
                  "Email",
                  <Button variant="link" className="h-auto p-0 font-normal" onClick={() => go("users", user.id)}>
                    {user.email}
                  </Button>,
                ],
                ["Plan", <Badge value={user.plan} />],
                ...(user.expiry ? [["Expires", when(user.expiry)] as [string, string]] : []),
              ]}
            />
            <div className="grid gap-2 pt-1">
              <h4 className="text-xs font-medium text-muted-foreground">Recent orders</h4>
              {orders.length === 0 ? (
                <EmptyState icon={Receipt} title="No orders yet" className="p-4" />
              ) : (
                <ul className="divide-y overflow-hidden rounded-lg border bg-muted/15 text-sm">
                  {orders.map((o) => (
                    <li key={o.id} className="flex items-center gap-3 px-3.5 py-2.5">
                      <Button variant="link" className="h-auto p-0 font-mono text-xs" onClick={() => go("orders", o.id)}>
                        {o.id}
                      </Button>
                      <span className="text-xs text-muted-foreground">{o.plan}</span>
                      <span className="ml-auto">
                        <Badge value={o.status} />
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Section>
          <Section title="Triage" surface>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Assigned to">
                <Choice
                  label="Assigned to"
                  className="w-full"
                  value={ticket.assigned}
                  onChange={(value) => run("Assign ticket", id, { value })}
                  options={[
                    { value: "", label: "Unassigned" },
                    ...db.admins.filter((a) => a.twoStep).map((a) => ({ value: a.id, label: a.email })),
                  ]}
                />
              </Field>
              <Field label="Status">
                <Choice
                  label="Status"
                  className="w-full capitalize"
                  value={ticket.status}
                  onChange={(value) => run("Change ticket status", id, { value })}
                  options={["open", "waiting", "solved"]}
                />
              </Field>
            </div>
            {ticket.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 border-t pt-3">
                <span className="mr-1 text-xs font-medium text-muted-foreground">Tags</span>
                {ticket.tags.map((t) => (
                  <Badge value={t} key={t} />
                ))}
              </div>
            )}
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
                placeholder="Add a tag…"
                value={tag}
                maxLength={32}
                onChange={(e) => setTag(e.target.value)}
              />
              <Button type="submit" variant="outline" className="shrink-0" disabled={!tag.trim()}>
                Add tag
              </Button>
            </form>
          </Section>
          <Section title="Conversation" hint={plural(ticket.messages.length, "message")}>
            <div className="grid gap-3">
              {ticket.messages.map((m, i) => (
                <article
                  key={i}
                  className={
                    "rounded-lg border p-3.5 text-sm " +
                    (m.internal ? "border-amber-500/35 bg-amber-500/[0.08]" : "bg-card")
                  }
                >
                  <p className="mb-1.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">{m.author}</span>
                    {m.internal && (
                      <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-medium text-amber-800 dark:text-amber-300">
                        Internal note
                      </span>
                    )}
                    <span className="tabular-nums">{when(m.date)}</span>
                  </p>
                  <p className="whitespace-pre-wrap wrap-anywhere leading-relaxed">{m.body}</p>
                </article>
              ))}
            </div>
            <Textarea
              className="min-h-28"
              aria-label="Message body"
              placeholder="Write a reply or private note…"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </Section>
        </Detail>
      )}
    </>
  )
}
