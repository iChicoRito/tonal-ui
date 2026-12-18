import { defineConfig } from "@playwright/test"
const dev = !!process.env.DEV_TEST
const baseURL = process.env.ADMIN_URL || "http://localhost:5194"
export default defineConfig({
  testDir: "./e2e",
  use: { baseURL, trace: "retain-on-failure" },
  timeout: 60000,
  expect: { timeout: 15000 },
  workers: 2,
  projects: process.env.CROSS_BROWSER
    ? [
        { name: "Chrome", use: { channel: "chrome" } },
        { name: "Edge", use: { channel: "msedge" } },
        { name: "Firefox", use: { browserName: "firefox" } },
        { name: "WebKit", use: { browserName: "webkit" } },
      ]
    : undefined,
  webServer: process.env.ADMIN_URL
    ? undefined
    : { command: "npx next " + (dev ? "dev" : "start") + " -p 5194", url: baseURL, timeout: 120000 },
})
