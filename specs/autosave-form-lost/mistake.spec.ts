import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const form = (page: Page) => page.getByRole("form", { name: "Profile" })

const field = (page: Page, name: string) => form(page).getByRole("textbox", { name, exact: true })

const status = (page: Page) => page.getByRole("status", { name: "Save status" })

const saved = (page: Page) => page.getByRole("list", { name: "Saved profile" }).getByRole("listitem")

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Profile" })).toBeVisible()
})

test("typing in another field while a save runs is not undone by its answer", async ({ page }) => {
  await field(page, "Name").fill("Ada King")
  await expect(status(page)).toHaveText("Saving…")
  await field(page, "City").fill("Paris")

  // The first answer has arrived: the saved name changed, the city not yet.
  await expect(saved(page).nth(0)).toHaveText("Name: Ada King")
  // Checked before a following save (600 ms) could put the value back.
  await expect(field(page, "City")).toHaveValue("Paris", { timeout: 300 })
  await expect(field(page, "Name")).toHaveValue("Ada King")
})

test("both edits reach the server when the second is typed during the first save", async ({ page }) => {
  await field(page, "Name").fill("Ada King")
  await expect(status(page)).toHaveText("Saving…")
  await field(page, "City").fill("Paris")

  await expect(saved(page)).toHaveText(
    ["Name: Ada King", "Email: ada@example.test", "Phone: 555-0100", "City: Paris", "Bio: Writes about engines."],
    { timeout: 5000 },
  )
  await expect(status(page)).toHaveText("Saved")
  await expect(field(page, "Name")).toHaveValue("Ada King")
  await expect(field(page, "City")).toHaveValue("Paris")
})
