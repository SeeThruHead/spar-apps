import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const cart = (page: Page) => page.getByRole("list", { name: "Cart" })

const total = (page: Page) => page.getByRole("status", { name: "Total" })

const checkout = (page: Page) => page.getByRole("form", { name: "Checkout" })

const orderState = (page: Page) => page.getByRole("status", { name: "Order state" })

const serverOrders = (page: Page) => page.getByRole("region", { name: "Server orders" })

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Your cart" })).toBeVisible()
})

test("starts with two lines and a total of $18", async ({ page }) => {
  await expect(cart(page).getByRole("listitem")).toHaveCount(2)
  await expect(page.getByRole("status", { name: "Notebook quantity" })).toHaveText("1")
  await expect(page.getByRole("status", { name: "Pen quantity" })).toHaveText("2")
  await expect(total(page)).toHaveText("$18")
  await expect(page.getByRole("status", { name: "Orders received" })).toHaveText("0")
})

test("quantities change the total and a line at zero leaves the cart", async ({ page }) => {
  await page.getByRole("button", { name: "Add one Notebook" }).click()
  await expect(total(page)).toHaveText("$30")

  await page.getByRole("button", { name: "Remove one Pen" }).click()
  await page.getByRole("button", { name: "Remove one Pen" }).click()
  await expect(cart(page).getByRole("listitem")).toHaveCount(1)
  await expect(total(page)).toHaveText("$24")
})

test("needs an email with an @", async ({ page }) => {
  await checkout(page).getByRole("textbox", { name: "Email" }).fill("nobody")
  await checkout(page).getByRole("button", { name: "Place order" }).click()

  await expect(page.getByRole("alert").filter({ hasText: "Email must contain @" })).toBeVisible()
  await page.waitForTimeout(1000)
  await expect(page.getByRole("status", { name: "Orders received" })).toHaveText("0")
})

test("places the order, empties the cart and the server holds it", async ({ page }) => {
  await checkout(page).getByRole("textbox", { name: "Email" }).fill("ada@example.test")
  await checkout(page).getByRole("button", { name: "Place order" }).click()

  await expect(orderState(page)).toHaveText("Placing order")
  await expect(checkout(page).getByRole("button", { name: "Place order" })).toBeDisabled()
  await expect(orderState(page)).toHaveText("Order 1001 placed")
  await expect(cart(page).getByRole("listitem")).toHaveCount(0)
  await expect(total(page)).toHaveText("$0")
  await expect(page.getByRole("status", { name: "Orders received" })).toHaveText("1")
  await expect(serverOrders(page).getByRole("listitem")).toHaveText(["Order 1001, $18"])
})

test("an empty cart places no order", async ({ page }) => {
  await page.getByRole("button", { name: "Remove one Notebook" }).click()
  await page.getByRole("button", { name: "Remove one Pen" }).click()
  await page.getByRole("button", { name: "Remove one Pen" }).click()
  await checkout(page).getByRole("textbox", { name: "Email" }).fill("ada@example.test")
  await checkout(page).getByRole("button", { name: "Place order" }).click()

  await expect(page.getByRole("alert").filter({ hasText: "Your cart is empty" })).toBeVisible()
  await page.waitForTimeout(1000)
  await expect(page.getByRole("status", { name: "Orders received" })).toHaveText("0")
})
