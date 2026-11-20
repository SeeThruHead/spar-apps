import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const stocks = (page: Page) => page.getByRole("table", { name: "Stocks" })

const updates = (page: Page) => page.getByRole("status", { name: "Updates received" })

const shown = (page: Page) => page.getByRole("status", { name: "Rows shown" })

const updateCount = async (page: Page) => Number((await updates(page).textContent())?.trim())

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("status", { name: "Feed status" })).toHaveText("Live")
  await expect(shown(page)).toHaveText("5000")
  await expect.poll(() => updateCount(page), { timeout: 10_000 }).toBeGreaterThanOrEqual(1)
})

test("one price change touches only a handful of DOM nodes", async ({ page }) => {
  const before = await updateCount(page)

  const churn = await stocks(page).evaluate(
    (table) =>
      new Promise<{ records: number; nodes: number }>((resolve) => {
        let records = 0
        let nodes = 0
        const observer = new MutationObserver((list) => {
          for (const record of list) {
            records += 1
            nodes += record.addedNodes.length + record.removedNodes.length
          }
        })
        observer.observe(table, { subtree: true, childList: true, characterData: true, attributes: true })
        setTimeout(() => {
          for (const record of observer.takeRecords()) {
            records += 1
            nodes += record.addedNodes.length + record.removedNodes.length
          }
          observer.disconnect()
          resolve({ records, nodes })
        }, 1000)
      }),
  )

  const after = await updateCount(page)
  const ticks = after - before + 1

  expect(after).toBeGreaterThan(before)
  expect(churn.records).toBeLessThanOrEqual(20 * ticks)
  expect(churn.nodes).toBeLessThanOrEqual(20 * ticks)
})

test("typing in the filter stays responsive while prices stream in", async ({ page }) => {
  const field = page.getByRole("textbox", { name: "Filter" })
  await field.click()

  const started = Date.now()
  await page.keyboard.type("S4999")
  await expect(field).toHaveValue("S4999")
  await expect(shown(page)).toHaveText("1")
  const elapsed = Date.now() - started

  expect(elapsed).toBeLessThan(1500)

  await field.fill("")
  await expect(shown(page)).toHaveText("5000")

  const worstGap = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let last = performance.now()
        let worst = 0
        const timer = setInterval(() => {
          const now = performance.now()
          worst = Math.max(worst, now - last)
          last = now
        }, 10)
        setTimeout(() => {
          clearInterval(timer)
          resolve(worst)
        }, 2000)
      }),
  )

  expect(worstGap).toBeLessThan(150)
})
