import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const count = (page: Page) => page.getByRole("status", { name: "Count" })

const resetState = (page: Page) => page.getByRole("status", { name: "Reset state" })

const addOne = (page: Page) => page.getByRole("button", { name: "Add one" })

const reset = (page: Page) => page.getByRole("button", { name: "Reset" })

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Counter" })).toBeVisible()
})

test("pressing Reset twice gives one reset timed from the first press", async ({ page }) => {
  await addOne(page).click()
  await addOne(page).click()
  await addOne(page).click()
  await expect(count(page)).toHaveText("3")

  const firstPress = Date.now()

  await reset(page).click()
  await expect(resetState(page)).toHaveText("Resetting")
  await page.waitForTimeout(500)
  await reset(page).click({ force: true })

  const left = Math.max(1, 2300 - (Date.now() - firstPress))

  await expect(resetState(page)).toHaveText("Idle", { timeout: left })
  await expect(count(page)).toHaveText("0", { timeout: Math.max(1, 2300 - (Date.now() - firstPress)) })
})

test("a finished reset leaves no second finish coming", async ({ page }) => {
  await addOne(page).click()
  await addOne(page).click()
  await expect(count(page)).toHaveText("2")

  await reset(page).click()
  await expect(resetState(page)).toHaveText("Resetting")
  await page.waitForTimeout(500)
  await reset(page).click({ force: true })

  await expect(resetState(page)).toHaveText("Idle", { timeout: 3000 })
  await expect(count(page)).toHaveText("0")

  await addOne(page).click()
  await expect(count(page)).toHaveText("1")
  await page.waitForTimeout(1000)
  await expect(count(page)).toHaveText("1", { timeout: 100 })
  await expect(resetState(page)).toHaveText("Idle", { timeout: 100 })
})
