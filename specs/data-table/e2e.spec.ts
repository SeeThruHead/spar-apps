import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const table = (page: Page) => page.getByRole("table", { name: "Orders" })

const dataRows = (page: Page) => table(page).getByRole("row").filter({ hasText: /Customer \d{3}/ })

const resultCount = (page: Page) => page.getByRole("status", { name: "Result count" })

const currentPage = (page: Page) => page.getByRole("status", { name: "Current page" })

const pages = (page: Page) => page.getByRole("navigation", { name: "Pages" })

test("shows the first page of 200 orders", async ({ page }) => {
  await page.goto("/")

  await expect(page.getByRole("heading", { level: 1, name: "Orders" })).toBeVisible()
  await expect(dataRows(page)).toHaveCount(20)
  await expect(table(page).getByRole("columnheader")).toHaveText(["Order", "Customer", "Status", "Total"])
  await expect(dataRows(page).first()).toContainText("Customer 001")
  await expect(dataRows(page).first()).toContainText("pending")
  await expect(dataRows(page).first()).toContainText("$47")
  await expect(resultCount(page)).toHaveText("200 orders")
  await expect(currentPage(page)).toHaveText("Page 1 of 10")
  await expect(pages(page).getByRole("button", { name: "Previous page" })).toBeDisabled()
  await expect(table(page)).toHaveAttribute("aria-busy", "false")
})

test("the next page shows the next twenty and is in the address", async ({ page }) => {
  await page.goto("/")
  await expect(dataRows(page)).toHaveCount(20)
  await pages(page).getByRole("button", { name: "Next page" }).click()

  await expect(currentPage(page)).toHaveText("Page 2 of 10")
  await expect(dataRows(page).first()).toContainText("Customer 021")
  await expect(dataRows(page)).toHaveCount(20)
  expect(new URL(page.url()).searchParams.get("page")).toBe("2")
})

test("rows stay on screen while the next page loads", async ({ page }) => {
  await page.goto("/")
  await expect(dataRows(page)).toHaveCount(20)
  await pages(page).getByRole("button", { name: "Next page" }).click()

  expect(await dataRows(page).count()).toBeGreaterThan(0)
  await expect(dataRows(page).first()).toContainText("Customer 021")
  await expect(table(page)).toHaveAttribute("aria-busy", "false")
})

test("filtering by text narrows the result and returns to page 1", async ({ page }) => {
  await page.goto("/?page=3")
  await expect(currentPage(page)).toHaveText("Page 3 of 10")
  await page.getByRole("searchbox", { name: "Filter by customer" }).fill("01")

  await expect(resultCount(page)).toHaveText("12 orders")
  await expect(currentPage(page)).toHaveText("Page 1 of 1")
  await expect(dataRows(page).first()).toContainText("Customer 001")
  expect(new URL(page.url()).searchParams.get("text")).toBe("01")
})

test("filtering by status keeps only that status", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("combobox", { name: "Status" }).selectOption({ label: "Paid" })

  await expect(resultCount(page)).toHaveText("66 orders")
  await expect(currentPage(page)).toHaveText("Page 1 of 4")
  await expect(dataRows(page).first()).toContainText("Customer 003")
  await expect(dataRows(page).filter({ hasText: "paid" })).toHaveCount(20)
  expect(new URL(page.url()).searchParams.get("status")).toBe("paid")
})

test("sorting by total puts the largest total first", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("combobox", { name: "Sort by" }).selectOption({ label: "Total" })

  await expect(dataRows(page).first()).toContainText("Customer 027")
  await expect(dataRows(page).first()).toContainText("$509")
  expect(new URL(page.url()).searchParams.get("sort")).toBe("total")
})

test("an address with params shows that state with the controls set", async ({ page }) => {
  await page.goto("/?status=refunded&page=2")

  await expect(currentPage(page)).toHaveText("Page 2 of 4")
  await expect(resultCount(page)).toHaveText("67 orders")
  await expect(dataRows(page).first()).toContainText("Customer 062")
  await expect(page.getByRole("combobox", { name: "Status" })).toHaveValue(/refunded/i)
  await expect(pages(page).getByRole("button", { name: "Previous page" })).toBeEnabled()
})

test("the last page disables Next page", async ({ page }) => {
  await page.goto("/?page=10")

  await expect(currentPage(page)).toHaveText("Page 10 of 10")
  await expect(dataRows(page).first()).toContainText("Customer 181")
  await expect(pages(page).getByRole("button", { name: "Next page" })).toBeDisabled()
})

test("says so when nothing matches", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("searchbox", { name: "Filter by customer" }).fill("zzz")

  await expect(page.getByText("No orders match")).toBeVisible()
  await expect(resultCount(page)).toHaveText("0 orders")
  await expect(dataRows(page)).toHaveCount(0)
})

test("Back returns to the previous state", async ({ page }) => {
  await page.goto("/")
  await expect(dataRows(page)).toHaveCount(20)
  await pages(page).getByRole("button", { name: "Next page" }).click()
  await expect(currentPage(page)).toHaveText("Page 2 of 10")
  await page.goBack()

  await expect(currentPage(page)).toHaveText("Page 1 of 10")
  await expect(dataRows(page).first()).toContainText("Customer 001")
})
