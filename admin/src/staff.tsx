import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge, Choice, Detail, Facts, Field, Grid, Section, when } from "@/shared"
import { roles } from "./insight-service"
import type { ScreenProps } from "./types"

function format(value: string) {
  try {
    return JSON.stringify(JSON.parse(value), null, 2)
  } catch {
    return value || "—"
  }
}

export default function Staff({ db, actor, go, page, id, run }: ScreenProps) {
  const [role, setRole] = useState("Support")
  const [email, setEmail] = useState("")
  const close = () => go(page)
  if (page === "audit") {
    const item = db.audit.find((a) => a.id === id)
    return (
      <>
        <Grid
          rows={db.audit}
          columns={{
            time: "Time",
            admin: "Admin",
            action: "Action",
            target: "Target",
            reason: "Reason",
            before: "Before",
            after: "After",
          }}
          date="time"
          filters={["admin", "action", "target"]}
          onOpen={(r) => go(page, r.id)}
          render={{
            time: (r) => new Date(r.time).toLocaleString(),
            before: (r) => <div className="max-w-48 truncate">{r.before}</div>,
            after: (r) => <div className="max-w-48 truncate">{r.after}</div>,
          }}
        />
        {item && (
          <Detail
            size="lg"
            title={item.action}
            description={
              <>
                {item.admin} · {when(item.time)} · <span className="font-mono text-xs">{item.id}</span>
              </>
            }
            onClose={close}
          >
            <Section title="Details">
              <Facts
                items={[
                  ["Target", <span className="font-mono text-xs">{item.target}</span>],
                  ["Reason", item.reason || "—"],
                ]}
              />
            </Section>
            <Section title="Change">
              <div className="grid gap-3 sm:grid-cols-2">
                {(["before", "after"] as const).map((key) => (
                  <div key={key} className="grid min-w-0 content-start overflow-hidden rounded-lg border bg-muted/20">
                    <div className="border-b bg-muted/40 px-3 py-1.5 text-xs font-medium capitalize text-muted-foreground">
                      {key}
                    </div>
                    <pre className="p-3 text-xs leading-relaxed whitespace-pre-wrap wrap-anywhere">
                      {format(item[key])}
                    </pre>
                  </div>
                ))}
              </div>
            </Section>
          </Detail>
        )}
      </>
    )
  }
  const rows = db.admins.map((a) => ({
    ...a,
    login: a.twoStep ? "Enabled" : "Pending",
    session: a.signedOut ? "Signed out" : "Signed in",
  }))
  const selected = rows.find((a) => a.id === id)
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">Every account requires two-step login.</p>
        <Button
          onClick={() => {
            setRole("Support")
            setEmail("")
            go(page, "invite")
          }}
        >
          Invite admin
        </Button>
      </div>
      <Grid
        rows={rows}
        columns={{
          email: "Account",
          role: "Role",
          login: "Two-step login",
          session: "Session",
          lastLogin: "Last sign-in",
        }}
        filters={["role", "login"]}
        render={{
          login: (r) => <Badge value={r.login} />,
          lastLogin: (r) => (r.lastLogin ? new Date(r.lastLogin).toLocaleString() : "Never"),
        }}
        onOpen={(r) => go(page, r.id)}
      />
      {id === "invite" && (
        <Detail
          size="md"
          title="Invite admin"
          description="Invitation only. Access begins after simulated two-step setup."
          footer={
            <>
              <Button type="button" variant="outline" onClick={close}>
                Cancel
              </Button>
              <Button type="submit" form="invite">
                Send invitation
              </Button>
            </>
          }
          onClose={close}
        >
          <form
            id="invite"
            className="grid gap-4 rounded-lg border bg-muted/20 p-4"
            onSubmit={async (e) => {
              e.preventDefault()
              if (await run("Invite admin", email, { role })) close()
            }}
          >
            <Field label="Email">
              <Input
                type="email"
                required
                aria-label="Admin email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
              />
            </Field>
            <Field label="Role">
              <Choice label="Role" className="w-full sm:w-52" value={role} onChange={setRole} options={[...roles]} />
            </Field>
          </form>
        </Detail>
      )}
      {selected && (
        <Detail
          size="md"
          title={selected.email}
          description={selected.role + " · last sign-in " + (selected.lastLogin ? when(selected.lastLogin) : "never")}
          badges={
            <>
              <Badge value={selected.login} />
              <Badge value={selected.session} />
            </>
          }
          onClose={close}
        >
          <Section title="Two-step login" surface>
            <p className="text-sm text-muted-foreground">
              {selected.twoStep
                ? "Two-step login enabled. It is required at every sign-in."
                : "Access blocked until two-step login is set up."}
            </p>
            {!selected.twoStep && (
              <Button size="sm" className="justify-self-start" onClick={() => run("Simulate setup", id)}>
                Simulate setup
              </Button>
            )}
          </Section>
          {selected.id === actor.id ? (
            <Section title="Role" surface note="You can't change your own role. Ask another owner to manage your account.">
              <p className="text-sm font-medium">{selected.role}</p>
            </Section>
          ) : (
            <>
              <Section title="Role" surface>
                <Field label="Assigned role">
                  <Choice
                    label="Role"
                    className="w-full sm:w-52"
                    value={selected.role}
                    onChange={(role) => run("Change role", id, { role })}
                    options={[...roles]}
                  />
                </Field>
              </Section>
              <Section title="Danger zone" tone="danger" note="These take effect right away.">
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={selected.signedOut}
                    onClick={() => run("Force sign-out", id)}
                  >
                    Force sign-out
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={async () => {
                      if (await run("Remove admin", id)) close()
                    }}
                  >
                    Remove admin
                  </Button>
                </div>
              </Section>
            </>
          )}
        </Detail>
      )}
    </>
  )
}
