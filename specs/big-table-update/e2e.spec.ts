import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const stocks = (page: Page) => page.getByRole("table", { name: "Stocks" })

const feed = (page: Page) => page.getByRole("status", { name: "Feed status" })

const updates = (page: Page) => page.getByRole("status", { name: "Updates received" })

const shown = (page: Page) => page.getByRole("status", { name: "Rows shown" })

const filter = (page: Page) => page.getByRole("textbox", { name: "Filter" })

const rowOf = (page: Page, symbol: string) =>
  stocks(page).getByRole("row").filter({ has: page.getByRole("rowheader", { name: symbol, exact: true }) })

const updateCount = async (page: Page) => Number((await updates(page).textContent())?.trim())

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Stock ticker" })).toBeVisible()
})

test("shows a loading status, then all 5000 stocks live", async ({ page }) => {
  await expect(feed(page)).toHaveText("Live")
  await expect(shown(page)).toHaveText("5000")
  await expect(stocks(page).getByRole("columnheader")).toHaveText(["Symbol", "Name", "Price", "Change"])
  await expect(stocks(page).getByRole("row")).toHaveCount(5001)
  await expect(stocks(page).getByRole("rowheader").first()).toHaveText("S0001")
  await expect(stocks(page).getByRole("rowheader").last()).toHaveText("S5000")
  await expect(filter(page)).toHaveValue("")
})

test("the loading status shows before the list arrives", async ({ page }) => {
  await page.goto("/")
  await expect(feed(page)).toHaveText("Loading stocks…")
  await expect(feed(page)).toHaveText("Live")
})

test("starting prices follow the formula and show no change", async ({ page }) => {
  await expect(shown(page)).toHaveText("5000")

  await expect(rowOf(page, "S0001").getByRole("cell")).toHaveText(["Company 1", "89.19", "0.00"])
  await expect(rowOf(page, "S0002").getByRole("cell")).toHaveText(["Company 2", "168.38", "0.00"])
  await expect(rowOf(page, "S4999").getByRole("cell")).toHaveText(["Company 4999", "780.81", "0.00"])
  await expect(rowOf(page, "S5000").getByRole("cell")).toHaveText(["Company 5000", "860.00", "0.00"])
})

test("feed updates change the right stocks by the right amounts", async ({ page }) => {
  await expect(feed(page)).toHaveText("Live")
  await expect.poll(() => updateCount(page), { timeout: 10_000 }).toBeGreaterThanOrEqual(3)

  await expect(rowOf(page, "S1238").getByRole("cell")).toHaveText(["Company 1238", "848.22", "+1.00"])
  await expect(rowOf(page, "S2475").getByRole("cell")).toHaveText(["Company 2475", "704.75", "-0.50"])
  await expect(rowOf(page, "S3712").getByRole("cell")).toHaveText(["Company 3712", "564.28", "+1.00"])
})

test("updates arrive about every 200 ms", async ({ page }) => {
  await expect(feed(page)).toHaveText("Live")
  await expect.poll(() => updateCount(page)).toBeGreaterThanOrEqual(1)

  const before = await updateCount(page)
  await page.waitForTimeout(2000)
  const after = await updateCount(page)

  expect(after - before).toBeGreaterThanOrEqual(7)
  expect(after - before).toBeLessThanOrEqual(13)
})

test("updates received starts at 0 before the feed runs", async ({ page }) => {
  await page.goto("/")
  await expect(feed(page)).toHaveText("Loading stocks…")
  await expect(updates(page)).toHaveText("0")
  await expect(shown(page)).toHaveText("0")
})

test("filters by symbol, ignoring case and surrounding spaces", async ({ page }) => {
  await expect(shown(page)).toHaveText("5000")

  await filter(page).fill("S000")
  await expect(shown(page)).toHaveText("9")
  await expect(stocks(page).getByRole("rowheader")).toHaveText([
    "S0001", "S0002", "S0003", "S0004", "S0005", "S0006", "S0007", "S0008", "S0009",
  ])

  await filter(page).fill("  s4999 ")
  await expect(shown(page)).toHaveText("1")
  await expect(stocks(page).getByRole("row")).toHaveCount(2)
  await expect(rowOf(page, "S4999")).toBeVisible()
})

test("filters by name", async ({ page }) => {
  await expect(shown(page)).toHaveText("5000")

  await filter(page).fill("company 12")
  await expect(shown(page)).toHaveText("111")
  await expect(stocks(page).getByRole("row")).toHaveCount(112)
  await expect(stocks(page).getByRole("rowheader").first()).toHaveText("S0012")
  await expect(stocks(page).getByRole("rowheader").nth(1)).toHaveText("S0120")
  await expect(stocks(page).getByRole("rowheader").last()).toHaveText("S1299")
})

test("follows the filter on every keystroke", async ({ page }) => {
  await expect(shown(page)).toHaveText("5000")

  await filter(page).click()
  await page.keyboard.type("S4")
  await expect(shown(page)).toHaveText("1000")
  await page.keyboard.type("9")
  await expect(shown(page)).toHaveText("100")
  await page.keyboard.type("9")
  await expect(shown(page)).toHaveText("10")
  await page.keyboard.press("Backspace")
  await expect(shown(page)).toHaveText("100")
})

test("shows a message when nothing matches, and everything when cleared", async ({ page }) => {
  await expect(shown(page)).toHaveText("5000")

  await filter(page).fill("zzz")
  await expect(shown(page)).toHaveText("0")
  await expect(stocks(page).getByRole("row")).toHaveCount(1)
  await expect(page.getByText("No stocks match")).toBeVisible()

  await filter(page).fill("")
  await expect(shown(page)).toHaveText("5000")
  await expect(stocks(page).getByRole("row")).toHaveCount(5001)
  await expect(page.getByText("No stocks match")).toBeHidden()
})

test("the feed keeps running under a filter and hidden stocks catch up", async ({ page }) => {
  await expect(feed(page)).toHaveText("Live")

  await filter(page).fill("S0001")
  await expect(shown(page)).toHaveText("1")

  const before = await updateCount(page)
  await expect.poll(() => updateCount(page), { timeout: 10_000 }).toBeGreaterThanOrEqual(Math.max(before + 2, 3))

  await filter(page).fill("")
  await expect(shown(page)).toHaveText("5000")
  await expect(rowOf(page, "S1238").getByRole("cell")).toHaveText(["Company 1238", "848.22", "+1.00"])
  await expect(rowOf(page, "S2475").getByRole("cell")).toHaveText(["Company 2475", "704.75", "-0.50"])
})
