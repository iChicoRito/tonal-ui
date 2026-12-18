import { test, expect } from "@playwright/test"
import { actions, seed, refresh, redact } from "../src/customer-service"
import type { DB, Staff, Input } from "../src/types"

function setup() {
  const db = {} as DB
  seed(db)
  refresh(db)
  function run(action: string, id: string, input: Input = {}) {
    actions[action].run(db, id, { reason: "Requested by customer", ...input }, {
      email: "owner@example.test",
      role: "Owner",
    } as Staff)
    refresh(db)
  }
  return { db, run }
}
test("partial refunds keep access until the final cent", () => {
  const { db, run } = setup()
  const customer = db.users.find((u) => u.plan === "Premium")!
  const order = db.orders.find((o) => o.id === customer.orderId)!
  run("Refund", order.id, { amount: "5.10" })
  expect(customer.plan).toBe("Premium")
  expect(order.status).toBe("partially refunded")
  expect(() => run("Refund", order.id, { amount: "10" })).toThrow()
  run("Refund", order.id, { amount: "9.90" })
  expect(customer.plan).toBe("Free")
  expect(db.licenses.filter((k) => k.userId === customer.id && k.status === "active")).toHaveLength(0)
  redact(db)
  expect(order.amount).toBeUndefined()
  expect(order.refunded).toBeUndefined()
  expect(customer.spent).toBeUndefined()
  expect(actions.Refund.roles).not.toContain("Support")
})
test("owner and pending invites count toward five seats", () => {
  const { db, run } = setup()
  const team = db.teams[0]
  while (team.members.length < 5)
    run("Invite member", team.id, { email: "newseat" + team.members.length + "@example.test" })
  expect(() => run("Invite member", team.id, { email: "six@example.test" })).toThrow()
  const next = team.members[1]
  run("Transfer ownership", team.id, { email: next.email })
  expect(team.ownerId).toBe(next.userId)
  expect(() => run("Remove member", team.id, { email: next.email })).toThrow()
})
test("reissue replaces a key and retains its usage history", () => {
  const { db, run } = setup()
  const key = db.licenses.find((k) => k.status === "active")!
  run("Reissue", key.id)
  expect(key.status).toBe("revoked")
  expect(db.licenses.filter((k) => k.userId === key.userId && k.status === "active")).toHaveLength(1)
})

test("grants, notes and account changes persist on the user", async ({ page }) => {
  await page.goto("/users?id=U-1400")
  const detail = page.getByRole("dialog").first()
  const confirm = async () => {
    await page.getByLabel("Reason", { exact: true }).fill("Partner trial")
    await page.getByRole("button", { name: "Confirm", exact: true }).click()
  }
  await detail.getByRole("button", { name: "Grant access" }).click()
  await confirm()
  await expect(detail.getByRole("button", { name: "Extend expiry" })).toBeVisible()
  await detail.getByRole("tab", { name: "Notes" }).click()
  await detail.getByLabel("Internal note").fill("Follow up next month")
  await detail.getByRole("button", { name: "Add note" }).click()
  await expect(detail.getByRole("listitem").filter({ hasText: "Follow up next month" })).toBeVisible()
  await page.reload()
  await detail.getByRole("tab", { name: "Activity" }).click()
  await expect(detail.getByText(/Partner trial/)).toBeVisible()
})
test("partial refunds remain visible on order details", async ({ page }) => {
  await page.goto("/orders?id=ORD-10004")
  const detail = page.getByRole("dialog").first()
  await detail.getByLabel(/Refund amount/).fill("2.50")
  await detail.getByRole("button", { name: "Refund", exact: true }).click()
  await page.getByLabel("Reason", { exact: true }).fill("Price adjustment")
  await page.getByRole("button", { name: "Confirm", exact: true }).click()
  await expect(detail.getByText(/Price adjustment/)).toBeVisible()
  await expect(detail.getByLabel(/Refund amount/)).toHaveValue("37.49")
})
test("cancel renewal, reissue, and transfer team ownership", async ({ page }) => {
  for (const [path, action, result] of [
    ["subscriptions?id=SUB-5013", "Cancel renewal", "Resume renewal"],
    ["licenses?id=KEY-1", "Reissue", "Revoked "],
    ["teams?id=TEAM-301", "Transfer ownership", "Remove member"],
  ]) {
    await page.goto("/" + path)
    const detail = page.getByRole("dialog").first()
    await detail.getByRole("button", { name: action, exact: true }).click()
    await page.getByLabel("Reason", { exact: true }).fill("Owner request")
    await page.getByRole("button", { name: "Confirm", exact: true }).click()
    if (action === "Transfer ownership") {
      await expect(detail.getByText("Owner", { exact: true })).toBeVisible()
      await expect(detail.getByRole("button", { name: "Transfer ownership" }).first()).toBeVisible()
      await expect(detail.getByText("Owner", { exact: true }).locator("../..")).toContainText(
        "asha.hall@example.test",
      )
    } else await expect(detail.getByText(result, { exact: false }).last()).toBeVisible()
  }
})

test("the current purchase alone controls access on a refund", () => {
  const { db, run } = setup()
  const user = db.users[0]
  const older = db.orders.find((o) => o.userId === user.id && o.id !== user.orderId)!
  run("Refund", older.id, { amount: String(older.amount) })
  expect(user.plan).toBe("Ultra")
  const team = db.teams[0]
  const member = db.users.find((u) => u.id === team.members[1].userId)!
  run("Transfer ownership", team.id, { email: member.email })
  run("Refund", member.orderId!, { amount: "39.99" })
  expect([user.plan, member.plan]).toEqual(["Free", "Free"])
  expect(db.teams).not.toContain(team)
})
test("cancellation preserves access, extensions update renewals, upgrades end billing", () => {
  const { db, run } = setup()
  const subscription = db.subscriptions.find((s) => s.status === "active")!
  const user = db.users.find((u) => u.id === subscription.userId)!
  run("Cancel renewal", subscription.id)
  expect(user.plan).toBe("Premium")
  run("Resume renewal", subscription.id)
  expect(subscription.status).toBe("active")
  expect(() => run("Extend expiry", user.id, { expiry: user.expiry })).toThrow()
  run("Extend expiry", user.id, { expiry: "2099-01-01" })
  expect(subscription.renewal).toBe(user.expiry)
  run("Grant access", user.id, { plan: "Ultra", source: "compensation" })
  expect(subscription.status).toBe("upgraded")
  expect(user.expiry).toBe("")
  run("Downgrade to Free", user.id)
  expect(user.plan).toBe("Free")
})
test("only owners can delete accounts and Support can only add notes or send sign-in emails", () => {
  expect(actions["Delete account"].roles).toEqual(["Owner"])
  expect(
    Object.keys(actions)
      .filter((name) => actions[name].roles.includes("Support"))
      .sort(),
  ).toEqual(["Add note", "Resend sign-in email"])
  const { db, run } = setup()
  const user = db.users[11]
  run("Suspend user", user.id)
  expect(user.sessions).toBe(0)
  run("Unsuspend", user.id)
  expect(user.status).toBe("active")
  run("Ban user", user.id)
  expect(user.status).toBe("banned")
  run("Delete account", user.id)
  expect(user.status).toBe("deleted")
  expect(() => run("Add note", user.id, { note: "Deleted" })).toThrow()
})

test("grace survives renewal pause", () => {
  const { db, run } = setup()
  const s = db.subscriptions.find((s) => s.status === "grace")!
  run("Cancel renewal", s.id)
  run("Resume renewal", s.id)
  expect(s.status).toBe("grace")
})
test("same-plan grants preserve purchases", () => {
  const { db, run } = setup()
  const user = db.users.find((u) => u.plan === "Premium")!
  expect(() =>
    run("Grant access", user.id, { source: "gift", plan: "Premium", expiry: "2099-01-01" }),
  ).toThrow()
})
