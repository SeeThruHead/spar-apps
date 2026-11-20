import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const nav = (page: Page) => page.getByRole("navigation", { name: "Main" })

const calls = (page: Page) => page.getByRole("contentinfo").getByRole("status", { name: "Server calls" })

const callCount = async (page: Page) => Number((await calls(page).textContent())?.trim())

test("three seconds after going to About, the server call count has not grown", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("table", { name: "Builds" })).toBeVisible()
  await expect(calls(page)).toHaveText("2", { timeout: 5000 })

  await nav(page).getByRole("link", { name: "About" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "About" })).toBeVisible()
  await page.waitForTimeout(100)
  const leftAt = await callCount(page)

  await page.waitForTimeout(3000)
  expect(await callCount(page)).toBe(leftAt)
})

test("after coming back to Builds, checks happen once a second, not more", async ({ page }) => {
  await page.goto("/")
  await expect(calls(page)).toHaveText("2", { timeout: 5000 })

  await nav(page).getByRole("link", { name: "About" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "About" })).toBeVisible()
  await nav(page).getByRole("link", { name: "Builds" }).click()
  await expect(page.getByRole("table", { name: "Builds" })).toBeVisible()

  const back = await callCount(page)
  await page.waitForTimeout(3000)
  expect((await callCount(page)) - back).toBeLessThanOrEqual(4)
})
