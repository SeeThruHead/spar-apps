import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

const greetingFor = (d: Date) => {
  const h = d.getHours()
  if (h >= 5 && h <= 11) return "Good morning"
  if (h >= 12 && h <= 17) return "Good afternoon"
  return "Good evening"
}

const dateFor = (d: Date) => `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`

// Visible text of an HTML document as sent: scripts, styles, comments and tags removed.
const sentText = (html: string) =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&hellip;|&#8230;|&#x2026;/gi, "…")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/\s+/g, " ")

const status = (page: Page) => page.getByRole("status", { name: "Open tasks" })

const refresh = (page: Page) => page.getByRole("button", { name: "Refresh count" })

const newest = (page: Page) => page.getByRole("list", { name: "Newest tasks" })

const NEWEST = [
  "Plan team offsite (open)",
  "Review Q1 budget (done)",
  "Write release notes (done)",
  "Update privacy policy (open)",
  "Fix login timeout (open)",
]

test("greets by the hour and shows today's date", async ({ page }) => {
  const before = new Date()
  await page.goto("/")
  const after = new Date()

  await expect(page).toHaveTitle("Dashboard")
  const heading = page.getByRole("heading", { level: 1 })
  await expect(heading).toHaveText(/^(Good morning|Good afternoon|Good evening)$/)
  expect([greetingFor(before), greetingFor(after)]).toContain((await heading.textContent())!.trim())

  const dateLine = page.getByText(/^Today is [A-Z][a-z]+, \d{1,2} [A-Z][a-z]+ \d{4}$/)
  await expect(dateLine).toBeVisible()
  expect([`Today is ${dateFor(before)}`, `Today is ${dateFor(after)}`]).toContain((await dateLine.textContent())!.trim())
})

test("lists the five newest tasks, newest first", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 2, name: "Newest tasks" })).toBeVisible()
  await expect(newest(page).getByRole("listitem")).toHaveCount(5)
  await expect(newest(page).getByRole("listitem")).toHaveText(NEWEST)
  await expect(newest(page)).not.toContainText("Renew domain")
  await expect(newest(page)).not.toContainText("Archive old tickets")
  await expect(newest(page)).not.toContainText("Order new laptops")
})

test("the page as sent already holds greeting, date, list and the counting status", async ({ page }) => {
  const response = await page.goto("/")
  const text = sentText(await response!.text())

  expect(text).toMatch(/Good (morning|afternoon|evening)/)
  expect(text).toMatch(/Today is [A-Z][a-z]+, \d{1,2} [A-Z][a-z]+ \d{4}/)
  for (const item of NEWEST) expect(text).toContain(item)
  expect(text).toContain("Counting open tasks…")
  expect(text).not.toContain("4 open tasks")
})

test("counts the open tasks once the page runs in the browser", async ({ page }) => {
  await page.goto("/")
  await expect(status(page)).toHaveText("4 open tasks")
  await expect(refresh(page)).toBeEnabled()
})

test("refreshing shows the counting state, then the count again", async ({ page }) => {
  await page.goto("/")
  await expect(status(page)).toHaveText("4 open tasks")
  const greeting = await page.getByRole("heading", { level: 1 }).textContent()

  await refresh(page).click()
  await expect(status(page)).toHaveText("Counting open tasks…")
  await expect(refresh(page)).toBeDisabled()

  await expect(status(page)).toHaveText("4 open tasks")
  await expect(refresh(page)).toBeEnabled()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(greeting!.trim())
  await expect(newest(page).getByRole("listitem")).toHaveText(NEWEST)
})
