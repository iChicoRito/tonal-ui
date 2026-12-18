import type { Action, DB, User, Order, Role, Plan } from "./types"

type Customer = User & {
  orderId?: string
  source: string
  sessions: number
  emailSent?: string
  signIns: { date: string; device: string; location: string }[]
}
type Member = { email: string; userId?: string; joined: string }
type Team = { id: string; ownerId: string; created: string; members: Member[] }
type Payment = Order & {
  tax?: number
  coupon: string
  reference: string
  events: string[]
  receipt?: string
}
type Subscription = {
  id: string
  userId: string
  status: "active" | "grace" | "expired" | "canceled" | "upgraded"
  wasGrace?: boolean
  renewal: string
  started: string
}
export type Customers = {
  users: Customer[]
  teams: Team[]
  orders: Payment[]
  subscriptions: Subscription[]
  licenses: {
    id: string
    userId: string
    plan: Plan
    last4: string
    status: string
    created: string
    usage: string[]
    revoked?: string
  }[]
  refunds: { orderId: string; amount?: number; date: string; reason: string; admin: string }[]
}
const day = (offset = 0) => new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10)
const cents = (amount: number) => Math.round(amount * 100)
const managers: Role[] = ["Owner", "Admin"]
const all: Role[] = [...managers, "Support"]
function find<T extends { id: string }>(rows: T[], id: string) {
  const row = rows.find((r) => r.id === id)
  if (!row) throw Error("Record no longer exists.")
  return row
}
function issue(db: DB, u: Customer, created: string, usage: string[] = []) {
  const n = db.licenses.length + 1
  const key: Customers["licenses"][number] = {
    id: "KEY-" + n,
    userId: u.id,
    plan: u.plan,
    last4: ((n * 17713) % 1679616).toString(36).padStart(4, "0").toUpperCase(),
    status: "active",
    created,
    usage,
  }
  db.licenses.unshift(key)
  return key
}
function refundRecord(db: DB, o: Payment, amount: number, date: string, admin: string, reason: string) {
  o.refunded = (cents(o.refunded || 0) + cents(amount)) / 100
  o.status = o.refunded === o.amount ? "refunded" : "partially refunded"
  o.events.push(date + " · " + o.status)
  db.refunds.unshift({ orderId: o.id, amount, date, admin, reason })
}
export function seed(db: DB) {
  db.users = []
  db.orders = []
  db.subscriptions = []
  db.teams = []
  db.licenses = []
  db.refunds = []
  const first =
    "Mia Lee Zara Alex Rowan Kim Lin Robin Iris Leo Asha Jules Kai Clara Eli Alma Ellis Noor Ava Finn".split(
      " ",
    )
  const last =
    "Frost Cruz Hall Rivera Patel Hasan Zhao Brooks Tan West Garcia Klein Silva Young Becker Park North Reed Lane Ito Okafor Singh Baker Moss Costa".split(
      " ",
    )
  for (let i = 0; i < 500; i++) {
    const name = first[i % 20] + " " + last[(i + Math.floor(i / 100)) % 25]
    const ultra = i < 12 || (i >= 132 && i < 160)
    const paid = i < 250
    const plan = ultra ? "Ultra" : i < 132 ? "Premium" : "Free"
    const age = ultra
      ? (i * 7) % 365
      : i < 132
        ? i % 8 === 0
          ? 366
          : i % 5 === 0
            ? 365 - (i % 7)
            : (i * 71) % 365
        : 365 + (i % 80)
    const periods = i >= 120 && i < 132 ? 0 : i >= 132 && i < 150 ? 2 : 3
    const signup = day(paid ? -age - 365 * periods - (i % 90) : -((i * 67) % 480))
    const lastLogin = day(-i % 19) > signup ? day(-i % 19) : signup
    const u: Customer = {
      id: "U-" + (1001 + i),
      name,
      email: name.toLowerCase().replace(" ", ".") + "@example.test",
      plan,
      status: i % 61 === 9 ? "banned" : i % 37 === 6 ? "suspended" : "active",
      signup,
      lastLogin,
      expiry: "",
      notes: [],
      source: plan === "Free" ? "Free" : "Purchase",
      sessions: i % 3,
      signIns: [0, 1, 2]
        .filter((n) => n === 0 || day((-i % 19) - n * 3) >= signup)
        .map((n) => ({
          date: n ? day((-i % 19) - n * 3) : lastLogin,
          device: ["Chrome · Windows", "Safari · iOS", "Firefox · Linux"][(i + n) % 3],
          location: ["Paris, FR", "Austin, US", "Osaka, JP", "Singapore, SG"][i % 4],
        })),
    }
    db.users.push(u)
    if (!paid) continue
    const grace = plan === "Premium" && age > 365
    const renewal = day((grace ? 370 : 365) - age)
    if (plan === "Premium") u.expiry = renewal
    db.subscriptions.push({
      id: "SUB-" + (5001 + i),
      userId: u.id,
      started: day(-age - 365 * periods),
      renewal: ultra ? day(-age) : renewal,
      status: ultra
        ? "upgraded"
        : plan === "Free"
          ? "expired"
          : grace
            ? "grace"
            : i % 7 === 0
              ? "canceled"
              : "active",
    })
    for (let j = periods; j >= 0; j--) {
      const n = db.orders.length + 10001
      const date = day(-age - j * 365)
      const amount = ultra && !j ? 39.99 : i % 23 === 1 && j === periods ? 12 : 15
      const status = !j && plan === "Free" && i % 9 === 0 ? "chargeback" : "paid"
      const o: Payment = {
        id: "ORD-" + n,
        userId: u.id,
        plan: ultra && !j ? "Ultra" : "Premium",
        date,
        status,
        type: j === periods ? "new" : ultra && !j ? "upgrade" : "renewal",
        amount,
        refunded: 0,
        tax: i % 3 === 1 ? Math.round(amount * 8) / 100 : 0,
        coupon: i % 23 === 1 && j === periods ? "FOUNDERS" : "",
        reference: "txn_" + n,
        events: [date + " · created", date + " · paid"],
      }
      if (status === "chargeback") o.events.push(day(-age + 7) + " · chargeback")
      else if (!j && plan === "Free" && i % 4 === 0)
        refundRecord(db, o, amount, day(-age + 3), "Provider", "Returned purchase")
      else if (!j && i % 17 === 2) refundRecord(db, o, 3, day(-age), "Provider", "Courtesy credit")
      if (!j && plan !== "Free") u.orderId = o.id
      db.orders.push(o)
    }
    if (grace || (plan === "Free" && i % 5 === 0)) {
      const n = db.orders.length + 10001,
        date = day(365 - age)
      db.orders.push({
        id: "ORD-" + n,
        userId: u.id,
        plan: "Premium",
        amount: 15,
        refunded: 0,
        type: "renewal",
        date,
        status: "failed",
        reference: "txn_" + n,
        tax: 0,
        coupon: "",
        events: [date + " · payment failed"],
      })
    }
    const key = issue(
      db,
      u,
      day(-age),
      [i % 2 ? "Desktop" : "Laptop", "Studio workstation", "Phone"].slice(0, 1 + (i % 3)),
    )
    if (plan === "Free") {
      key.plan = "Premium"
      key.status = "revoked"
      key.revoked = renewal
    }
  }
  db.orders.sort((a, b) => b.date.localeCompare(a.date))
  for (let i = 0; i < 8; i++) {
    const owner = db.users[i],
      created = day(-i * 7)
    const members: Member[] = [{ email: owner.email, userId: owner.id, joined: created }]
    for (const u of db.users.slice(250 + i * 3, 251 + i * 3 + (i % 3))) {
      u.plan = "Ultra"
      u.source = "Team"
      members.push({ email: u.email, userId: u.id, joined: created })
      issue(db, u, created)
    }
    members.push({ email: "invite" + i + "@example.test", joined: "" })
    db.teams.push({ id: "TEAM-" + (301 + i), ownerId: owner.id, created, members })
  }
}
export function refresh(db: DB) {
  const spent = new Map<string, number>()
  for (const o of db.orders)
    if (["paid", "partially refunded"].includes(o.status))
      spent.set(o.userId, (spent.get(o.userId) || 0) + cents(o.amount!) - cents(o.refunded || 0))
  for (const u of db.users) u.spent = (spent.get(u.id) || 0) / 100
}
export function redact(db: DB) {
  for (const o of db.orders) {
    delete o.amount
    delete o.refunded
    delete o.tax
  }
  for (const u of db.users) delete u.spent
  db.refunds = []
}

function revoke(k: Customers["licenses"][number]) {
  k.status = "revoked"
  k.revoked = day()
}
function changePlan(db: DB, u: Customer, plan: Plan, expiry = "", source = "Free") {
  const team = db.teams.find((t) => t.ownerId === u.id)
  if (team && plan !== "Ultra") {
    db.teams = db.teams.filter((t) => t !== team)
    for (const m of team.members)
      if (m.userId && m.userId !== u.id) changePlan(db, find(db.users, m.userId), "Free")
  }
  for (const k of db.licenses) if (k.userId === u.id && k.status === "active") revoke(k)
  const sub = db.subscriptions.find((s) => s.userId === u.id)
  if (sub && u.plan === "Premium") {
    sub.status = plan === "Ultra" ? "upgraded" : "expired"
    sub.renewal = day()
  }
  Object.assign(u, { plan, expiry, source, orderId: undefined })
  if (plan !== "Free") issue(db, u, day())
}
function account(
  run: (db: DB, u: Customer, input: Record<string, string>, admin: string) => void,
  roles = managers,
  risky = true,
): Action {
  return {
    roles,
    risky,
    run(db, id, input, actor) {
      const u = find(db.users, id)
      if (u.status === "deleted") throw Error("Account deleted.")
      const snapshot = () => ({
        status: u.status,
        plan: u.plan,
        source: u.source,
        expiry: u.expiry,
        sessions: u.sessions,
        emailSent: u.emailSent,
        notes: u.notes.length,
      })
      const before = snapshot()
      run(db, u, input, actor.email)
      return { userId: id, before, after: snapshot() }
    },
  }
}
function date(value: string, min = day()) {
  if (
    !/^\d{4}-\d\d-\d\d$/.test(value) ||
    value <= min ||
    !Number.isFinite(Date.parse(value)) ||
    new Date(value).toISOString().slice(0, 10) !== value
  )
    throw Error("Choose a date after " + min + ".")
  return value
}
function renewal(from: string, to: Subscription["status"]): Action {
  return {
    roles: managers,
    risky: true,
    run(db, id) {
      const s = find(db.subscriptions, id)
      if (s.status !== from && !(s.status === "grace" && from === "active"))
        throw Error("Renewal cannot be changed.")
      const before = s.status
      if (to === "canceled") s.wasGrace = before === "grace"
      s.status = to === "active" && s.wasGrace ? "grace" : to
      return { userId: s.userId, before, after: s.status }
    },
  }
}
function member(action: "transfer" | "remove" | "cancel" | "invite"): Action {
  return {
    roles: managers,
    risky: action !== "invite",
    run(db, id, input) {
      const team = find(db.teams, id),
        email = input.email.trim().toLowerCase()
      const before = structuredClone(team)
      const m = team.members.find((m) => m.email === email)
      if (action === "invite") {
        if (team.members.length >= 5) throw Error("All five seats are in use.")
        if (
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
          db.teams.some((t) => t.members.some((m) => m.email === email))
        )
          throw Error("Enter a valid email outside existing teams.")
        team.members.push({ email, joined: "" })
      } else {
        if (!m || m.userId === team.ownerId || Boolean(m.userId) === (action === "cancel"))
          throw Error("Choose an eligible team member.")
        if (action === "transfer") {
          const previous = find(db.users, team.ownerId),
            next = find(db.users, m.userId!)
          if (next.status !== "active") throw Error("Choose an active account.")
          next.source = previous.source
          next.orderId = previous.orderId
          previous.source = "Team"
          delete previous.orderId
          team.ownerId = next.id
        } else {
          team.members = team.members.filter((row) => row !== m)
          if (m.userId) changePlan(db, find(db.users, m.userId), "Free")
        }
      }
      return { userId: m?.userId || team.ownerId, before, after: team }
    },
  }
}
export const actions: Record<string, Action> = {
  "Suspend user": account((_, u) => {
    u.status = "suspended"
    u.sessions = 0
  }),
  Unsuspend: account((_, u) => {
    u.status = "active"
  }),
  "Ban user": {
    ...account((_, u) => {
      u.status = "banned"
      u.sessions = 0
    }),
    word: "BAN",
  },
  "Sign out all sessions": account((_, u) => {
    u.sessions = 0
  }),
  "Resend sign-in email": account(
    (_, u, i) => {
      u.emailSent = i.now
    },
    all,
    false,
  ),
  "Add note": account(
    (_, u, i, admin) => {
      if (!i.note?.trim()) throw Error("Enter a note.")
      u.notes.unshift(admin + " · " + day() + "\n" + i.note.trim())
    },
    all,
    false,
  ),
  "Delete account": {
    ...account(
      (db, u) => {
        changePlan(db, u, "Free")
        for (const team of db.teams) team.members = team.members.filter((m) => m.email !== u.email)
        Object.assign(u, {
          status: "deleted",
          email: "deleted-" + u.id + "@example.test",
          name: "Deleted account",
          signIns: [],
          sessions: 0,
          notes: [],
        })
      },
      ["Owner"],
    ),
    word: "DELETE",
  },
  "Grant access": account((db, u, i) => {
    if (u.plan === i.plan) throw Error("This account already has that plan.")
    if (u.source === "Team") throw Error("Remove this member from their team first.")
    if (
      !["gift", "compensation", "partner", "test"].includes(i.source) ||
      !["Premium", "Ultra"].includes(i.plan)
    )
      throw Error("Select a plan and grant type.")
    changePlan(db, u, i.plan as Plan, i.plan === "Premium" ? date(i.expiry) : "", i.source)
  }),
  "Downgrade to Free": account((db, u) => {
    if (u.source === "Team") throw Error("Remove this member from their team first.")
    changePlan(db, u, "Free")
  }),
  "Extend expiry": account((db, u, i) => {
    if (u.plan !== "Premium") throw Error("Only Premium access can be extended.")
    u.expiry = date(i.expiry, u.expiry > day() ? u.expiry : day())
    const s = db.subscriptions.find((s) => s.userId === u.id && !["expired", "upgraded"].includes(s.status))
    if (s) s.renewal = u.expiry
  }),
  "Cancel renewal": renewal("active", "canceled"),
  "Resume renewal": renewal("canceled", "active"),
  Refund: {
    roles: managers,
    risky: true,
    run(db, id, input, actor) {
      const o = find(db.orders, id),
        amount = Number(input.amount)
      if (
        !["paid", "partially refunded"].includes(o.status) ||
        !/^\d+(\.\d{1,2})?$/.test(input.amount) ||
        amount <= 0 ||
        cents(amount) + cents(o.refunded || 0) > cents(o.amount!)
      )
        throw Error("Enter an amount up to the remaining balance.")
      const before = structuredClone(o)
      refundRecord(db, o, amount, day(), actor.email, input.reason)
      const u = db.users.find((u) => u.orderId === id)
      if (u && o.status === "refunded") changePlan(db, u, "Free")
      return { userId: o.userId, before, after: o }
    },
  },
  "Resend receipt": {
    roles: managers,
    run(db, id, input) {
      const o = find(db.orders, id),
        before = o.receipt || "Original"
      o.receipt = input.now
      return { userId: o.userId, before, after: o.receipt }
    },
  },
  Revoke: {
    roles: managers,
    risky: true,
    run(db, id) {
      const key = find(db.licenses, id),
        before = key.status
      revoke(key)
      return { userId: key.userId, before, after: key.status }
    },
  },
  Reissue: {
    roles: managers,
    risky: true,
    run(db, id) {
      const key = find(db.licenses, id),
        u = find(db.users, key.userId)
      if (u.plan === "Free" || key.plan !== u.plan) throw Error("A matching paid plan is required.")
      const active = db.licenses.find((k) => k.status === "active" && k.userId === u.id)
      if (active && active.id !== id) throw Error("Reissue the active key instead.")
      if (active) revoke(active)
      return { userId: u.id, before: key.last4, after: issue(db, u, day()).last4 }
    },
  },
  "Invite member": member("invite"),
  "Transfer ownership": member("transfer"),
  "Remove member": member("remove"),
  "Cancel invite": member("cancel"),
}
