import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const list = (page: Page) => page.getByRole("list", { name: "Contacts" })

const panel = (page: Page) => page.getByRole("region", { name: "Contact details" })

const nameButton = (page: Page, name: string) => list(page).getByRole("button", { name, exact: true })

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Contacts" })).toBeVisible()
})

test("a name saved in the panel shows in the list", async ({ page }) => {
  await nameButton(page, "Ada Lovelace").click()

  const form = panel(page).getByRole("form", { name: "Edit contact" })

  await form.getByRole("textbox", { name: "Name", exact: true }).fill("Ada King")
  await form.getByRole("button", { name: "Save", exact: true }).click()
  await expect(panel(page).getByRole("heading", { level: 2 })).toHaveText("Ada King")

  await expect(nameButton(page, "Ada King")).toBeVisible()
  await expect(nameButton(page, "Ada Lovelace")).toHaveCount(0)
  await expect(list(page).getByRole("listitem").nth(0)).toContainText("Ada King")
})

test("a name changed by the list's inline rename shows in the panel", async ({ page }) => {
  await nameButton(page, "Grace Hopper").click()
  await expect(panel(page).getByRole("heading", { level: 2 })).toHaveText("Grace Hopper")

  const item = list(page).getByRole("listitem").nth(1)

  await list(page).getByRole("button", { name: "Rename Grace Hopper", exact: true }).click()
  await item.getByRole("textbox", { name: "New name" }).fill("Grace Brewster Hopper")
  await item.getByRole("button", { name: "Save name" }).click()
  await expect(nameButton(page, "Grace Brewster Hopper")).toBeVisible()

  await expect(panel(page).getByRole("heading", { level: 2 })).toHaveText("Grace Brewster Hopper")
})
