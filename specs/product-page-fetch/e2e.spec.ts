import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const region = (page: Page, name: string) => page.getByRole("region", { name, exact: true })

const productRegion = (page: Page) => region(page, "Product")

const stockRegion = (page: Page) => region(page, "Stock")

const reviewsRegion = (page: Page) => region(page, "Reviews")

const reviewItems = (page: Page) => reviewsRegion(page).getByRole("list", { name: "Reviews" }).getByRole("listitem")

test("the list page links to both products in order", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Products" })).toBeVisible()

  const links = page.getByRole("list", { name: "Products" }).getByRole("link")

  await expect(links).toHaveText(["Desk lamp", "Kettle"])
  await expect(links.nth(0)).toHaveAttribute("href", /\/products\/desk-lamp$/)
  await expect(links.nth(1)).toHaveAttribute("href", /\/products\/kettle$/)
})

test("shows the loading texts, then the desk lamp, its price, stock and reviews", async ({ page }) => {
  await page.goto("/products/desk-lamp")

  await expect(page.getByRole("link", { name: "All products" })).toBeVisible()
  await expect(productRegion(page)).toContainText("Loading product…")
  await expect(stockRegion(page)).toContainText("Loading stock…")
  await expect(reviewsRegion(page)).toContainText("Loading reviews…")
  await expect(reviewsRegion(page).getByRole("heading", { level: 2, name: "Reviews" })).toBeVisible()

  await expect(productRegion(page).getByRole("heading", { level: 1, name: "Desk lamp" })).toBeVisible()
  await expect(productRegion(page)).toContainText("A brass lamp with an adjustable arm.")
  await expect(productRegion(page)).toContainText("Price: €49.00")
  await expect(productRegion(page)).not.toContainText("Loading product…")

  await expect(stockRegion(page)).toContainText("12 in stock")
  await expect(stockRegion(page)).not.toContainText("Loading stock…")

  await expect(reviewItems(page)).toHaveText([
    "Mira: 5 out of 5. Bright and steady.",
    "Tom: 4 out of 5. Good, but the cable is short.",
    "Ines: 5 out of 5. Looks great on my desk.",
  ])
  await expect(reviewsRegion(page)).not.toContainText("Loading reviews…")
  await expect(reviewsRegion(page).getByRole("heading", { level: 2, name: "Reviews" })).toBeVisible()
})

test("shows the kettle as out of stock with its price and reviews", async ({ page }) => {
  await page.goto("/products/kettle")

  await expect(productRegion(page).getByRole("heading", { level: 1, name: "Kettle" })).toBeVisible()
  await expect(productRegion(page)).toContainText("A 1.7 litre steel kettle.")
  await expect(productRegion(page)).toContainText("Price: €32.50")
  await expect(stockRegion(page)).toContainText("Out of stock")
  await expect(stockRegion(page)).not.toContainText("in stock")
  await expect(reviewItems(page)).toHaveText([
    "Ravi: 3 out of 5. Boils fast, a bit loud.",
    "Lena: 5 out of 5. Exactly what I needed.",
    "Omar: 4 out of 5. Nice handle.",
  ])
})

test("an unknown product shows not found, unknown stock and no reviews", async ({ page }) => {
  await page.goto("/products/teapot")

  await expect(productRegion(page)).toContainText("Product not found")
  await expect(stockRegion(page)).toContainText("Stock unknown")
  await expect(reviewsRegion(page)).toContainText("No reviews yet.")
  await expect(productRegion(page).getByRole("heading")).toHaveCount(0)
  await expect(reviewsRegion(page).getByRole("list")).toHaveCount(0)
  await expect(page.getByRole("link", { name: "All products" })).toBeVisible()
})

test("moving between products shows only the product in the address", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("link", { name: "Kettle" }).click()

  await expect(page).toHaveURL(/\/products\/kettle$/)
  await expect(productRegion(page).getByRole("heading", { level: 1, name: "Kettle" })).toBeVisible()
  await expect(stockRegion(page)).toContainText("Out of stock")
  await expect(reviewItems(page)).toHaveCount(3)

  await page.getByRole("link", { name: "All products" }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole("heading", { level: 1, name: "Products" })).toBeVisible()

  await page.getByRole("link", { name: "Desk lamp" }).click()
  await expect(page).toHaveURL(/\/products\/desk-lamp$/)
  await expect(productRegion(page).getByRole("heading", { level: 1, name: "Desk lamp" })).toBeVisible()
  await expect(productRegion(page)).toContainText("Price: €49.00")
  await expect(stockRegion(page)).toContainText("12 in stock")
  await expect(reviewItems(page).first()).toHaveText("Mira: 5 out of 5. Bright and steady.")
  await expect(page.getByText("Kettle")).toHaveCount(0)
  await expect(page.getByText("Ravi")).toHaveCount(0)
})

test("coming back to a product loads it again", async ({ page }) => {
  await page.goto("/products/desk-lamp")
  await expect(stockRegion(page)).toContainText("12 in stock")

  await page.getByRole("link", { name: "All products" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Products" })).toBeVisible()
  await page.getByRole("link", { name: "Desk lamp" }).click()

  await expect(stockRegion(page)).toContainText("Loading stock…")
  await expect(stockRegion(page)).toContainText("12 in stock")
  await expect(reviewItems(page)).toHaveCount(3)
})
