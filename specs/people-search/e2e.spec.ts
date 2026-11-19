import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const box = (page: Page) => page.getByRole("searchbox", { name: "Search people" })

const state = (page: Page) => page.getByRole("status", { name: "Search state" })

const results = (page: Page) => page.getByRole("list", { name: "Results" }).getByRole("listitem")

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "People" })).toBeVisible()
})

test("starts empty", async ({ page }) => {
  await expect(state(page)).toHaveText("Type to search")
  await expect(results(page)).toHaveCount(0)
})

test("finds people by part of a name, ignoring case", async ({ page }) => {
  await box(page).fill("ALAN")

  await expect(state(page)).toHaveText('2 found for "ALAN"')
  await expect(results(page)).toHaveText(["Alan Turing", "Alan Kay"])
})

test("says it is searching, then how many it found", async ({ page }) => {
  await box(page).fill("ho")

  await expect(state(page)).toHaveText("Searching")
  await expect(state(page)).toHaveText('1 found for "ho"')
  await expect(results(page)).toHaveText(["Grace Hopper"])
})

test("says when nobody matches, and empties when the field is cleared", async ({ page }) => {
  await box(page).fill("zzz")
  await expect(state(page)).toHaveText('0 found for "zzz"')
  await expect(results(page)).toHaveCount(0)

  await box(page).fill("")
  await expect(state(page)).toHaveText("Type to search")
  await expect(results(page)).toHaveCount(0)
})
