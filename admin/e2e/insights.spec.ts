import { expect, test } from "@playwright/test"
import { pick } from "./pick"

test("dashboard range updates the charts", async ({ page }) => {
  await page.goto("/dashboard")
  await expect(page.getByText("Revenue today")).toBeVisible()
  await pick(page, "Reporting period", "Last 7 days")
  await expect(page.getByText("Previous 7 days")).toBeVisible()
  await expect(page.getByText("Top 10 sounds")).toBeVisible()
})

test("review an alert and verify audit history", async ({ page }) => {
  await page.goto("/downloads")
  await page.getByRole("cell", { name: "High download volume" }).click()
  await page.getByRole("button", { name: "Mark reviewed" }).click()
  await expect(page.getByRole("dialog").getByText("reviewed", { exact: true })).toBeVisible()
  await page.goto("/audit")
  await expect(page.getByText("Mark reviewed", { exact: true }).last()).toBeVisible()
})

test("support reply and private note persist", async ({ page }) => {
  await page.goto("/support")
  await page.getByText("Missing team invitation").first().click()
  await page.getByLabel("Message body").fill("Please check your spam folder.")
  await page.getByRole("button", { name: "Send reply" }).click()
  await expect(page.locator("article").getByText("Please check your spam folder.")).toBeVisible()
  await page.getByLabel("Message body").fill("Verify membership tomorrow")
  await page.getByRole("button", { name: "Add internal note" }).click()
  await expect(page.locator("article").getByText("Verify membership tomorrow")).toBeVisible()
  await page.reload()
  await expect(page.getByText("Verify membership tomorrow")).toBeVisible()
})

test("an invitation requires two-step setup", async ({ page }) => {
  await page.goto("/admins")
  await page.getByRole("button", { name: "Invite admin" }).click()
  await page.getByLabel("Admin email").fill("demo@example.test")
  await page.getByRole("button", { name: "Send invitation" }).click()
  await page.getByLabel("Reason", { exact: true }).fill("Additional help for December")
  await page.getByRole("button", { name: "Confirm", exact: true }).click()
  await page.getByText("demo@example.test").first().click()
  await expect(page.getByText("Access blocked until two-step login is set up.")).toBeVisible()
  await page.getByRole("button", { name: "Simulate setup" }).click()
  await expect(page.getByText("Two-step login enabled")).toBeVisible()
})
