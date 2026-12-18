import type { Action, DB, Download, Role, Staff, Ticket } from "./types"

type Message = { author: string; body: string; internal: boolean; date: string }
type Conversation = Ticket & { assigned: string; priority: boolean; tags: string[]; messages: Message[] }
type Alert = { id: string; type: string; userId: string; details: string; status: string; date: string }
export type Insights = {
  admins: (Staff & { signedOut: boolean })[]
  downloads: (Download & { ip: string; watermark: string })[]
  tickets: Conversation[]
  alerts: Alert[]
}
const day = 86400000
export const roles: Role[] = ["Owner", "Admin", "Support"]
const issues = [
  [
    "Missing team invitation",
    "I invited my teammate on Friday. Can you check whether their invitation went through?",
  ],
  ["Using sounds offline", "Does my license cover a desktop app that works without internet access?"],
  ["Finding my invoice", "Where can I find an invoice for my last renewal?"],
  ["Moving to a new computer", "Can I use my current license on a replacement laptop?"],
  ["Keyboard previews", "How can I try individual switches before upgrading?"],
  ["Account email change", "I changed jobs. How do I update my email without losing my library?"],
  ["Download interrupted", "My connection dropped while downloading a pack. Can I resume it?"],
  ["Subscription renewal", "Can I turn off automatic renewal and keep access until the end of this year?"],
]
export function seed(db: DB) {
  const now = Date.now()
  const ago = (n: number) => new Date(now - n * day).toISOString()
  db.admins = ["mila", "david", "avery", "devon", "chris", "mina"].map((name, i) => ({
    id: "ADM-" + (i + 1),
    email: name + "@tonal.example",
    role: roles[i % 3],
    twoStep: i !== 5,
    lastLogin: i === 5 ? "" : ago(0.02 + i * 0.6),
    signedOut: i === 5,
  }))
  db.tickets = Array.from({ length: 24 }, (_, i) => {
    const user = db.users[i * 17],
      [subject, body] = issues[i % issues.length]
    const assigned = i % 4 ? db.admins[i % 3].id : ""
    const updated = ago(0.01 + i * i * 0.05)
    const messages: Message[] = [{ author: user.email, body, date: updated, internal: false }]
    if (i % 3 === 1)
      messages.push({
        author: db.admins[1].email,
        body: "Can you confirm which email you used to sign up?",
        internal: false,
        date: updated,
      })
    return {
      id: "T-" + (2089 - i),
      subject,
      userId: user.id,
      status: ["open", "waiting", "solved"][i % 3],
      assigned,
      priority: user.plan === "Ultra",
      tags: [],
      updated,
      messages,
    }
  })
  db.downloads = []
  const add = (soundId: string, userId: string, date: string) => {
    const n = db.downloads.length + 1
    db.downloads.push({
      id: "DL-" + n,
      soundId,
      userId,
      date,
      ip: "192.0." + (n % 255) + ".x",
      watermark: "WM-" + n.toString(36),
    })
  }
  const customers = db.users.filter((u) => u.plan === "Ultra")
  db.sounds.forEach((sound, i) => {
    const count = i % 347 === 0 ? 80 - (i % 31) : 1 + (i % 5)
    for (let j = 0; j < count; j++) {
      const user = customers[(i * 17 + j) % customers.length]
      add(
        sound.id,
        user.id,
        ago((Math.min(90, (now - Date.parse(user.signup)) / day) * ((i * 373 + j * 199) % 1000)) / 1000),
      )
    }
  })
  for (let i = 0; i < 480; i++)
    add(db.sounds[i].id, customers[i < 400 ? 0 : 1].id, ago(i < 400 ? i / 440 : (i - 400) / 86400))
  db.alerts = [
    ["High download volume", "400 downloads in the last 24 hours"],
    ["Rapid downloads", "80 downloads in under two minutes"],
    ["Failed requests", "42 requests denied in 15 minutes"],
  ].map(([type, details], i) => ({
    id: "AL-" + (i + 1),
    type,
    details,
    date: ago(i * 0.02),
    status: "new",
    userId: customers[i].id,
  }))
  db.audit = db.tickets
    .filter((t) => t.assigned)
    .map((t) => ({
      id: "LOG-" + t.id,
      time: t.updated,
      admin: db.admins[0].email,
      action: "Assign ticket",
      target: t.id,
      userId: t.userId,
      reason: "Support rotation",
      before: "Unassigned",
      after: account(db, t.assigned).email,
    }))
}
export function refresh(db: DB) {
  for (const ticket of db.tickets)
    ticket.priority = db.users.find((u) => u.id === ticket.userId)?.plan === "Ultra"
}
export function redact(db: DB) {
  db.alerts = []
}
function account(db: DB, id: string) {
  const member = db.admins.find((a) => a.id === id)
  if (!member) throw Error("Admin account no longer exists.")
  return member
}
function role(value: string) {
  const match = roles.find((r) => r === value)
  if (!match) throw Error("Choose a valid role.")
  return match
}
function changeStaff(edit: (db: DB, staff: Insights["admins"][number], value: string) => void): Action {
  return {
    roles: ["Owner"],
    risky: true,
    run(db, id, input, actor) {
      const staff = account(db, id)
      if (actor.id === id) throw Error("Another owner must manage your account.")
      const before = { ...staff }
      edit(db, staff, input.role)
      if (!db.admins.some((a) => a.role === before.role && a.twoStep && !a.signedOut))
        throw Error("Keep one signed-in account for each demo role. Invite a replacement first.")
      return { before, after: db.admins.find((a) => a.id === id) ?? "Removed" }
    },
  }
}
function ticketAction(
  edit: (ticket: Conversation, value: string, actor: Staff, db: DB, now: string) => void,
): Action {
  return {
    roles,
    run(db, id, input, actor) {
      const ticket = db.tickets.find((t) => t.id === id)
      if (!ticket) throw Error("Conversation not found.")
      const { messages, ...meta } = ticket
      const before = { ...meta, tags: [...meta.tags], messageCount: messages.length }
      edit(ticket, input.value.trim(), actor, db, input.now)
      ticket.updated = input.now
      const { messages: updated, ...after } = ticket
      return {
        before,
        after: {
          ...after,
          messageCount: updated.length,
          message: updated.length > before.messageCount ? updated.at(-1) : undefined,
        },
        userId: ticket.userId,
      }
    },
  }
}
function message(internal: boolean) {
  return ticketAction((ticket, body, actor, _, date) => {
    if (!body) throw Error("Enter a message.")
    ticket.messages.push({ author: actor.email, body, date, internal })
    if (!internal) ticket.status = "waiting"
  })
}
export const actions: Record<string, Action> = {
  "Send reply": message(false),
  "Add internal note": message(true),
  "Assign ticket": ticketAction((ticket, id, _, db) => {
    if (id && !account(db, id).twoStep) throw Error("Select an active admin.")
    ticket.assigned = id
  }),
  "Change ticket status": ticketAction((ticket, status) => {
    if (!["open", "waiting", "solved"].includes(status)) throw Error("Choose a valid status.")
    ticket.status = status
  }),
  "Add tag": ticketAction((ticket, tag) => {
    if (!tag || ticket.tags.includes(tag)) throw Error("Enter a new tag.")
    ticket.tags.push(tag)
  }),
  "Mark reviewed": {
    roles: ["Owner", "Admin"],
    run(db, id) {
      const alert = db.alerts.find((a) => a.id === id)
      if (!alert || alert.status !== "new") throw Error("No pending alert.")
      alert.status = "reviewed"
      return { before: "new", after: alert.status, userId: alert.userId }
    },
  },
  "Invite admin": {
    roles: ["Owner"],
    risky: true,
    run(db, id, input) {
      const email = id.trim().toLowerCase()
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || db.admins.some((a) => a.email === email))
        throw Error("Use a valid email without an existing invitation.")
      const after = {
        id: "ADM-" + input.now,
        email,
        role: role(input.role),
        signedOut: true,
        twoStep: false,
        lastLogin: "",
      }
      db.admins.push(after)
      return { before: "No account", after }
    },
  },
  "Change role": changeStaff((_, a, value) => {
    a.role = role(value)
  }),
  "Remove admin": {
    ...changeStaff((db, a) => {
      db.admins = db.admins.filter((m) => m !== a)
      for (const ticket of db.tickets) if (ticket.assigned === a.id) ticket.assigned = ""
    }),
    word: "REMOVE",
  },
  "Force sign-out": changeStaff((_, a) => {
    a.signedOut = true
  }),
  "Simulate setup": {
    roles: ["Owner"],
    run(db, id, input) {
      const member = account(db, id)
      if (member.twoStep) throw Error("Login already enabled.")
      member.twoStep = true
      member.signedOut = false
      member.lastLogin = input.now
      return { before: "Pending", after: "Two-step login enabled" }
    },
  },
}
