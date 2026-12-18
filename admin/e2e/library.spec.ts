import { test, expect } from "@playwright/test"
import { pick } from "./pick"
import catalog from "../src/catalog.json" with { type: "json" }

test("exports real metadata and preview references", () => {
  expect(catalog.sounds).toHaveLength(3150)
  expect(catalog.sounds.filter((s) => s.preview)).toHaveLength(2700)
  expect(catalog.free).toHaveLength(150)
  expect(catalog.premium).toHaveLength(37)
  expect(catalog.sounds.find((s) => s.id === "cta.submit")?.name).toBe("Submit")
})

test("plays a labeled sample and saves metadata", async ({ page }) => {
  await page.goto("/sounds?id=cta.submit")
  await page.getByRole("button", { name: "Play sample" }).click()
  await expect
    .poll(() => page.locator("audio").evaluate((a: HTMLAudioElement) => a.currentTime))
    .toBeGreaterThan(0)
  await page.getByLabel("Sound name").fill("Submit form")
  await page.getByRole("button", { name: "Save details" }).click()
  await expect(page.getByText("Submit form").first()).toBeVisible()
  await page.reload()
  await expect(page.getByLabel("Sound name")).toHaveValue("Submit form")
})

test("checks 149, 150 and 151 and shows changes in category totals", async ({ page }) => {
  await page.goto("/tiers")
  const review = page.getByRole("button", { name: "Review changes" })
  await page.getByRole("button", { name: "Edit CTA" }).click()
  const primary = page.getByRole("checkbox", { name: "Primary press" })
  const secondary = page.getByRole("checkbox", { name: "Secondary tap" })
  await primary.uncheck()
  await expect(page.getByText("149 / 150 free")).toBeVisible()
  await secondary.check()
  await primary.check()
  await expect(page.getByText("151 / 150 free")).toBeVisible()
  await primary.uncheck()
  await pick(page, "Category plan", "Ultra")
  await page.getByRole("button", { name: "Done", exact: true }).click()
  await review.click()
  await expect(page.getByText("1,800").last()).toBeVisible()
  await expect(page.getByRole("button", { name: "Publish tiers" })).toBeEnabled()
})

test("starts a render and tracks progress", async ({ page }) => {
  await page.goto("/jobs")
  await page.getByRole("button", { name: "New job" }).click()
  await page.getByRole("button", { name: "Start job" }).click()
  await expect(page.locator("tbody").getByText("running", { exact: true }).first()).toBeVisible({
    timeout: 10000,
  })
})

import { actions, seed, jobState, refresh } from "../src/library-service"
import type { DB, Staff } from "../src/types"

test("service rejects invalid counts and keyboard assignments", () => {
  const db = {} as DB
  seed(db)
  const owner = { email: "owner@example.com", role: "Owner" } as Staff
  const publish = (free: string[], premium = db.tiers.premium) =>
    actions["Publish tiers"].run(db, "Library", { tiers: JSON.stringify({ free, premium }) }, owner)
  expect(actions["Publish tiers"].roles).toEqual(["Owner"])
  expect(() => publish(db.tiers.free.slice(1))).toThrow(/150/)
  expect(() => publish([...db.tiers.free, "cta.secondary"])).toThrow(/150/)
  expect(() =>
    publish([...db.tiers.free.slice(1), db.sounds.find((s) => s.collection === "Keyboard")!.id]),
  ).toThrow(/selections/)
  expect(() => publish(db.tiers.free, [...db.tiers.premium, "keyboard"])).toThrow(/selections/)
  publish([...db.tiers.free.slice(1), "cta.secondary"], db.tiers.premium.slice(1))
  refresh(db)
  expect(db.sounds.find((s) => s.id === "cta.primary")?.plan).toBe("Ultra")
  expect(db.sounds.find((s) => s.id === "cta.secondary")?.plan).toBe("Free")
})

test("service retries only failed items and cancels active jobs", () => {
  const db = {} as DB
  seed(db)
  const owner = { email: "owner@example.com", role: "Owner" } as Staff
  const now = "2026-12-18T10:00:00Z"
  actions["Retry failed items"].run(db, "JOB-003", { now }, owner)
  const job = db.jobs[0]
  expect(job.retryKeys).toEqual(["cta.submit", "cta.primary"])
  expect(jobState(job, Date.parse(now) + 5000).status).toBe("running")
  expect(jobState(job, Date.parse(now) + 20000).status).toBe("done")
  actions["Cancel job"].run(db, job.id, { now }, owner)
  expect(jobState(job, Date.parse(now) + 20000).status).toBe("canceled")
})

test("falls back when the preview endpoint denies access", async ({ page }) => {
  const sound = catalog.sounds.find((s) => s.preview)!
  await page.route("**/api/sounds/" + sound.preview, (route) => route.fulfill({ status: 403 }))
  await page.goto("/sounds?id=" + sound.id)
  await page.getByRole("button", { name: "Play preview" }).click()
  await expect(page.getByRole("button", { name: "Play sample" })).toBeVisible()
  await expect(page.locator("audio")).toHaveAttribute("src", "/sample.wav")
})
