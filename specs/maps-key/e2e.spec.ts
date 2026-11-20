import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const form = (page: Page) => page.getByRole("form", { name: "Find stores" })

const address = (page: Page) => form(page).getByRole("textbox", { name: "Address" })

const findButton = (page: Page) => form(page).getByRole("button", { name: "Find stores" })

const status = (page: Page) => page.getByRole("status", { name: "Search status" })

const results = (page: Page) => page.getByRole("list", { name: "Nearby stores" })

const alertSaying = (page: Page, text: string) => page.getByRole("alert").filter({ hasText: text }).first()

const search = async (page: Page, text: string) => {
  await address(page).fill(text)
  await findButton(page).click()
}

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Store locator" })).toBeVisible()
})

test("starts with the prompt and no result list", async ({ page }) => {
  await expect(status(page)).toHaveText("Enter an address to find stores.")
  await expect(address(page)).toHaveValue("")
  await expect(findButton(page)).toBeEnabled()
  await expect(results(page)).toHaveCount(0)
})

test("an empty address shows an alert and does not search", async ({ page }) => {
  await search(page, "   ")

  await expect(alertSaying(page, "Enter an address")).toBeVisible()
  await expect(status(page)).toHaveText("Enter an address to find stores.")
  await expect(findButton(page)).toBeEnabled()
  await expect(results(page)).toHaveCount(0)
})

test("shows searching while waiting, then the shops within 10 km nearest first", async ({ page }) => {
  await search(page, "1 Market Square")

  await expect(status(page)).toHaveText("Searching...")
  await expect(findButton(page)).toBeDisabled()

  await expect(status(page)).toHaveText("3 stores within 10 km of 1 Market Square")
  await expect(findButton(page)).toBeEnabled()
  await expect(results(page).getByRole("listitem")).toHaveText([
    "Harbour Street, 2 Harbour Street, 3.0 km",
    "Old Mill, 14 Mill Lane, 4.0 km",
    "Riverside, 7 River Walk, 8.5 km",
  ])
  await expect(address(page)).toHaveValue("1 Market Square")
})

test("matches ignoring case and outer spaces, uses the service's label, and replaces the list", async ({ page }) => {
  await search(page, "1 Market Square")
  await expect(results(page).getByRole("listitem")).toHaveCount(3)

  await address(page).fill("  22 station road ")
  await address(page).press("Enter")

  await expect(status(page)).toHaveText("4 stores within 10 km of 22 Station Road")
  await expect(results(page).getByRole("listitem")).toHaveText([
    "Riverside, 7 River Walk, 3.0 km",
    "Eastfield, 31 East Avenue, 4.2 km",
    "Old Mill, 14 Mill Lane, 7.2 km",
    "Northgate, 80 North Road, 9.2 km",
  ])
})

test("a place with no shop nearby says so and shows no list", async ({ page }) => {
  await search(page, "1 Market Square")
  await expect(results(page).getByRole("listitem")).toHaveCount(3)

  await search(page, "5 Far Lane")

  await expect(status(page)).toHaveText("No stores within 10 km of 5 Far Lane")
  await expect(results(page)).toHaveCount(0)
})

test("an unknown address shows an alert, clears the list, and the alert goes on the next search", async ({ page }) => {
  await search(page, "1 Market Square")
  await expect(results(page).getByRole("listitem")).toHaveCount(3)

  await search(page, "99 Nowhere Street")

  await expect(alertSaying(page, "No place found for that address")).toBeVisible()
  await expect(status(page)).toHaveText("Enter an address to find stores.")
  await expect(results(page)).toHaveCount(0)
  await expect(findButton(page)).toBeEnabled()

  await search(page, "22 Station Road")

  await expect(status(page)).toHaveText("Searching...")
  await expect(page.getByRole("alert").filter({ hasText: "No place found for that address" })).toHaveCount(0)
  await expect(status(page)).toHaveText("4 stores within 10 km of 22 Station Road")
})
