import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const calls = (page: Page) => page.getByRole("status", { name: "Server calls" })

const heading = (page: Page) => page.getByRole("heading", { level: 1, name: "People" })

const nameButton = (page: Page, name: string) =>
  page.getByRole("list", { name: "People" }).getByRole("button", { name, exact: true })

const card = (page: Page, name: string) => page.getByRole("dialog", { name: `${name} card`, exact: true })

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(heading(page)).toBeVisible()
  await expect(calls(page)).toHaveText("0")
})

test("moving over the same name five times makes one server call", async ({ page }) => {
  for (let i = 0; i < 5; i++) {
    await nameButton(page, "Grace Abbott").hover()
    await expect(card(page, "Grace Abbott")).toContainText("Office: Room 108")
    await heading(page).hover()
    await expect(page.getByRole("dialog")).toHaveCount(0)
  }

  await expect(calls(page)).toHaveText("1")
})

test("moving over the same name five times quickly makes one server call", async ({ page }) => {
  for (let i = 0; i < 5; i++) {
    await nameButton(page, "Hedy Abbott").hover()
    await heading(page).hover()
  }

  await nameButton(page, "Hedy Abbott").hover()
  await expect(card(page, "Hedy Abbott")).toContainText("Office: Room 109")
  await page.waitForTimeout(400)
  await expect(calls(page)).toHaveText("1")
})
