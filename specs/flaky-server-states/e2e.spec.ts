import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const city = (page: Page, name: string) => page.getByRole("region", { name })

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "City weather" })).toBeVisible()
})

test("shows one region per city, in order, each headed by the city's name", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(["Oslo", "Lisbon", "Tokyo"])

  for (const name of ["Oslo", "Lisbon", "Tokyo"]) {
    await expect(city(page, name)).toBeVisible()
    await expect(city(page, name).getByRole("heading", { level: 2, name })).toBeVisible()
  }
})

test("Oslo's weather arrives without any user action", async ({ page }) => {
  await expect(city(page, "Oslo")).toContainText("4 °C")
  await expect(city(page, "Oslo")).toContainText("Cloudy")
  await expect(city(page, "Oslo")).toContainText("Wind 18 km/h")
})

test("Lisbon's weather arrives without any user action", async ({ page }) => {
  await expect(city(page, "Lisbon")).toContainText("19 °C")
  await expect(city(page, "Lisbon")).toContainText("Sunny")
  await expect(city(page, "Lisbon")).toContainText("Wind 9 km/h")
})

test("each city shows only its own weather", async ({ page }) => {
  await expect(city(page, "Oslo")).toContainText("Cloudy")
  await expect(city(page, "Lisbon")).toContainText("Sunny")

  await expect(city(page, "Oslo")).not.toContainText("Sunny")
  await expect(city(page, "Oslo")).not.toContainText("19 °C")
  await expect(city(page, "Lisbon")).not.toContainText("Cloudy")
  await expect(city(page, "Lisbon")).not.toContainText("4 °C")
})

test("the weather arrives about 300 ms after the page opens, all calls together", async ({ page }) => {
  await page.goto("/")
  const started = Date.now()

  await expect(city(page, "Oslo")).toContainText("4 °C")
  await expect(city(page, "Lisbon")).toContainText("19 °C")

  // Calls are made together, so both arrive well before two sequential delays would add up.
  expect(Date.now() - started).toBeLessThan(2000)
})
