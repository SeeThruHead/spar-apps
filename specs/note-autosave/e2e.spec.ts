import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const note = (page: Page) => page.getByRole("textbox", { name: "Note text" })

const saveState = (page: Page) => page.getByRole("status", { name: "Save state" })

const serverCopy = (page: Page) => page.getByRole("region", { name: "Server copy" })

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Note" })).toBeVisible()
})

test("starts with nothing to save", async ({ page }) => {
  await expect(note(page)).toHaveValue("")
  await expect(saveState(page)).toHaveText("Nothing to save")
  await expect(page.getByRole("status", { name: "Server version" })).toHaveText("0")
})

test("saves by itself after a pause in typing", async ({ page }) => {
  await note(page).fill("Hello")

  await expect(saveState(page)).toHaveText("Unsaved changes")
  await expect(saveState(page)).toHaveText("Saving")
  await expect(saveState(page)).toHaveText("Saved, version 1")
  await expect(serverCopy(page).getByRole("paragraph").filter({ hasText: "Hello" }).first()).toHaveText("Hello")
  await expect(page.getByRole("status", { name: "Server version" })).toHaveText("1")
  await expect(note(page)).toHaveValue("Hello")
})

test("a second pause saves a second version", async ({ page }) => {
  await note(page).fill("Hello")
  await expect(saveState(page)).toHaveText("Saved, version 1")
  await note(page).fill("Hello again")

  await expect(saveState(page)).toHaveText("Saved, version 2")
  await expect(serverCopy(page).getByRole("paragraph").filter({ hasText: "Hello again" }).first()).toHaveText("Hello again")
})
