import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const pad = (page: Page) => page.getByRole("group", { name: "Drawing pad" })

const cell = (page: Page, row: number, column: number) =>
  pad(page).getByRole("button", { name: `Row ${row}, column ${column}`, exact: true })

const filled = (page: Page) => page.getByRole("status", { name: "Filled cells" })

const history = (page: Page) => page.getByRole("status", { name: "History" })

const undo = (page: Page) => page.getByRole("button", { name: "Undo", exact: true })

const redo = (page: Page) => page.getByRole("button", { name: "Redo", exact: true })

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Drawing pad" })).toBeVisible()
})

test("starts with 1024 empty cells and nothing to undo or redo", async ({ page }) => {
  await expect(pad(page).getByRole("button")).toHaveCount(1024)
  await expect(pad(page).getByRole("button", { pressed: true })).toHaveCount(0)
  await expect(cell(page, 1, 1)).toHaveAttribute("aria-pressed", "false")
  await expect(cell(page, 32, 32)).toHaveAttribute("aria-pressed", "false")
  await expect(filled(page)).toHaveText("0")
  await expect(history(page)).toHaveText("Step 0 of 0")
  await expect(undo(page)).toBeDisabled()
  await expect(redo(page)).toBeDisabled()
})

test("cells come row by row in the page's order", async ({ page }) => {
  const buttons = pad(page).getByRole("button")

  await expect(buttons.nth(0)).toHaveAccessibleName("Row 1, column 1")
  await expect(buttons.nth(31)).toHaveAccessibleName("Row 1, column 32")
  await expect(buttons.nth(32)).toHaveAccessibleName("Row 2, column 1")
  await expect(buttons.nth(1023)).toHaveAccessibleName("Row 32, column 32")
})

test("clicking a cell toggles it and counts as a step", async ({ page }) => {
  await cell(page, 1, 1).click()

  await expect(cell(page, 1, 1)).toHaveAttribute("aria-pressed", "true")
  await expect(filled(page)).toHaveText("1")
  await expect(history(page)).toHaveText("Step 1 of 1")
  await expect(undo(page)).toBeEnabled()
  await expect(redo(page)).toBeDisabled()

  await cell(page, 1, 1).click()

  await expect(cell(page, 1, 1)).toHaveAttribute("aria-pressed", "false")
  await expect(filled(page)).toHaveText("0")
  await expect(history(page)).toHaveText("Step 2 of 2")
})

test("Undo and Redo step back and forward", async ({ page }) => {
  await cell(page, 1, 1).click()
  await cell(page, 2, 2).click()
  await cell(page, 32, 32).click()

  await expect(filled(page)).toHaveText("3")
  await expect(history(page)).toHaveText("Step 3 of 3")

  await undo(page).click()

  await expect(cell(page, 32, 32)).toHaveAttribute("aria-pressed", "false")
  await expect(cell(page, 2, 2)).toHaveAttribute("aria-pressed", "true")
  await expect(filled(page)).toHaveText("2")
  await expect(history(page)).toHaveText("Step 2 of 3")
  await expect(redo(page)).toBeEnabled()

  await undo(page).click()
  await undo(page).click()

  await expect(filled(page)).toHaveText("0")
  await expect(history(page)).toHaveText("Step 0 of 3")
  await expect(undo(page)).toBeDisabled()
  await expect(redo(page)).toBeEnabled()

  await redo(page).click()

  await expect(cell(page, 1, 1)).toHaveAttribute("aria-pressed", "true")
  await expect(cell(page, 2, 2)).toHaveAttribute("aria-pressed", "false")
  await expect(filled(page)).toHaveText("1")
  await expect(history(page)).toHaveText("Step 1 of 3")

  await redo(page).click()
  await redo(page).click()

  await expect(cell(page, 32, 32)).toHaveAttribute("aria-pressed", "true")
  await expect(filled(page)).toHaveText("3")
  await expect(history(page)).toHaveText("Step 3 of 3")
  await expect(redo(page)).toBeDisabled()
  await expect(undo(page)).toBeEnabled()
})

test("Undo brings back a cell that was emptied", async ({ page }) => {
  await cell(page, 5, 7).click()
  await cell(page, 5, 7).click()

  await expect(cell(page, 5, 7)).toHaveAttribute("aria-pressed", "false")

  await undo(page).click()

  await expect(cell(page, 5, 7)).toHaveAttribute("aria-pressed", "true")
  await expect(filled(page)).toHaveText("1")
  await expect(history(page)).toHaveText("Step 1 of 2")
})

test("a click after Undo drops the steps that could have been redone", async ({ page }) => {
  await cell(page, 1, 1).click()
  await cell(page, 1, 2).click()
  await cell(page, 1, 3).click()
  await undo(page).click()
  await undo(page).click()

  await expect(history(page)).toHaveText("Step 1 of 3")

  await cell(page, 10, 10).click()

  await expect(history(page)).toHaveText("Step 2 of 2")
  await expect(redo(page)).toBeDisabled()
  await expect(filled(page)).toHaveText("2")
  await expect(cell(page, 1, 1)).toHaveAttribute("aria-pressed", "true")
  await expect(cell(page, 1, 2)).toHaveAttribute("aria-pressed", "false")
  await expect(cell(page, 1, 3)).toHaveAttribute("aria-pressed", "false")
  await expect(cell(page, 10, 10)).toHaveAttribute("aria-pressed", "true")

  await undo(page).click()

  await expect(cell(page, 10, 10)).toHaveAttribute("aria-pressed", "false")
  await expect(filled(page)).toHaveText("1")
  await expect(history(page)).toHaveText("Step 1 of 2")
})

test("every click can be undone back to the starting picture", async ({ page }) => {
  test.setTimeout(60_000)

  // 40 distinct cells: all of row 1, then row 2 columns 1 to 8
  const cells: Array<[number, number]> = []
  for (let column = 1; column <= 32; column++) cells.push([1, column])
  for (let column = 1; column <= 8; column++) cells.push([2, column])

  for (const [row, column] of cells) await cell(page, row, column).click()

  await expect(filled(page)).toHaveText("40")
  await expect(history(page)).toHaveText("Step 40 of 40")

  for (let i = 0; i < 40; i++) await undo(page).click()

  await expect(filled(page)).toHaveText("0")
  await expect(history(page)).toHaveText("Step 0 of 40")
  await expect(undo(page)).toBeDisabled()
  await expect(pad(page).getByRole("button", { pressed: true })).toHaveCount(0)

  for (let i = 0; i < 40; i++) await redo(page).click()

  await expect(filled(page)).toHaveText("40")
  await expect(history(page)).toHaveText("Step 40 of 40")
  await expect(cell(page, 2, 8)).toHaveAttribute("aria-pressed", "true")
  await expect(cell(page, 2, 9)).toHaveAttribute("aria-pressed", "false")
})
