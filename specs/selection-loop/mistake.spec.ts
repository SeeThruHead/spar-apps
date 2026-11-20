import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const store = (page: Page, name: string) =>
  page.getByRole("list", { name: "Stores" }).getByRole("button", { name, exact: true })

const selected = (page: Page) => page.getByRole("region", { name: "Selected store" })

const calls = (page: Page) => page.getByRole("status", { name: "Server calls" })

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Store finder" })).toBeVisible()
})

test("choosing one store makes exactly one server call", async ({ page }) => {
  await store(page, "Station Road").click()
  await expect(selected(page)).toContainText("Address: 87 Station Road, Ashby")
  await page.waitForTimeout(1500)
  await expect(calls(page)).toHaveText("1")
  await expect(selected(page)).not.toContainText("Loading...")
})

test("each further choice adds exactly one server call", async ({ page }) => {
  await store(page, "Harbour Street").click()
  await expect(selected(page)).toContainText("Phone: 555-0101")
  await page.waitForTimeout(1000)
  await store(page, "Market Square").click()
  await expect(selected(page)).toContainText("Phone: 555-0104")
  await page.waitForTimeout(1500)
  await expect(calls(page)).toHaveText("2")
})
