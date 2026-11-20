import { expect, test } from "../../kit/src/e2e.ts"
import type { Locator, Page } from "@playwright/test"

const city = (page: Page, name: string) => page.getByRole("region", { name })

const loading = (region: Locator) => region.getByRole("status").or(region.getByText(/loading/i)).first()

const failure = (region: Locator) =>
  region
    .getByRole("alert")
    .or(region.getByText(/service unavailable|error|failed|could not|couldn't/i))
    .first()

test("a city whose call is still in flight shows a loading status", async ({ page }) => {
  await page.goto("/", { waitUntil: "commit" })

  await expect(loading(city(page, "Oslo"))).toBeVisible()
  await expect(city(page, "Oslo")).toContainText("4 °C")
  await expect(loading(city(page, "Oslo"))).toBeHidden()
})

test("the failed call shows an error with Try again, which recovers the city", async ({ page }) => {
  await page.goto("/")

  const tokyo = city(page, "Tokyo")

  // Calls 1 and 2 (Oslo, Lisbon) succeed; call 3 (Tokyo) fails.
  await expect(city(page, "Lisbon")).toContainText("19 °C")
  await expect(failure(tokyo)).toBeVisible()
  const retry = tokyo.getByRole("button", { name: "Try again" })
  await expect(retry).toBeVisible()

  // Call 4 succeeds.
  await retry.click()
  await expect(loading(tokyo)).toBeVisible()
  await expect(tokyo).toContainText("12 °C")
  await expect(tokyo).toContainText("Rain")
  await expect(tokyo).toContainText("Wind 14 km/h")
  await expect(tokyo.getByRole("button", { name: "Try again" })).toBeHidden()
  await expect(tokyo.getByRole("alert")).toHaveCount(0)
})
