import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const headings = (page: Page) => page.getByRole("main").getByRole("heading", { level: 2 })

const outline = (page: Page) => page.getByRole("navigation", { name: "Outline" }).getByRole("button")

const count = (page: Page) => page.getByRole("status", { name: "Section count" })

const addForm = (page: Page) => page.getByRole("form", { name: "Add section" })

const editForm = (page: Page) => page.getByRole("form", { name: "Edit section" })

const undo = (page: Page) => page.getByRole("button", { name: "Undo", exact: true })

const redo = (page: Page) => page.getByRole("button", { name: "Redo", exact: true })

const expectOrder = async (page: Page, order: string[]) => {
  await expect(headings(page)).toHaveText(order)
  await expect(outline(page)).toHaveText(order)
  await expect(count(page)).toHaveText(String(order.length))
}

const START = ["Introduction", "Planting", "Watering"]

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Document" })).toBeVisible()
})

test("shows the three starting sections, outline and disabled history buttons", async ({ page }) => {
  await expectOrder(page, START)
  await expect(page.getByRole("region", { name: "Introduction" })).toContainText(
    "This document describes the garden project.",
  )
  await expect(page.getByRole("region", { name: "Planting" })).toContainText("Tomatoes go in the south bed in May.")
  await expect(page.getByRole("region", { name: "Watering" })).toContainText("Water the beds every second morning.")
  await expect(page.getByRole("navigation", { name: "Outline" }).getByRole("listitem")).toHaveCount(3)
  await expect(undo(page)).toBeDisabled()
  await expect(redo(page)).toBeDisabled()
  await expect(page.getByRole("button", { name: "Move Introduction up" })).toBeDisabled()
  await expect(page.getByRole("button", { name: "Move Introduction down" })).toBeEnabled()
  await expect(page.getByRole("button", { name: "Move Watering down" })).toBeDisabled()
  await expect(page.getByRole("button", { name: "Move Watering up" })).toBeEnabled()
})

test("adds a section at the end, resets the form, and undo/redo step over it", async ({ page }) => {
  await addForm(page).getByRole("textbox", { name: "Heading" }).fill("  Harvest  ")
  await addForm(page).getByRole("textbox", { name: "Body" }).fill("Pick tomatoes when red.")
  await addForm(page).getByRole("button", { name: "Add section" }).click()

  await expectOrder(page, [...START, "Harvest"])
  await expect(page.getByRole("region", { name: "Harvest" })).toContainText("Pick tomatoes when red.")
  await expect(addForm(page).getByRole("textbox", { name: "Heading" })).toHaveValue("")
  await expect(addForm(page).getByRole("textbox", { name: "Body" })).toHaveValue("")
  await expect(page.getByRole("button", { name: "Move Watering down" })).toBeEnabled()
  await expect(page.getByRole("button", { name: "Move Harvest down" })).toBeDisabled()
  await expect(undo(page)).toBeEnabled()
  await expect(redo(page)).toBeDisabled()

  await undo(page).click()
  await expectOrder(page, START)
  await expect(undo(page)).toBeDisabled()
  await expect(redo(page)).toBeEnabled()

  await redo(page).click()
  await expectOrder(page, [...START, "Harvest"])
  await expect(redo(page)).toBeDisabled()
})

test("refuses an empty or duplicate heading without making a change", async ({ page }) => {
  await addForm(page).getByRole("textbox", { name: "Heading" }).fill("   ")
  await addForm(page).getByRole("textbox", { name: "Body" }).fill("Some text")
  await addForm(page).getByRole("button", { name: "Add section" }).click()

  await expect(addForm(page).getByRole("alert").filter({ hasText: "Heading is required" }).first()).toBeVisible()
  await expectOrder(page, START)
  await expect(undo(page)).toBeDisabled()

  await addForm(page).getByRole("textbox", { name: "Heading" }).fill("planting")
  await addForm(page).getByRole("button", { name: "Add section" }).click()

  await expect(
    addForm(page).getByRole("alert").filter({ hasText: "Another section already has that heading" }).first(),
  ).toBeVisible()
  await expectOrder(page, START)
  await expect(undo(page)).toBeDisabled()

  await addForm(page).getByRole("textbox", { name: "Heading" }).fill("Pests")
  await addForm(page).getByRole("button", { name: "Add section" }).click()
  await expectOrder(page, [...START, "Pests"])
  await expect(addForm(page).getByRole("alert")).toHaveCount(0)
})

test("edits a section in place as one undoable change, moving focus in and back", async ({ page }) => {
  await page.getByRole("button", { name: "Edit Planting" }).click()

  const form = editForm(page)

  await expect(form).toBeVisible()
  await expect(form.getByRole("textbox", { name: "Heading" })).toBeFocused()
  await expect(form.getByRole("textbox", { name: "Heading" })).toHaveValue("Planting")
  await expect(form.getByRole("textbox", { name: "Body" })).toHaveValue("Tomatoes go in the south bed in May.")
  await expect(page.getByRole("region", { name: "Planting" }).getByRole("form", { name: "Edit section" })).toBeVisible()

  await form.getByRole("textbox", { name: "Heading" }).fill("Sowing")
  await form.getByRole("textbox", { name: "Body" }).fill("Sow beans in April.")
  await form.getByRole("button", { name: "Save" }).click()

  await expect(form).toBeHidden()
  await expectOrder(page, ["Introduction", "Sowing", "Watering"])
  await expect(page.getByRole("region", { name: "Sowing" })).toContainText("Sow beans in April.")
  await expect(page.getByRole("button", { name: "Edit Sowing" })).toBeFocused()

  await undo(page).click()
  await expectOrder(page, START)
  await expect(page.getByRole("region", { name: "Planting" })).toContainText("Tomatoes go in the south bed in May.")
  await expect(undo(page)).toBeDisabled()

  await redo(page).click()
  await expectOrder(page, ["Introduction", "Sowing", "Watering"])
  await expect(page.getByRole("region", { name: "Sowing" })).toContainText("Sow beans in April.")
})

test("cancel and an unchanged save make no change; a duplicate edit is refused", async ({ page }) => {
  await page.getByRole("button", { name: "Edit Watering" }).click()
  await editForm(page).getByRole("textbox", { name: "Heading" }).fill("Something else")
  await editForm(page).getByRole("button", { name: "Cancel" }).click()

  await expect(editForm(page)).toBeHidden()
  await expectOrder(page, START)
  await expect(page.getByRole("button", { name: "Edit Watering" })).toBeFocused()
  await expect(undo(page)).toBeDisabled()

  await page.getByRole("button", { name: "Edit Watering" }).click()
  await editForm(page).getByRole("button", { name: "Save" }).click()
  await expect(editForm(page)).toBeHidden()
  await expect(page.getByRole("button", { name: "Edit Watering" })).toBeFocused()
  await expect(undo(page)).toBeDisabled()

  await page.getByRole("button", { name: "Edit Watering" }).click()
  await editForm(page).getByRole("textbox", { name: "Heading" }).fill("INTRODUCTION")
  await editForm(page).getByRole("button", { name: "Save" }).click()

  await expect(
    editForm(page).getByRole("alert").filter({ hasText: "Another section already has that heading" }).first(),
  ).toBeVisible()
  await editForm(page).getByRole("textbox", { name: "Heading" }).fill("")
  await editForm(page).getByRole("button", { name: "Save" }).click()
  await expect(editForm(page).getByRole("alert").filter({ hasText: "Heading is required" }).first()).toBeVisible()
  await editForm(page).getByRole("button", { name: "Cancel" }).click()
  await expectOrder(page, START)
  await expect(undo(page)).toBeDisabled()
})

test("an edit may keep its own heading in another case", async ({ page }) => {
  await page.getByRole("button", { name: "Edit Watering" }).click()
  await editForm(page).getByRole("textbox", { name: "Heading" }).fill("WATERING")
  await editForm(page).getByRole("button", { name: "Save" }).click()

  await expect(editForm(page)).toBeHidden()
  await expectOrder(page, ["Introduction", "Planting", "WATERING"])
  await expect(undo(page)).toBeEnabled()
})

test("only one edit form is open at a time", async ({ page }) => {
  await page.getByRole("button", { name: "Edit Introduction" }).click()
  await editForm(page).getByRole("textbox", { name: "Heading" }).fill("Unsaved")
  await page.getByRole("button", { name: "Edit Watering" }).click()

  await expect(editForm(page)).toHaveCount(1)
  await expect(editForm(page).getByRole("textbox", { name: "Heading" })).toHaveValue("Watering")
  await expect(page.getByRole("region", { name: "Introduction" }).getByRole("heading", { level: 2 })).toHaveText(
    "Introduction",
  )
  await expect(undo(page)).toBeDisabled()
})

test("moves sections and steps back and forth through every move", async ({ page }) => {
  await page.getByRole("button", { name: "Move Watering up" }).click()
  await expectOrder(page, ["Introduction", "Watering", "Planting"])
  await expect(page.getByRole("button", { name: "Move Planting down" })).toBeDisabled()

  await page.getByRole("button", { name: "Move Introduction down" }).click()
  await expectOrder(page, ["Watering", "Introduction", "Planting"])
  await expect(page.getByRole("button", { name: "Move Watering up" })).toBeDisabled()

  await undo(page).click()
  await expectOrder(page, ["Introduction", "Watering", "Planting"])
  await undo(page).click()
  await expectOrder(page, START)
  await expect(undo(page)).toBeDisabled()
  await expect(redo(page)).toBeEnabled()

  await redo(page).click()
  await expectOrder(page, ["Introduction", "Watering", "Planting"])
  await redo(page).click()
  await expectOrder(page, ["Watering", "Introduction", "Planting"])
  await expect(redo(page)).toBeDisabled()
  await expect(undo(page)).toBeEnabled()
})

test("deletes at once, undo restores in place, and a new change clears redo", async ({ page }) => {
  await page.getByRole("button", { name: "Delete Planting" }).click()
  await expectOrder(page, ["Introduction", "Watering"])

  await undo(page).click()
  await expectOrder(page, START)
  await expect(page.getByRole("region", { name: "Planting" })).toContainText("Tomatoes go in the south bed in May.")
  await expect(redo(page)).toBeEnabled()

  await page.getByRole("button", { name: "Move Watering up" }).click()
  await expectOrder(page, ["Introduction", "Watering", "Planting"])
  await expect(redo(page)).toBeDisabled()

  await undo(page).click()
  await expectOrder(page, START)
  await expect(undo(page)).toBeDisabled()
})

test("undo closes an open edit form without saving it", async ({ page }) => {
  await page.getByRole("button", { name: "Delete Introduction" }).click()
  await page.getByRole("button", { name: "Edit Planting" }).click()
  await editForm(page).getByRole("textbox", { name: "Heading" }).fill("Unsaved")

  await undo(page).click()

  await expect(editForm(page)).toHaveCount(0)
  await expectOrder(page, START)
})

test("choosing a heading in the outline focuses that section", async ({ page }) => {
  await page.getByRole("navigation", { name: "Outline" }).getByRole("button", { name: "Watering" }).click()
  await expect(page.getByRole("region", { name: "Watering" })).toBeFocused()

  await page.getByRole("navigation", { name: "Outline" }).getByRole("button", { name: "Introduction" }).click()
  await expect(page.getByRole("region", { name: "Introduction" })).toBeFocused()
})

test("the document survives a reload but the history does not", async ({ page }) => {
  await page.getByRole("button", { name: "Delete Introduction" }).click()
  await page.getByRole("button", { name: "Edit Watering" }).click()
  await editForm(page).getByRole("textbox", { name: "Body" }).fill("Water only when dry.")
  await editForm(page).getByRole("button", { name: "Save" }).click()
  await page.getByRole("button", { name: "Move Watering up" }).click()
  await expectOrder(page, ["Watering", "Planting"])

  await page.reload()

  await expectOrder(page, ["Watering", "Planting"])
  await expect(page.getByRole("region", { name: "Watering" })).toContainText("Water only when dry.")
  await expect(undo(page)).toBeDisabled()
  await expect(redo(page)).toBeDisabled()
})

test("an undo is also kept on the device", async ({ page }) => {
  await addForm(page).getByRole("textbox", { name: "Heading" }).fill("Harvest")
  await addForm(page).getByRole("button", { name: "Add section" }).click()
  await page.getByRole("button", { name: "Delete Planting" }).click()
  await expectOrder(page, ["Introduction", "Watering", "Harvest"])

  await undo(page).click()
  await expectOrder(page, [...START, "Harvest"])

  await page.reload()

  await expectOrder(page, [...START, "Harvest"])
})
