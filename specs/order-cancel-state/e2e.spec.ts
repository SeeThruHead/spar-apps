import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const status = (page: Page) => page.getByRole("status", { name: "Order status" })

const activity = (page: Page) => page.getByRole("list", { name: "Activity" }).getByRole("listitem")

const cancelButton = (page: Page) => page.getByRole("button", { name: "Cancel order" })

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Order 1042" })).toBeVisible()
})

test("loads the order as Placed with one activity line", async ({ page }) => {
  await expect(status(page)).toHaveText("Placed")
  await expect(activity(page)).toHaveText(["Status: Placed"])
  await expect(cancelButton(page)).toBeEnabled()
})

test("moves through Packed, Shipped and Delivered from server events", async ({ page }) => {
  await expect(status(page)).toHaveText("Placed")
  await expect(status(page)).toHaveText("Packed", { timeout: 4000 })
  await expect(activity(page)).toHaveText(["Status: Placed", "Status: Packed"])
  await expect(status(page)).toHaveText("Shipped", { timeout: 4000 })
  await expect(activity(page)).toHaveText(["Status: Placed", "Status: Packed", "Status: Shipped"])
  await expect(status(page)).toHaveText("Delivered", { timeout: 4000 })
  await expect(activity(page)).toHaveText([
    "Status: Placed",
    "Status: Packed",
    "Status: Shipped",
    "Status: Delivered",
  ])

  await page.waitForTimeout(2500)
  await expect(status(page)).toHaveText("Delivered")
  await expect(activity(page)).toHaveCount(4)
})

test("cancels a placed order and stops further events", async ({ page }) => {
  await expect(status(page)).toHaveText("Placed")
  await cancelButton(page).click()

  await expect(activity(page)).toHaveText(["Status: Placed", "Cancel requested"])
  await expect(cancelButton(page)).toBeDisabled()
  await expect(status(page)).toHaveText("Cancelled")
  await expect(activity(page)).toHaveText(["Status: Placed", "Cancel requested", "Status: Cancelled"])
  await expect(cancelButton(page)).toBeDisabled()

  await page.waitForTimeout(6500)
  await expect(status(page)).toHaveText("Cancelled")
  await expect(activity(page)).toHaveText(["Status: Placed", "Cancel requested", "Status: Cancelled"])
})

test("cancels a packed order", async ({ page }) => {
  await expect(status(page)).toHaveText("Packed", { timeout: 4000 })
  await cancelButton(page).click()

  await expect(status(page)).toHaveText("Cancelled")
  await expect(activity(page)).toHaveText([
    "Status: Placed",
    "Status: Packed",
    "Cancel requested",
    "Status: Cancelled",
  ])
  await expect(cancelButton(page)).toBeDisabled()

  await page.waitForTimeout(4500)
  await expect(status(page)).toHaveText("Cancelled")
  await expect(activity(page)).toHaveCount(4)
})
