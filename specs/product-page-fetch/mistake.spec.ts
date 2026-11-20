import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

type Timing = { framed: boolean; elapsed: number }

// Measured inside the page: waits until all three loading texts are on screen at once, then
// returns how long it took from that moment until all three answers were shown.
const measure = (page: Page, done: string[]) =>
  page.evaluate(
    (marks: string[]) =>
      new Promise<Timing>((resolve) => {
        const text = () => document.body.textContent ?? ""
        const loading = ["Loading product…", "Loading stock…", "Loading reviews…"]
        const giveUp = performance.now() + 5000
        let start = -1
        let framed = false
        const tick = () => {
          const now = performance.now()
          const body = text()
          if (start < 0 && loading.every((t) => body.includes(t))) {
            start = now
            framed = Array.from(document.querySelectorAll("a")).some((a) => a.textContent?.trim() === "All products")
          }
          if (start >= 0 && marks.every((t) => body.includes(t)) && !loading.some((t) => body.includes(t))) {
            resolve({ framed, elapsed: now - start })
            return
          }
          if (now > giveUp) {
            resolve({ framed, elapsed: start < 0 ? -1 : 99999 })
            return
          }
          setTimeout(tick, 5)
        }
        tick()
      }),
    done,
  )

test("the three loads run side by side and the page frame does not wait for them", async ({ page }) => {
  await page.goto("/products/desk-lamp")

  const timing = await measure(page, ["Price: €49.00", "12 in stock", "Ines: 5 out of 5."])

  expect(timing.elapsed).toBeGreaterThanOrEqual(0)
  expect(timing.framed).toBe(true)
  // Three 300 ms calls in parallel finish about 300 ms after the page appears; one after another
  // they would take 900 ms, and even two in a row 600 ms.
  expect(timing.elapsed).toBeLessThan(450)
})

test("the kettle loads side by side as well", async ({ page }) => {
  await page.goto("/products/kettle")

  const timing = await measure(page, ["Price: €32.50", "Out of stock", "Omar: 4 out of 5."])

  expect(timing.elapsed).toBeGreaterThanOrEqual(0)
  expect(timing.framed).toBe(true)
  expect(timing.elapsed).toBeLessThan(450)
})
