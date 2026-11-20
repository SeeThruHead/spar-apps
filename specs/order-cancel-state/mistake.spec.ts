import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const status = (page: Page) => page.getByRole("status", { name: "Order status" })

const activity = (page: Page) => page.getByRole("list", { name: "Activity" }).getByRole("listitem")

const cancelButton = (page: Page) => page.getByRole("button", { name: "Cancel order" })

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Order 1042" })).toBeVisible()
})

test("a cancel on a shipped order is refused visibly and never reaches the server", async ({ page }) => {
  await expect(status(page)).toHaveText("Shipped", { timeout: 6000 })
  await cancelButton(page).click()

  await expect(page.getByRole("alert").first()).toBeVisible()
  await expect(status(page)).toHaveText("Shipped")
  await expect(page.getByRole("list", { name: "Activity" })).not.toContainText("Cancel requested")

  await expect(status(page)).toHaveText("Delivered", { timeout: 4000 })
  await expect(activity(page)).toHaveText([
    "Status: Placed",
    "Status: Packed",
    "Status: Shipped",
    "Status: Delivered",
  ])
})

test("a cancel on a delivered order is refused visibly and never reaches the server", async ({ page }) => {
  await expect(status(page)).toHaveText("Delivered", { timeout: 9000 })
  await cancelButton(page).click()

  await expect(page.getByRole("alert").first()).toBeVisible()
  await page.waitForTimeout(1000)
  await expect(status(page)).toHaveText("Delivered")
  await expect(activity(page)).toHaveText([
    "Status: Placed",
    "Status: Packed",
    "Status: Shipped",
    "Status: Delivered",
  ])
})
