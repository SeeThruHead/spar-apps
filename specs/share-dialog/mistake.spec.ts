import { expect, test } from "../../kit/src/e2e.ts"
import type { Locator } from "@playwright/test"

const focusInside = (dialog: Locator) => dialog.evaluate((node) => node.contains(document.activeElement))

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Quarterly plan" })).toBeVisible()
})

test("the share panel is a named dialog that holds focus, closes on Escape and returns focus", async ({ page }) => {
  const share = page.getByRole("button", { name: "Share", exact: true })

  await share.click()

  const dialog = page.getByRole("dialog", { name: /Share Quarterly plan/ })

  await expect(dialog).toBeVisible()
  await expect.poll(() => focusInside(dialog)).toBe(true)

  for (let i = 0; i < 8; i++) {
    await page.keyboard.press("Tab")
    expect(await focusInside(dialog)).toBe(true)
  }
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press("Shift+Tab")
    expect(await focusInside(dialog)).toBe(true)
  }

  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
  await expect(share).toBeFocused()
})

test("the page behind the open share panel cannot be clicked", async ({ page }) => {
  const star = page.getByRole("button", { name: "Star", exact: true })
  const box = await star.boundingBox()

  expect(box).not.toBeNull()
  await page.getByRole("button", { name: "Share", exact: true }).click()
  await expect(page.getByRole("heading", { level: 2, name: "Share Quarterly plan" })).toBeVisible()

  await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2)
  await expect(star).toHaveAttribute("aria-pressed", "false")
})
