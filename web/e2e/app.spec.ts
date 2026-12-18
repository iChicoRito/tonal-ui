import { expect, test, type Page } from "@playwright/test"

function watchErrors(page: Page) {
  const errors: string[] = []
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`))
  page.on("console", (msg) => {
    const text = msg.text()
    if (msg.type() === "error" || /hydration|did not match/i.test(text)) {
      errors.push(`console.${msg.type()}: ${text}`)
    }
  })
  return errors
}

test.describe("Tonal UI Next.js full flow", () => {
  let errors: string[] = []

  test.beforeEach(({ page }) => {
    errors = watchErrors(page)
  })

  test.afterEach(() => {
    expect(errors, `Unexpected browser errors:\n${errors.join("\n")}`).toEqual([])
  })

  test("all routes return expected HTTP status, headings, and titles", async ({ page }) => {
    const routes: Array<{ path: string; title: string; heading: string }> = [
      { path: "/", title: "Tonal UI sounds", heading: "Your UI looks great. Sound better." },
      { path: "/sounds", title: "Sounds · Tonal UI sounds", heading: "Sound library" },
      { path: "/playground", title: "Playground · Tonal UI sounds", heading: "Playground" },
      { path: "/docs", title: "Introduction · Docs · Tonal UI sounds", heading: "Introduction" },
      { path: "/docs/quick-start", title: "Quick start · Docs · Tonal UI sounds", heading: "Quick start" },
      { path: "/docs/api", title: "API reference · Docs · Tonal UI sounds", heading: "API reference" },
      { path: "/pricing", title: "Pricing · Tonal UI sounds", heading: "Start free. Upgrade when you need more." },
      { path: "/login", title: "Log in · Tonal UI sounds", heading: "Log in to tonal/ui" },
      { path: "/register", title: "Create account · Tonal UI sounds", heading: "Create your account" },
      { path: "/legal/terms", title: "Terms of Service · Tonal UI sounds", heading: "Terms of Service" },
      { path: "/legal/privacy", title: "Privacy Policy · Tonal UI sounds", heading: "Privacy Policy" },
    ]

    for (const r of routes) {
      const res = await page.goto(r.path)
      expect(res?.status()).toBe(200)
      await expect(page).toHaveTitle(r.title)
      await expect(page.getByRole("heading", { level: 1, name: r.heading })).toBeVisible()
    }

    expect(errors).toEqual([])
    const notFoundRes = await page.goto("/does-not-exist-404")
    expect(notFoundRes?.status()).toBe(404)
    await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible()
    expect(errors.every((e) => e.includes("status of 404 (Not Found)"))).toBe(true)
    errors.length = 0
  })

  test("landing showcase renders 20 cards and MiniPlayer copy-code dialog works", async ({ page }) => {
    await page.goto("/")

    const heroTry = page.getByRole("button", { name: "Purchase", exact: true })
    await expect(heroTry).toBeVisible()
    await heroTry.click()

    const showcase = page.locator("#showcase")
    const cards = showcase.locator('button[aria-label^="Play "]')
    await expect(cards).toHaveCount(20)

    const freeCard = showcase.locator('button[aria-label^="Play "]:not([aria-label$=", premium preview"])').first()
    await freeCard.click()

    const copyCodeBtn = page.getByRole("button", { name: "Copy code" })
    await expect(copyCodeBtn).toBeVisible()
    await copyCodeBtn.click()

    const dialog = page.getByRole("dialog")
    await expect(dialog).toBeVisible()
    await expect(dialog).toContainText('playSound("')
  })

  test("library search, category filtering, favorites, and premium MP3 preview", async ({ page }) => {
    await page.goto("/sounds")

    await page.keyboard.press("/")
    const searchInput = page.getByRole("searchbox", { name: "Search sounds" })
    await expect(searchInput).toBeFocused()
    await searchInput.fill("mention")
    await expect(page.getByRole("heading", { level: 3, name: "Search results" })).toBeVisible()
    await searchInput.press("Escape")
    await expect(page.getByRole("heading", { level: 3, name: "CTA" })).toBeVisible()

    // Favorite the first card in CTA and verify it appears in Favorites
    const firstFavBtn = page.locator('button[aria-label^="Add "][aria-label$=" to favorites"]').first()
    await firstFavBtn.click()
    const categoriesNav = page.getByRole("navigation", { name: "Categories" })
    await categoriesNav.getByRole("button", { name: /^Favorites/ }).click()
    await expect(page.getByRole("heading", { level: 3, name: "Favorites" })).toBeVisible()
    await expect(page.locator('#library button[aria-label^="Play "]')).toHaveCount(1)

    // Switch to AI (all premium previews) and verify MP3 fetch + locked Premium badge
    await categoriesNav.getByRole("button", { name: /^AI\b/ }).click()
    await expect(page.getByRole("heading", { level: 3, name: "AI" })).toBeVisible()

    const previewReq = page.waitForResponse((res) => /\/api\/sounds\/[a-f0-9]{16}$/.test(res.url()))
    await page.locator('button[aria-label^="Play "][aria-label$=", premium preview"]').first().click()
    const mp3Res = await previewReq
    expect(mp3Res.status()).toBe(200)
    expect(mp3Res.headers()["content-type"]).toContain("audio/mpeg")

    const premiumLink = page.getByRole("link", { name: "Premium sound: see pricing" })
    await expect(premiumLink).toBeVisible()
    await expect(premiumLink).toHaveAttribute("href", "/pricing")
    await expect(page.getByRole("button", { name: "Copy code" })).toHaveCount(0)
  })

  test("settings sheet persists mute state in localStorage across reloads and resets", async ({ page }) => {
    await page.goto("/sounds")

    const freeCard = page.locator('button[aria-label^="Play "]:not([aria-label$=", premium preview"])').first()
    await freeCard.click()

    await page.getByRole("button", { name: "Adjust" }).click()
    const sheet = page.getByRole("dialog", { name: "Settings" })
    await expect(sheet).toBeVisible()

    const muteSwitch = sheet.getByRole("switch", { name: /Mute all/i })
    await expect(muteSwitch).not.toBeChecked()
    await muteSwitch.click()
    await expect(muteSwitch).toBeChecked()

    await expect
      .poll(() =>
        page.evaluate(() => {
          const raw = localStorage.getItem("tonal-ui-settings")
          return raw ? JSON.parse(raw).muted : null
        }),
      )
      .toBe(true)

    await page.reload()

    // Click muted card and expect muted toast
    await page.locator('button[aria-label^="Play "]:not([aria-label$=", premium preview"])').first().click()
    await expect(page.getByText("Sounds are muted")).toBeVisible()

    // Re-open settings via keyboard or reload doesn't show MiniPlayer when muted; unmute via saved state check
    await page.evaluate(() => {
      const raw = JSON.parse(localStorage.getItem("tonal-ui-settings") || "{}")
      raw.muted = false
      localStorage.setItem("tonal-ui-settings", JSON.stringify(raw))
    })
    await page.reload()
    await page.locator('button[aria-label^="Play "]:not([aria-label$=", premium preview"])').first().click()
    await page.getByRole("button", { name: "Adjust" }).click()
    const sheetAfter = page.getByRole("dialog", { name: "Settings" })
    await sheetAfter.getByRole("switch", { name: /Mute all/i }).click()
    await expect(sheetAfter.getByRole("switch", { name: /Mute all/i })).toBeChecked()

    await sheetAfter.getByRole("button", { name: "Reset settings" }).click()
    await expect(sheetAfter.getByRole("switch", { name: /Mute all/i })).not.toBeChecked()
  })

  test("MiniPlayer persists across client-side header navigation", async ({ page }) => {
    await page.goto("/sounds")

    await page.locator('button[aria-label^="Play "]:not([aria-label$=", premium preview"])').first().click()
    await expect(page.getByRole("button", { name: "Copy code" })).toBeVisible()

    await page.getByRole("banner").getByRole("button", { name: "Docs" }).click()
    await expect(page).toHaveURL(/\/docs$/)
    await expect(page.getByRole("banner").getByRole("button", { name: "Docs" })).toHaveAttribute("aria-current", "page")
    await expect(page.getByRole("button", { name: "Copy code" })).toBeVisible()
  })

  test("playground tabs, keyboard simulator typing, and hash/query deep links", async ({ page }) => {
    await page.goto("/playground")

    const kbTab = page.getByRole("tab", { name: "Mechanical Keyboard" })
    await expect(page.getByRole("tab", { name: "Sound Playground" })).toHaveAttribute("aria-selected", "true")
    await kbTab.click()
    await expect(kbTab).toHaveAttribute("aria-selected", "true")
    await expect(page).toHaveURL(/\/playground#keyboard$/)

    const passage = page.getByLabel("Typing test passage")
    await expect(passage).toBeVisible()
    await page.keyboard.press("s")
    await expect(passage.locator("span").first()).toHaveClass(/text-foreground/)

    await page.goto("/playground#keyboard")
    await expect(page.getByRole("tab", { name: "Mechanical Keyboard" })).toHaveAttribute("aria-selected", "true")

    await page.goto("/playground?tab=keyboard")
    await expect(page.getByRole("tab", { name: "Mechanical Keyboard" })).toHaveAttribute("aria-selected", "true")
  })

  test("docs sidebar, prev/next navigation, and unknown slug fallback", async ({ page }) => {
    await page.goto("/docs")
    await expect(page.getByRole("heading", { level: 1, name: "Introduction" })).toBeVisible()

    await page.getByRole("navigation", { name: "Documentation" }).getByRole("button", { name: "API reference" }).click()
    await expect(page).toHaveURL(/\/docs\/api$/)
    await expect(page).toHaveTitle("API reference · Docs · Tonal UI sounds")
    await expect(page.getByRole("heading", { level: 1, name: "API reference" })).toBeVisible()

    await page.getByRole("link", { name: /Next/i }).click()
    await expect(page).toHaveURL(/\/docs\/settings$/)
    await expect(page.getByRole("heading", { level: 1, name: "Settings" })).toBeVisible()

    const fallbackRes = await page.goto("/docs/nonexistent-slug")
    expect(fallbackRes?.status()).toBe(200)
    await expect(page.getByRole("heading", { level: 1, name: "Introduction" })).toBeVisible()
  })

  test("pricing page switches tiers cleanly", async ({ page }) => {
    await page.goto("/pricing")
    const card = page.locator(".pc")
    await expect(card).toHaveAttribute("data-tier", "premium")

    await page.getByRole("tab", { name: "Ultra" }).click()
    await expect(card).toHaveAttribute("data-tier", "ultra")

    await page.getByRole("tab", { name: "Free" }).click()
    await expect(card).toHaveAttribute("data-tier", "free")
    await expect(page.getByRole("button", { name: "Browse free sounds" })).toHaveAttribute("href", "/sounds")

    await page.getByRole("tab", { name: "Premium" }).click()
    await expect(card).toHaveAttribute("data-tier", "premium")
  })

  test("register, login, and legal pages meet pre-production requirements", async ({ page }) => {
    await page.goto("/register")
    await expect(page.locator("form input")).toHaveCount(2)
    await expect(page.getByLabel("Email")).toBeVisible()
    await expect(page.getByLabel("Password")).toBeVisible()
    await expect(page.getByRole("button", { name: "Continue with Google" })).toHaveCount(0)

    await expect(page.getByText(/By continuing, you agree to our/i)).toBeVisible()
    await expect(page.getByRole("main").getByRole("link", { name: "Terms", exact: true })).toHaveAttribute("href", "/legal/terms")
    await expect(page.getByRole("main").getByRole("link", { name: "Privacy Policy", exact: true })).toHaveAttribute("href", "/legal/privacy")

    await page.getByRole("button", { name: "Create account" }).click()
    await expect(page.getByRole("main").getByRole("alert")).toContainText("Enter a valid email address.")

    await page.getByLabel("Email").fill("dev@example.com")
    await page.getByLabel("Password").fill("strongpass123")
    await page.getByRole("button", { name: "Create account" }).click()
    await expect(page.getByText("Registration opens at launch")).toBeVisible()

    await page.goto("/login")
    await expect(page.getByLabel("Email")).toBeVisible()
    await expect(page.getByLabel("Password")).toBeVisible()
    const googleBtn = page.getByRole("button", { name: "Continue with Google" })
    await expect(googleBtn).toBeVisible()
    await googleBtn.click()
    await expect(page.getByText("Google sign-in opens at launch")).toBeVisible()
  })

  test("direct /previews static path is closed and /api/sounds/[id] validates ids", async ({ request }) => {
    const badId = await request.get("/api/sounds/not-a-valid-id")
    expect(badId.status()).toBe(400)

    const missingId = await request.get("/api/sounds/0000000000000000")
    expect(missingId.status()).toBe(404)

    const staticBypass = await request.get("/previews/0000000000000000.mp3")
    expect(staticBypass.status()).toBe(404)
  })
})
