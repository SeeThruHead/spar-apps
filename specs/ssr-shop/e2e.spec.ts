import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const basket = (page: Page) => page.getByRole("status", { name: "Basket count" })

const products = (page: Page) => page.getByRole("list", { name: "Products" })

const supplier = (page: Page) => page.getByRole("region", { name: "Supplier" })

const others = (page: Page) => page.getByRole("navigation", { name: "Other products" })

const h1 = (page: Page, name: string) => page.getByRole("heading", { level: 1, name, exact: true })

/** Waits for the first moment the level-1 heading reads `heading`, and reports what the page held then. */
const snapshotWhenHeading = (page: Page, heading: string) =>
  page
    .waitForFunction((wanted) => {
      const h = document.querySelector("h1")
      if (h?.textContent?.trim() !== wanted) return false
      return { text: document.body.innerText, items: document.querySelectorAll("li").length }
    }, heading)
    .then((handle) => handle.jsonValue() as Promise<{ text: string; items: number }>)

test.describe("the page as sent by the server", () => {
  test.use({ javaScriptEnabled: false })

  test("a product address arrives with the product and its supplier, no loading state", async ({ page }) => {
    await page.goto("/p/1")

    await expect(page).toHaveTitle("Steel Kettle | Shop")
    await expect(h1(page, "Steel Kettle")).toBeVisible()
    await expect(page.getByText("€39.00")).toBeVisible()
    await expect(page.getByText("A 1.7 litre stovetop kettle.")).toBeVisible()
    await expect(supplier(page).getByRole("heading", { level: 2, name: "Supplier" })).toBeVisible()
    await expect(supplier(page)).toContainText("Northwind Metals")
    await expect(supplier(page)).toContainText("Based in Sheffield")
    await expect(page.getByRole("button", { name: "Add to basket" })).toBeDisabled()
    await expect(basket(page)).toHaveText("0")
    await expect(page.locator("body")).not.toContainText("Loading")
  })

  test("another product arrives with its own supplier", async ({ page }) => {
    await page.goto("/p/4")

    await expect(h1(page, "Serving Bowl")).toBeVisible()
    await expect(page.getByText("€24.00")).toBeVisible()
    await expect(supplier(page)).toContainText("Lakeside Ceramics")
    await expect(supplier(page)).toContainText("Based in Stoke")
    await expect(others(page).getByRole("link")).toHaveText(["Steel Kettle", "Cast Iron Pan", "Stoneware Mug"])
    await expect(page.locator("body")).not.toContainText("Loading")
  })

  test("the list arrives complete", async ({ page }) => {
    await page.goto("/")

    await expect(page).toHaveTitle("Shop")
    await expect(h1(page, "Products")).toBeVisible()
    await expect(products(page).getByRole("link")).toHaveText([
      "Steel Kettle",
      "Cast Iron Pan",
      "Stoneware Mug",
      "Serving Bowl",
    ])
    await expect(products(page).getByRole("listitem").nth(2)).toContainText("€12.50")
    await expect(page.locator("body")).not.toContainText("Loading")
  })

  test("an unknown product is a 404 page", async ({ page }) => {
    const response = await page.goto("/p/99")

    expect(response?.status()).toBe(404)
    await expect(page).toHaveTitle("Not found | Shop")
    await expect(h1(page, "Product not found")).toBeVisible()
    await expect(page.getByRole("link", { name: "All products" })).toHaveAttribute("href", "/")
  })
})

test("the list links to every product page", async ({ page }) => {
  await page.goto("/")

  await expect(products(page).getByRole("listitem")).toHaveCount(4)
  await expect(products(page).getByRole("listitem").nth(0)).toContainText("€39.00")
  await expect(products(page).getByRole("listitem").nth(1)).toContainText("€54.00")
  await expect(products(page).getByRole("listitem").nth(3)).toContainText("€24.00")
  await expect(products(page).getByRole("link", { name: "Stoneware Mug" })).toHaveAttribute("href", "/p/3")

  await products(page).getByRole("link", { name: "Stoneware Mug" }).click()

  await expect(page).toHaveURL(/\/p\/3$/)
  await expect(h1(page, "Stoneware Mug")).toBeVisible()
  await expect(page.getByText("Holds 350 ml and keeps tea warm.")).toBeVisible()
  await expect(supplier(page)).toContainText("Lakeside Ceramics")
  await expect(supplier(page)).toContainText("Based in Stoke")
  await expect(page).toHaveTitle("Stoneware Mug | Shop")
})

test("Add to basket raises the basket count, and it survives moving around", async ({ page }) => {
  await page.goto("/p/2")
  await expect(basket(page)).toHaveText("0")

  const add = page.getByRole("button", { name: "Add to basket" })

  await add.click()
  await expect(basket(page)).toHaveText("1")
  await add.click()
  await expect(basket(page)).toHaveText("2")

  await others(page).getByRole("link", { name: "Serving Bowl" }).click()
  await expect(h1(page, "Serving Bowl")).toBeVisible()
  await expect(basket(page)).toHaveText("2")
  await page.getByRole("button", { name: "Add to basket" }).click()
  await expect(basket(page)).toHaveText("3")

  await page.getByRole("banner").getByRole("link", { name: "Shop" }).click()
  await expect(h1(page, "Products")).toBeVisible()
  await expect(basket(page)).toHaveText("3")

  await page.reload()
  await expect(h1(page, "Products")).toBeVisible()
  await expect(basket(page)).toHaveText("0")
})

test("going to a product with another supplier shows that supplier", async ({ page }) => {
  await page.goto("/p/1")
  await expect(supplier(page)).toContainText("Northwind Metals")

  await others(page).getByRole("link", { name: "Stoneware Mug" }).click()

  await expect(page).toHaveURL(/\/p\/3$/)
  await expect(h1(page, "Stoneware Mug")).toBeVisible()
  await expect(supplier(page)).toContainText("Lakeside Ceramics")
  await expect(supplier(page)).toContainText("Based in Stoke")
  await expect(supplier(page)).not.toContainText("Northwind Metals")
  await expect(others(page).getByRole("link")).toHaveText(["Steel Kettle", "Cast Iron Pan", "Serving Bowl"])
})

test("moving in the browser does not load a new document", async ({ page }) => {
  await page.goto("/p/1")
  await expect(page.getByRole("button", { name: "Add to basket" })).toBeEnabled()
  await page.evaluate(() => ((window as unknown as { __marker: number }).__marker = 42))

  await others(page).getByRole("link", { name: "Cast Iron Pan" }).click()
  await expect(h1(page, "Cast Iron Pan")).toBeVisible()
  await page.getByRole("link", { name: "All products" }).click()
  await expect(h1(page, "Products")).toBeVisible()
  await expect(page).toHaveURL(/\/$/)

  expect(await page.evaluate(() => (window as unknown as { __marker?: number }).__marker)).toBe(42)
})

test("a supplier that came with the page is shown at once with the next product", async ({ page }) => {
  await page.goto("/p/1")
  await expect(page.getByRole("button", { name: "Add to basket" })).toBeEnabled()

  const seen = snapshotWhenHeading(page, "Cast Iron Pan")

  await others(page).getByRole("link", { name: "Cast Iron Pan" }).click()

  const snapshot = await seen

  expect(snapshot.text).toContain("Northwind Metals")
  expect(snapshot.text).not.toContain("Loading supplier...")
})

test("the list is shown at once when coming back to it", async ({ page }) => {
  await page.goto("/")
  await expect(products(page).getByRole("link")).toHaveCount(4)

  await products(page).getByRole("link", { name: "Steel Kettle" }).click()
  await expect(h1(page, "Steel Kettle")).toBeVisible()

  const seen = snapshotWhenHeading(page, "Products")

  await page.getByRole("link", { name: "All products" }).click()

  const snapshot = await seen

  expect(snapshot.text).not.toContain("Loading products...")
  expect(snapshot.text).toContain("Serving Bowl")
  expect(snapshot.items).toBe(4)
})

test("Back and Forward move between products, showing them at once", async ({ page }) => {
  await page.goto("/")
  await products(page).getByRole("link", { name: "Steel Kettle" }).click()
  await expect(supplier(page)).toContainText("Northwind Metals")
  await others(page).getByRole("link", { name: "Serving Bowl" }).click()
  await expect(supplier(page)).toContainText("Lakeside Ceramics")

  const back = snapshotWhenHeading(page, "Steel Kettle")

  await page.goBack()

  const snapshot = await back

  expect(snapshot.text).toContain("Northwind Metals")
  expect(snapshot.text).not.toContain("Loading")
  await expect(page).toHaveURL(/\/p\/1$/)

  await page.goForward()
  await expect(page).toHaveURL(/\/p\/4$/)
  await expect(h1(page, "Serving Bowl")).toBeVisible()
  await expect(supplier(page)).toContainText("Lakeside Ceramics")
})

test("an unknown product reached in the browser says so", async ({ page }) => {
  await page.goto("/p/99")

  await expect(h1(page, "Product not found")).toBeVisible()
  await page.getByRole("link", { name: "All products" }).click()
  await expect(h1(page, "Products")).toBeVisible()
  await expect(products(page).getByRole("link")).toHaveCount(4)
})
