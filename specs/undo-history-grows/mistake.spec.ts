import { expect, test } from "../../kit/src/e2e.ts"
import type { CDPSession, Page } from "@playwright/test"

const pad = (page: Page) => page.getByRole("group", { name: "Drawing pad" })

const filled = (page: Page) => page.getByRole("status", { name: "Filled cells" })

const history = (page: Page) => page.getByRole("status", { name: "History" })

// Clicks the cells with the given indexes (page order, 0 to 1023), letting the page settle after each click.
const clickCells = (page: Page, indexes: number[]) =>
  pad(page).evaluate(async (node, list) => {
    const cells = Array.from(node.querySelectorAll<HTMLElement>('button, [role="button"]'))
    for (const index of list) {
      cells[index].click()
      await new Promise((resolve) => setTimeout(resolve, 0))
    }
    await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
  }, indexes)

const usedHeap = async (session: CDPSession) => {
  await session.send("HeapProfiler.collectGarbage")
  await session.send("HeapProfiler.collectGarbage")
  const { usedSize } = await session.send("Runtime.getHeapUsage")
  return usedSize
}

test("2,000 clicks grow the page's heap by less than 2 MB", async ({ page }) => {
  test.setTimeout(180_000)

  await page.goto("/")
  await expect(pad(page).getByRole("button")).toHaveCount(1024)

  const session = await page.context().newCDPSession(page)
  await session.send("HeapProfiler.enable")

  // Warm up: cells 1000 to 1023 clicked twice each, leaving the pad empty after 48 steps.
  const warmup: number[] = []
  for (let index = 1000; index < 1024; index++) warmup.push(index, index)
  await clickCells(page, warmup)
  await expect(history(page)).toHaveText("Step 48 of 48")
  await expect(filled(page)).toHaveText("0")

  const before = await usedHeap(session)

  // 2,000 clicks: cells 0 to 975 are clicked twice (empty again), cells 976 to 1023 once (filled).
  const clicks: number[] = []
  for (let i = 0; i < 2000; i++) clicks.push(i % 1024)
  await clickCells(page, clicks)
  await expect(history(page)).toHaveText("Step 2048 of 2048")
  await expect(filled(page)).toHaveText("48")

  const after = await usedHeap(session)

  expect(after - before).toBeLessThan(2 * 1024 * 1024)

  // The history must still be there: the last click emptied cell 975 (row 31, column 16); Undo fills it again.
  await page.getByRole("button", { name: "Undo", exact: true }).click()
  await expect(history(page)).toHaveText("Step 2047 of 2048")
  await expect(filled(page)).toHaveText("49")
  await expect(pad(page).getByRole("button", { name: "Row 31, column 16", exact: true })).toHaveAttribute("aria-pressed", "true")
})
