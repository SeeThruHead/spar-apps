import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const sentText = (html: string) =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&hellip;|&#8230;|&#x2026;/gi, "…")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")

const GREETING = /Good (?:morning|afternoon|evening)/
const DATE = /Today is [A-Z][a-z]+, \d{1,2} [A-Z][a-z]+ \d{4}/

// Records every distinct greeting and date line the document shows, from parsing onwards.
const recordTexts = (page: Page) =>
  page.addInitScript(() => {
    const seen = { greetings: [] as string[], dates: [] as string[] }
    ;(window as unknown as { __seen: typeof seen }).__seen = seen
    const snap = () => {
      const h1 = document.querySelector("h1")?.textContent?.trim() ?? ""
      if (/^Good (morning|afternoon|evening)$/.test(h1) && seen.greetings[seen.greetings.length - 1] !== h1) {
        seen.greetings.push(h1)
      }
      const m = (document.body?.innerText ?? "").match(/Today is [A-Z][a-z]+, \d{1,2} [A-Z][a-z]+ \d{4}/)
      if (m && seen.dates[seen.dates.length - 1] !== m[0]) seen.dates.push(m[0])
    }
    new MutationObserver(snap).observe(document, { subtree: true, childList: true, characterData: true })
  })

const checkTakeover = async (page: Page, browserTime: Date) => {
  await page.clock.setFixedTime(browserTime)
  await recordTexts(page)

  const response = await page.goto("/")
  const text = sentText(await response!.text())
  const greeting = text.match(GREETING)![0]
  const date = text.match(DATE)![0]

  await expect(page.getByRole("status", { name: "Open tasks" })).toHaveText("4 open tasks")
  await page.waitForTimeout(300)

  await expect(page.getByRole("heading", { level: 1 })).toHaveText(greeting)
  await expect(page.getByText(date, { exact: true })).toBeVisible()

  const seen = await page.evaluate(() => (window as unknown as { __seen: { greetings: string[]; dates: string[] } }).__seen)
  expect(seen.greetings).toEqual([greeting])
  expect(seen.dates).toEqual([date])
}

test("greeting stays as sent when the browser clock is at another hour", async ({ page, request }) => {
  const serverGreeting = sentText(await (await request.get("/")).text()).match(GREETING)![0]
  const hour = serverGreeting === "Good morning" ? 20 : 8
  await checkTakeover(page, new Date(2030, 0, 15, hour, 0, 0))
})

test("date stays as sent when the browser clock is on another day", async ({ page }) => {
  const now = new Date()
  await checkTakeover(page, new Date(2030, 0, 15, now.getHours(), now.getMinutes(), 0))
})
