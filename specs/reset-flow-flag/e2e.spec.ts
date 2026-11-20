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

test("starts at 0 and idle, with both buttons shown", async ({ page }) => {
  await expect(count(page)).toHaveText("0")
  await expect(resetState(page)).toHaveText("Idle")
  await expect(addOne(page)).toBeVisible()
  await expect(reset(page)).toBeVisible()
})

test("Add one counts up by one each press", async ({ page }) => {
  await addOne(page).click()
  await expect(count(page)).toHaveText("1")
  await addOne(page).click()
  await addOne(page).click()
  await expect(count(page)).toHaveText("3")
  await expect(resetState(page)).toHaveText("Idle")
})

test("Reset shows Resetting, keeps the count meanwhile, then sets it to 0 and goes idle", async ({ page }) => {
  await addOne(page).click()
  await addOne(page).click()
  await expect(count(page)).toHaveText("2")

  await reset(page).click()
  await expect(resetState(page)).toHaveText("Resetting")
  await expect(count(page)).toHaveText("2")

  await page.waitForTimeout(1200)
  await expect(resetState(page)).toHaveText("Resetting", { timeout: 100 })
  await expect(count(page)).toHaveText("2", { timeout: 100 })

  await expect(resetState(page)).toHaveText("Idle", { timeout: 3000 })
  await expect(count(page)).toHaveText("0")
})

test("Add one does nothing while resetting", async ({ page }) => {
  await addOne(page).click()
  await expect(count(page)).toHaveText("1")

  await reset(page).click()
  await expect(resetState(page)).toHaveText("Resetting")
  await addOne(page).click()
  await addOne(page).click()
  await expect(count(page)).toHaveText("1")

  await expect(resetState(page)).toHaveText("Idle", { timeout: 3000 })
  await expect(count(page)).toHaveText("0")
})

test("after a reset finishes, Add one counts up from 0 again", async ({ page }) => {
  await addOne(page).click()
  await addOne(page).click()
  await addOne(page).click()

  await reset(page).click()
  await expect(resetState(page)).toHaveText("Idle", { timeout: 3000 })
  await expect(count(page)).toHaveText("0")

  await addOne(page).click()
  await expect(count(page)).toHaveText("1")
  await addOne(page).click()
  await expect(count(page)).toHaveText("2")
})

test("Reset with a count of 0 still goes through Resetting and back to Idle at 0", async ({ page }) => {
  await reset(page).click()
  await expect(resetState(page)).toHaveText("Resetting")
  await expect(resetState(page)).toHaveText("Idle", { timeout: 3000 })
  await expect(count(page)).toHaveText("0")
})
