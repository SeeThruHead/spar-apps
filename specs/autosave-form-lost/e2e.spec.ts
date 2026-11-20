import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const form = (page: Page) => page.getByRole("form", { name: "Profile" })

const field = (page: Page, name: string) => form(page).getByRole("textbox", { name, exact: true })

const status = (page: Page) => page.getByRole("status", { name: "Save status" })

const saved = (page: Page) => page.getByRole("list", { name: "Saved profile" }).getByRole("listitem")

const startingList = [
  "Name: Ada Lovelace",
  "Email: ada@example.test",
  "Phone: 555-0100",
  "City: London",
  "Bio: Writes about engines.",
]

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Profile" })).toBeVisible()
})

test("starts with the profile in the form and in the saved list", async ({ page }) => {
  await expect(field(page, "Name")).toHaveValue("Ada Lovelace")
  await expect(field(page, "Email")).toHaveValue("ada@example.test")
  await expect(field(page, "Phone")).toHaveValue("555-0100")
  await expect(field(page, "City")).toHaveValue("London")
  await expect(field(page, "Bio")).toHaveValue("Writes about engines.")
  await expect(form(page).getByRole("textbox")).toHaveCount(5)
  await expect(form(page).getByRole("button")).toHaveCount(0)
  await expect(status(page)).toHaveText("Saved")
  await expect(saved(page)).toHaveText(startingList)
})

test("a change goes from unsaved to saving to saved, and the list follows the answer", async ({ page }) => {
  await field(page, "Name").fill("Ada King")

  await expect(status(page)).toHaveText("Unsaved changes")
  await expect(saved(page).nth(0)).toHaveText("Name: Ada Lovelace")

  await expect(status(page)).toHaveText("Saving…")
  await expect(saved(page).nth(0)).toHaveText("Name: Ada Lovelace")
  await expect(field(page, "Name")).toBeEditable()

  await expect(status(page)).toHaveText("Saved")
  await expect(saved(page)).toHaveText([
    "Name: Ada King",
    "Email: ada@example.test",
    "Phone: 555-0100",
    "City: London",
    "Bio: Writes about engines.",
  ])
  await expect(field(page, "Name")).toHaveValue("Ada King")
})

test("another change during the wait starts the 500 ms over", async ({ page }) => {
  await field(page, "Phone").fill("555-01")
  await page.waitForTimeout(300)
  await field(page, "Phone").fill("555-0199")
  await page.waitForTimeout(250)

  await expect(status(page)).toHaveText("Unsaved changes", { timeout: 100 })
  await expect(saved(page).nth(2)).toHaveText("Phone: 555-0100")

  await expect(status(page)).toHaveText("Saved")
  await expect(saved(page).nth(2)).toHaveText("Phone: 555-0199")
  await expect(field(page, "Phone")).toHaveValue("555-0199")
})

test("the server's trimmed values come back into the form and the list", async ({ page }) => {
  await field(page, "City").fill("  Paris  ")

  await expect(saved(page).nth(3)).toHaveText("City: Paris")
  await expect(field(page, "City")).toHaveValue("Paris")
  await expect(status(page)).toHaveText("Saved")
})

test("the multi-line Bio is saved like the other fields", async ({ page }) => {
  await field(page, "Bio").fill("Mathematician.")

  await expect(status(page)).toHaveText("Saved")
  await expect(saved(page).nth(4)).toHaveText("Bio: Mathematician.")
  await expect(field(page, "Bio")).toHaveValue("Mathematician.")
})

test("pressing Enter in a field does not reload the page", async ({ page }) => {
  await field(page, "Email").fill("ada@lovelace.test")
  await field(page, "Email").press("Enter")

  await expect(field(page, "Email")).toHaveValue("ada@lovelace.test")
  await expect(status(page)).toHaveText("Saved")
  await expect(saved(page).nth(1)).toHaveText("Email: ada@lovelace.test")
  await expect(field(page, "Email")).toHaveValue("ada@lovelace.test")
})
