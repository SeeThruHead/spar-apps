import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const stores = (page: Page) => page.getByRole("list", { name: "Stores" })

const store = (page: Page, name: string) => stores(page).getByRole("button", { name, exact: true })

const selected = (page: Page) => page.getByRole("region", { name: "Selected store" })

const calls = (page: Page) => page.getByRole("status", { name: "Server calls" })

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Store finder" })).toBeVisible()
})

test("shows the four stores in order with nothing selected", async ({ page }) => {
  await expect(stores(page).getByRole("listitem")).toHaveCount(4)
  await expect(stores(page).getByRole("button")).toHaveText(["Harbour Street", "Mill Lane", "Station Road", "Market Square"])
  for (const name of ["Harbour Street", "Mill Lane", "Station Road", "Market Square"]) {
    await expect(store(page, name)).toHaveAttribute("aria-pressed", "false")
  }
  await expect(selected(page).getByRole("heading", { level: 2, name: "Selected store" })).toBeVisible()
  await expect(selected(page)).toContainText("No store selected")
  await expect(selected(page).getByRole("heading", { level: 3 })).toHaveCount(0)
  await expect(calls(page)).toHaveText("0")
})

test("choosing a store shows Loading, then its details from the server", async ({ page }) => {
  await store(page, "Mill Lane").click()

  await expect(store(page, "Mill Lane")).toHaveAttribute("aria-pressed", "true")
  await expect(store(page, "Harbour Street")).toHaveAttribute("aria-pressed", "false")
  await expect(selected(page).getByRole("heading", { level: 3, name: "Mill Lane" })).toBeVisible()
  await expect(selected(page)).toContainText("Loading...")
  await expect(selected(page)).not.toContainText("No store selected")

  await expect(selected(page)).toContainText("Address: 4 Mill Lane, Oakford")
  await expect(selected(page)).toContainText("Hours: 09:00-18:00")
  await expect(selected(page)).toContainText("Phone: 555-0102")
  await expect(selected(page)).not.toContainText("Loading...")
  await expect(calls(page)).toHaveText("1")
})

test("details do not arrive before about 300 ms", async ({ page }) => {
  await store(page, "Harbour Street").click()
  await page.waitForTimeout(100)
  await expect(selected(page)).not.toContainText("Address:")
  await expect(selected(page)).toContainText("Address: 12 Harbour Street, Portview")
  await expect(selected(page)).toContainText("Hours: 08:00-20:00")
  await expect(selected(page)).toContainText("Phone: 555-0101")
})

test("choosing another store loads that one and counts the second call", async ({ page }) => {
  await store(page, "Station Road").click()
  await expect(selected(page)).toContainText("Address: 87 Station Road, Ashby")
  await expect(calls(page)).toHaveText("1")

  await store(page, "Market Square").click()
  await expect(store(page, "Market Square")).toHaveAttribute("aria-pressed", "true")
  await expect(store(page, "Station Road")).toHaveAttribute("aria-pressed", "false")
  await expect(selected(page).getByRole("heading", { level: 3, name: "Market Square" })).toBeVisible()
  await expect(selected(page)).toContainText("Loading...")

  await expect(selected(page)).toContainText("Address: 1 Market Square, Ellmere")
  await expect(selected(page)).toContainText("Hours: 10:00-17:00")
  await expect(selected(page)).toContainText("Phone: 555-0104")
  await expect(selected(page)).not.toContainText("Station Road")
  await expect(calls(page)).toHaveText("2")
})

test("choosing the store that is already selected changes nothing", async ({ page }) => {
  await store(page, "Harbour Street").click()
  await expect(selected(page)).toContainText("Phone: 555-0101")
  await expect(calls(page)).toHaveText("1")

  await store(page, "Harbour Street").click()
  await expect(selected(page)).not.toContainText("Loading...")
  await expect(selected(page)).toContainText("Phone: 555-0101")
  await page.waitForTimeout(700)
  await expect(calls(page)).toHaveText("1")
  await expect(store(page, "Harbour Street")).toHaveAttribute("aria-pressed", "true")
})

test("an answer for a store no longer selected is ignored", async ({ page }) => {
  await store(page, "Harbour Street").click()
  await store(page, "Mill Lane").click()

  await expect(selected(page).getByRole("heading", { level: 3, name: "Mill Lane" })).toBeVisible()
  await expect(selected(page)).toContainText("Address: 4 Mill Lane, Oakford")
  await expect(calls(page)).toHaveText("2")
  await page.waitForTimeout(400)
  await expect(selected(page)).toContainText("Address: 4 Mill Lane, Oakford")
  await expect(selected(page)).not.toContainText("Harbour Street")
  await expect(store(page, "Mill Lane")).toHaveAttribute("aria-pressed", "true")
  await expect(store(page, "Harbour Street")).toHaveAttribute("aria-pressed", "false")
})
