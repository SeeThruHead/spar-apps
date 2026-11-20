import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const tabs = (page: Page) => page.getByRole("tablist", { name: "Categories" })

const tab = (page: Page, name: string) => tabs(page).getByRole("tab", { name, exact: true })

const products = (page: Page) => page.getByRole("list", { name: "Products" })

const loading = (page: Page) => page.getByRole("status").filter({ hasText: "Loading products…" })

const BAGS = ["Canvas Tote", "Leather Backpack", "Travel Duffel"]
const HATS = ["Wool Beanie", "Straw Sun Hat"]
const SHOES = ["Trail Runner", "Leather Boot", "Canvas Sneaker", "Suede Loafer"]

const expectSelected = async (page: Page, name: string) => {
  for (const other of ["Bags", "Hats", "Shoes"]) {
    await expect(tab(page, other)).toHaveAttribute("aria-selected", other === name ? "true" : "false")
  }
}

test("opens on Bags with three tabs and the bag products", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Products" })).toBeVisible()
  await expect(tabs(page).getByRole("tab")).toHaveText(["Bags", "Hats", "Shoes"])
  await expectSelected(page, "Bags")
  await expect(products(page).getByRole("listitem")).toHaveText(BAGS)
  await expect(loading(page)).toHaveCount(0)
})

test("choosing Shoes shows the loading message, then the shoe products", async ({ page }) => {
  await page.goto("/")
  await expect(products(page).getByRole("listitem")).toHaveText(BAGS)

  await tab(page, "Shoes").click()

  await expectSelected(page, "Shoes")
  await expect(page).toHaveURL(/\?category=shoes$/)
  await expect(loading(page)).toBeVisible()
  await expect(products(page)).toHaveCount(0)

  await expect(products(page).getByRole("listitem")).toHaveText(SHOES)
  await expect(loading(page)).toHaveCount(0)
})

test("choosing Hats shows the hat products and updates the address", async ({ page }) => {
  await page.goto("/")
  await expect(products(page).getByRole("listitem")).toHaveText(BAGS)

  await tab(page, "Hats").click()

  await expectSelected(page, "Hats")
  await expect(page).toHaveURL(/\?category=hats$/)
  await expect(products(page).getByRole("listitem")).toHaveText(HATS)
})

test("opening the page with a category in the address selects it", async ({ page }) => {
  await page.goto("/?category=shoes")
  await expectSelected(page, "Shoes")
  await expect(products(page).getByRole("listitem")).toHaveText(SHOES)

  await page.goto("/?category=hats")
  await expectSelected(page, "Hats")
  await expect(products(page).getByRole("listitem")).toHaveText(HATS)
})

test("an unknown category in the address falls back to Bags", async ({ page }) => {
  await page.goto("/?category=gloves")
  await expectSelected(page, "Bags")
  await expect(products(page).getByRole("listitem")).toHaveText(BAGS)
})

test("Back returns to the previously selected tab", async ({ page }) => {
  await page.goto("/?category=hats")
  await expect(products(page).getByRole("listitem")).toHaveText(HATS)

  await tab(page, "Bags").click()
  await expect(page).toHaveURL(/\?category=bags$/)
  await expect(products(page).getByRole("listitem")).toHaveText(BAGS)

  await page.goBack()

  await expect(page).toHaveURL(/\?category=hats$/)
  await expectSelected(page, "Hats")
  await expect(products(page).getByRole("listitem")).toHaveText(HATS)
})
