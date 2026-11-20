import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const tab = (page: Page, name: string) =>
  page.getByRole("tablist", { name: "Categories" }).getByRole("tab", { name, exact: true })

const products = (page: Page) => page.getByRole("list", { name: "Products" })

const HATS = ["Wool Beanie", "Straw Sun Hat"]
const SHOES = ["Trail Runner", "Leather Boot", "Canvas Sneaker", "Suede Loafer"]

test("choosing Shoes then quickly Hats ends showing Hats", async ({ page }) => {
  await page.goto("/")
  await expect(products(page).getByRole("listitem")).toHaveCount(3)

  await tab(page, "Shoes").click()
  await tab(page, "Hats").click()

  await expect(products(page).getByRole("listitem")).toHaveText(HATS)
  // Wait well past the moment the Shoes answer (900 ms) arrives.
  await page.waitForTimeout(1300)

  await expect(tab(page, "Hats")).toHaveAttribute("aria-selected", "true")
  await expect(products(page).getByRole("listitem")).toHaveText(HATS)
})

test("the list never shows Shoes products while Hats is selected", async ({ page }) => {
  await page.goto("/")
  await expect(products(page).getByRole("listitem")).toHaveCount(3)

  await page.evaluate((shoes) => {
    const w = window as unknown as { __sawShoesUnderHats: boolean }
    w.__sawShoesUnderHats = false
    const check = () => {
      const hats = Array.from(document.querySelectorAll('[role="tab"]')).find(
        (el) => el.textContent?.trim() === "Hats",
      )
      if (hats?.getAttribute("aria-selected") !== "true") return
      const text = document.body.textContent ?? ""
      if (shoes.some((name) => text.includes(name))) w.__sawShoesUnderHats = true
    }
    new MutationObserver(check).observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
    })
  }, SHOES)

  await tab(page, "Shoes").click()
  await tab(page, "Hats").click()

  await expect(products(page).getByRole("listitem")).toHaveText(HATS)
  await page.waitForTimeout(1300)

  expect(await page.evaluate(() => (window as unknown as { __sawShoesUnderHats: boolean }).__sawShoesUnderHats)).toBe(false)
})
