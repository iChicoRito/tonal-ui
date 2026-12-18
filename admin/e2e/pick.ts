import type { Page } from "@playwright/test"

// Glaze Select is not a native <select>, so selectOption() cannot drive it.
export async function pick(page: Page, label: string, option: string) {
  await page.getByRole("combobox", { name: label }).click()
  await page.getByRole("option", { name: option, exact: true }).click()
}
