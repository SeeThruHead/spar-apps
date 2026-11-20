import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const table = (page: Page) => page.getByRole("table", { name: "Monthly sales" })

const total = (page: Page) => page.getByRole("status", { name: "Total sales" })

const bars = (page: Page) => page.getByRole("group", { name: "Monthly totals" })

const bar = (page: Page, name: string) => bars(page).getByRole("img", { name, exact: true })

const lineChart = (page: Page) => page.getByRole("img", { name: /^Sales by region\./ })

const region = (page: Page) => page.getByRole("combobox", { name: "Region" })

const from = (page: Page) => page.getByRole("combobox", { name: "From" })

const to = (page: Page) => page.getByRole("combobox", { name: "To" })

const ALL_LINE =
  "Sales by region. " +
  "North: Jan 2026 120, Feb 2026 135, Mar 2026 150, Apr 2026 140, May 2026 160, Jun 2026 175. " +
  "South: Jan 2026 90, Feb 2026 95, Mar 2026 110, Apr 2026 105, May 2026 120, Jun 2026 130. " +
  "West: Jan 2026 60, Feb 2026 70, Mar 2026 65, Apr 2026 80, May 2026 85, Jun 2026 100."

test("shows all regions for January to June on first load", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Sales" })).toBeVisible()

  await expect(total(page)).toHaveText("1990")
  await expect(region(page)).toHaveValue("all")
  await expect(from(page)).toHaveValue("2026-01")
  await expect(to(page)).toHaveValue("2026-06")
  await expect(page).not.toHaveURL(/\?/)

  await expect(table(page).getByRole("columnheader")).toHaveText(["Month", "North", "South", "West", "Total"])
  await expect(table(page).getByRole("row")).toHaveCount(7)
  await expect(table(page).getByRole("row").nth(1)).toHaveText(/Jan 2026\s*120\s*90\s*60\s*270/)
  await expect(table(page).getByRole("row").nth(3)).toHaveText(/Mar 2026\s*150\s*110\s*65\s*325/)
  await expect(table(page).getByRole("row").nth(6)).toHaveText(/Jun 2026\s*175\s*130\s*100\s*405/)
})

test("region options and month options are in order", async ({ page }) => {
  await page.goto("/")
  await expect(region(page).getByRole("option")).toHaveText(["All regions", "North", "South", "West"])
  const months = ["Jan 2026", "Feb 2026", "Mar 2026", "Apr 2026", "May 2026", "Jun 2026"]
  await expect(from(page).getByRole("option")).toHaveText(months)
  await expect(to(page).getByRole("option")).toHaveText(months)
})

test("bar chart has one named bar per month with the month total", async ({ page }) => {
  await page.goto("/")
  await expect(total(page)).toHaveText("1990")

  await expect(bars(page).getByRole("img")).toHaveCount(6)
  for (const name of [
    "Jan 2026: 270",
    "Feb 2026: 300",
    "Mar 2026: 325",
    "Apr 2026: 325",
    "May 2026: 365",
    "Jun 2026: 405",
  ]) {
    await expect(bar(page, name)).toBeVisible()
  }
})

test("bar heights are proportional to totals on a common baseline", async ({ page }) => {
  await page.goto("/")
  const jan = await bar(page, "Jan 2026: 270").boundingBox()
  const jun = await bar(page, "Jun 2026: 405").boundingBox()
  expect(jan).not.toBeNull()
  expect(jun).not.toBeNull()
  expect(jan!.height / jun!.height).toBeCloseTo(270 / 405, 1)
  expect(Math.abs(jan!.y + jan!.height - (jun!.y + jun!.height))).toBeLessThan(2)
  expect(jan!.x).toBeLessThan(jun!.x)
})

test("line chart text alternative lists every value", async ({ page }) => {
  await page.goto("/")
  await expect(lineChart(page)).toHaveAccessibleName(ALL_LINE)
})

test("hovering a bar shows a tooltip that goes away when the pointer leaves", async ({ page }) => {
  await page.goto("/")
  await bar(page, "Mar 2026: 325").hover()
  await expect(page.getByRole("tooltip")).toHaveCount(1)
  await expect(page.getByRole("tooltip")).toHaveText("Mar 2026: 325")

  await bar(page, "Jun 2026: 405").hover()
  await expect(page.getByRole("tooltip")).toHaveCount(1)
  await expect(page.getByRole("tooltip")).toHaveText("Jun 2026: 405")

  await page.getByRole("heading", { level: 1, name: "Sales" }).hover()
  await expect(page.getByRole("tooltip")).toHaveCount(0)
})

test("focusing a bar shows its tooltip and Escape hides it", async ({ page }) => {
  await page.goto("/")
  await page.mouse.move(0, 0)
  await bar(page, "Jan 2026: 270").focus()
  await expect(bar(page, "Jan 2026: 270")).toBeFocused()
  await expect(page.getByRole("tooltip")).toHaveText("Jan 2026: 270")

  await page.keyboard.press("Escape")
  await expect(page.getByRole("tooltip")).toHaveCount(0)
})

test("a bar's tooltip goes away when it loses focus", async ({ page }) => {
  await page.goto("/")
  await page.mouse.move(0, 0)
  await bar(page, "Feb 2026: 300").focus()
  await expect(page.getByRole("tooltip")).toHaveText("Feb 2026: 300")
  await region(page).focus()
  await expect(page.getByRole("tooltip")).toHaveCount(0)
})

test("choosing a region shows loading, then that region only, and updates the address", async ({ page }) => {
  await page.goto("/")
  await expect(total(page)).toHaveText("1990")

  await region(page).selectOption({ label: "North" })
  await expect(page.getByText("Loading sales…")).toBeVisible()
  await expect(table(page)).toBeHidden()
  await expect(total(page)).toBeHidden()

  await expect(total(page)).toHaveText("880")
  await expect(page.getByText("Loading sales…")).toBeHidden()
  await expect(page).toHaveURL(/\?region=north&from=2026-01&to=2026-06$/)
  await expect(table(page).getByRole("columnheader")).toHaveText(["Month", "North", "Total"])
  await expect(table(page).getByRole("row").nth(2)).toHaveText(/Feb 2026\s*135\s*135/)
  await expect(bar(page, "Jun 2026: 175")).toBeVisible()
  await expect(lineChart(page)).toHaveAccessibleName(
    "Sales by region. North: Jan 2026 120, Feb 2026 135, Mar 2026 150, Apr 2026 140, May 2026 160, Jun 2026 175.",
  )
})

test("narrowing the month range shows only those months", async ({ page }) => {
  await page.goto("/")
  await region(page).selectOption({ label: "North" })
  await from(page).selectOption({ label: "Feb 2026" })
  await to(page).selectOption({ label: "Apr 2026" })

  await expect(page).toHaveURL(/\?region=north&from=2026-02&to=2026-04$/)
  await expect(total(page)).toHaveText("425")
  await expect(table(page).getByRole("row")).toHaveCount(4)
  await expect(table(page).getByRole("row").nth(1)).toHaveText(/Feb 2026\s*135\s*135/)
  await expect(table(page).getByRole("row").nth(3)).toHaveText(/Apr 2026\s*140\s*140/)
  await expect(bars(page).getByRole("img")).toHaveCount(3)
  await expect(bar(page, "Mar 2026: 150")).toBeVisible()
  await expect(lineChart(page)).toHaveAccessibleName("Sales by region. North: Feb 2026 135, Mar 2026 150, Apr 2026 140.")
})

test("all regions over a short range sum every region", async ({ page }) => {
  await page.goto("/?region=all&from=2026-03&to=2026-04")
  await expect(total(page)).toHaveText("650")
  await expect(table(page).getByRole("row")).toHaveCount(3)
  await expect(lineChart(page)).toHaveAccessibleName(
    "Sales by region. North: Mar 2026 150, Apr 2026 140. South: Mar 2026 110, Apr 2026 105. West: Mar 2026 65, Apr 2026 80.",
  )
})

test("opening an address with a filter shows that filter", async ({ page }) => {
  await page.goto("/?region=south&from=2026-03&to=2026-06")
  await expect(region(page)).toHaveValue("south")
  await expect(from(page)).toHaveValue("2026-03")
  await expect(to(page)).toHaveValue("2026-06")
  await expect(total(page)).toHaveText("465")
  await expect(table(page).getByRole("columnheader")).toHaveText(["Month", "South", "Total"])
  await expect(bars(page).getByRole("img")).toHaveCount(4)
  await expect(bar(page, "May 2026: 120")).toBeVisible()
})

test("unknown address values fall back to the defaults", async ({ page }) => {
  await page.goto("/?region=east&from=2025-12&to=2026-03")
  await expect(region(page)).toHaveValue("all")
  await expect(from(page)).toHaveValue("2026-01")
  await expect(to(page)).toHaveValue("2026-03")
  await expect(total(page)).toHaveText("895")
  await expect(table(page).getByRole("row")).toHaveCount(4)
})

test("Back returns to the previous filter", async ({ page }) => {
  await page.goto("/")
  await expect(total(page)).toHaveText("1990")
  await region(page).selectOption({ label: "West" })
  await expect(total(page)).toHaveText("460")
  await from(page).selectOption({ label: "Feb 2026" })
  await expect(page).toHaveURL(/\?region=west&from=2026-02&to=2026-06$/)
  await expect(total(page)).toHaveText("400")

  await page.goBack()
  await expect(page).toHaveURL(/\?region=west&from=2026-01&to=2026-06$/)
  await expect(from(page)).toHaveValue("2026-01")
  await expect(total(page)).toHaveText("460")

  await page.goBack()
  await expect(page).not.toHaveURL(/\?/)
  await expect(region(page)).toHaveValue("all")
  await expect(total(page)).toHaveText("1990")
})

test("a filter already loaded shows again at once without loading", async ({ page }) => {
  await page.goto("/")
  await expect(total(page)).toHaveText("1990")
  await region(page).selectOption({ label: "North" })
  await expect(total(page)).toHaveText("880")

  await region(page).selectOption({ label: "All regions" })
  await expect(total(page)).toHaveText("1990", { timeout: 150 })
  await expect(page.getByText("Loading sales…")).toBeHidden()
})

test("only the latest filter's numbers are shown after quick changes", async ({ page }) => {
  await page.goto("/")
  await expect(total(page)).toHaveText("1990")
  await region(page).selectOption({ label: "North" })
  await region(page).selectOption({ label: "South" })

  await expect(total(page)).toHaveText("650")
  await expect(table(page).getByRole("columnheader")).toHaveText(["Month", "South", "Total"])
  await page.waitForTimeout(500)
  await expect(total(page)).toHaveText("650")
  await expect(region(page)).toHaveValue("south")
})

test("a backwards range shows an alert and no numbers", async ({ page }) => {
  await page.goto("/")
  await expect(total(page)).toHaveText("1990")
  await from(page).selectOption({ label: "Apr 2026" })
  await to(page).selectOption({ label: "Feb 2026" })

  await expect(page).toHaveURL(/\?region=all&from=2026-04&to=2026-02$/)
  await expect(page.getByRole("alert").filter({ hasText: "The start month is after the end month" })).toBeVisible()
  await expect(table(page)).toBeHidden()
  await expect(total(page)).toBeHidden()
  await expect(lineChart(page)).toBeHidden()
  await expect(page.getByText("Loading sales…")).toBeHidden()

  await to(page).selectOption({ label: "May 2026" })
  await expect(total(page)).toHaveText("690")
  await expect(page.getByRole("alert").filter({ hasText: "The start month is after the end month" })).toHaveCount(0)
})
