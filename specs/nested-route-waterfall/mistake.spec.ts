import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

// Records, inside the page, the first moment each given text appears in the document.
const watchFor = async (page: Page, texts: Record<string, string>) => {
  await page.addInitScript((wanted: Record<string, string>) => {
    const seen: Record<string, number> = {}
    ;(window as unknown as { __seen: Record<string, number> }).__seen = seen
    const check = () => {
      const text = document.body ? document.body.innerText : ""
      for (const [key, needle] of Object.entries(wanted)) {
        if (seen[key] === undefined && text.includes(needle)) seen[key] = performance.now()
      }
    }
    new MutationObserver(check).observe(document, { childList: true, subtree: true, characterData: true })
    document.addEventListener("DOMContentLoaded", check)
  }, texts)
}

const seenTimes = (page: Page) =>
  page.evaluate(() => (window as unknown as { __seen: Record<string, number> }).__seen)

test("opening a page address directly shows the sidebar and the page together", async ({ page }) => {
  await watchFor(page, {
    space: "On-call rota",
    page: "Deploys go out every Tuesday and Thursday after the checks pass.",
  })
  await page.goto("/space/eng/page/deploys")

  const pageArea = page.getByRole("region", { name: "Page" })
  await expect(page.getByRole("navigation", { name: "Space pages" }).getByRole("link", { name: "On-call rota" })).toBeVisible()
  await expect(pageArea).toContainText("Deploys go out every Tuesday and Thursday after the checks pass.")

  const times = await seenTimes(page)
  expect(times.space).toBeDefined()
  expect(times.page).toBeDefined()
  expect(Math.abs(times.page - times.space)).toBeLessThan(150)
})

test("a page address in another space also needs only one round trip", async ({ page }) => {
  await watchFor(page, {
    space: "Brand colours",
    page: "Our primary colour is deep teal; use it sparingly.",
  })
  await page.goto("/space/design/page/brand")

  await expect(page.getByRole("region", { name: "Page" })).toContainText("Our primary colour is deep teal; use it sparingly.")

  const times = await seenTimes(page)
  expect(times.space).toBeDefined()
  expect(times.page).toBeDefined()
  expect(Math.abs(times.page - times.space)).toBeLessThan(150)
})
