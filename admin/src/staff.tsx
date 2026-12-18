import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge, Detail, Grid } from "@/shared"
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
          <Detail title={item.action} onClose={close}>
            <p>
              {item.target} · {new Date(item.time).toLocaleString()}
            </p>
            <p>{item.admin}</p>
            <p>Reason · {item.reason || "—"}</p>
            {(["before", "after"] as const).map((key) => (
              <section key={key}>
                <h3 className="mb-2 font-semibold capitalize">{key}</h3>
                <pre className="rounded-xl bg-muted p-4 text-xs whitespace-pre-wrap wrap-anywhere">
                  {format(item[key])}
                </pre>
              </section>
            ))}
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
  const options = roles.map((r) => <option key={r}>{r}</option>)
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
        <Detail title="Invite admin" onClose={close}>
          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault()
              if (await run("Invite admin", email, { role })) close()
            }}
          >
            <Input
              type="email"
              required
              aria-label="Admin email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
            />
            <select
              className="control"
              aria-label="Role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              {options}
            </select>
            <p>Invitation only. Access begins after simulated two-step setup.</p>
            <Button type="submit">Send invitation</Button>
          </form>
        </Detail>
      )}
      {selected && (
        <Detail title={selected.email} onClose={close}>
          <p>
            {selected.twoStep ? "Two-step login enabled" : "Access blocked until two-step login is set up."}
          </p>
          {!selected.twoStep && <Button onClick={() => run("Simulate setup", id)}>Simulate setup</Button>}
          {selected.id === actor.id ? (
            <p>Ask another owner to manage your account.</p>
          ) : (
            <>
              <label className="block">
                Role{" "}
                <select
                  className="control"
                  value={selected.role}
                  onChange={(e) => run("Change role", id, { role: e.target.value })}
                >
                  {options}
                </select>
              </label>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  disabled={selected.signedOut}
                  onClick={() => run("Force sign-out", id)}
                >
                  Force sign-out
                </Button>
                <Button
                  variant="destructive"
                  onClick={async () => {
                    if (await run("Remove admin", id)) close()
                  }}
                >
                  Remove admin
                </Button>
              </div>
            </>
          )}
        </Detail>
      )}
    </>
  )
}
