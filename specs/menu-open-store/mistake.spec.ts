import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const heading = (page: Page) => page.getByRole("heading", { level: 1, name: "Documents" })

const menuButton = (page: Page, name: string) =>
  page.getByRole("toolbar", { name: "Main" }).getByRole("button", { name, exact: true })

const saved = (page: Page) =>
  page.evaluate(() =>
    JSON.stringify(
      Object.keys(localStorage)
        .sort()
        .map((key) => [key, localStorage.getItem(key)]),
    ),
  )

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(heading(page)).toBeVisible()
})

test("after a reload no menu is open", async ({ page }) => {
  await menuButton(page, "File").click()
  await page.getByRole("menuitem", { name: "New document", exact: true }).click()
  await expect(page.getByRole("option", { name: "Untitled 1", exact: true })).toBeVisible()

  await menuButton(page, "Edit").click()
  await page.getByRole("menuitem", { name: "Move down", exact: true }).hover()
  await expect(page.getByRole("menu", { name: "Edit", exact: true })).toBeVisible()
  await page.waitForTimeout(300)

  await page.reload()
  await expect(heading(page)).toBeVisible()
  await expect(page.getByRole("option", { name: "Untitled 1", exact: true })).toBeVisible()
  await expect(page.getByRole("menu")).toHaveCount(0)
  await expect(page.getByRole("menuitem")).toHaveCount(0)
  for (const name of ["File", "Edit", "View"]) {
    await expect(menuButton(page, name)).toHaveAttribute("aria-expanded", "false")
  }
})

test("opening a menu and hovering its items saves nothing new on the device", async ({ page }) => {
  await menuButton(page, "File").click()
  await page.getByRole("menuitem", { name: "New document", exact: true }).click()
  await expect(page.getByRole("option", { name: "Untitled 1", exact: true })).toBeVisible()
  await page.waitForTimeout(300)

  const before = await saved(page)

  await menuButton(page, "View").click()
  await page.getByRole("menuitem", { name: "Sort by title", exact: true }).hover()
  await page.keyboard.press("ArrowUp")
  await menuButton(page, "Edit").click()
  await page.getByRole("menuitem", { name: "Move up", exact: true }).hover()
  await expect(page.getByRole("menu", { name: "Edit", exact: true })).toBeVisible()
  await page.waitForTimeout(300)

  expect(await saved(page)).toBe(before)
})
