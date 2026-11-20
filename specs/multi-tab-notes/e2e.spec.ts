import { expect, test } from "../../kit/src/e2e.ts"
import type { BrowserContext, Page } from "@playwright/test"

const notes = (page: Page) => page.getByRole("list", { name: "Notes" })

const items = (page: Page) => notes(page).getByRole("listitem")

const count = (page: Page) => page.getByRole("status", { name: "Note count" })

const addForm = (page: Page) => page.getByRole("form", { name: "Add note" })

const noteField = (page: Page) => addForm(page).getByRole("textbox", { name: "Note" })

const addButton = (page: Page) => addForm(page).getByRole("button", { name: "Add note" })

const alertSaying = (page: Page, text: string) => page.getByRole("alert").filter({ hasText: text }).first()

const SYNC = { timeout: 1000 }

const open = async (page: Page) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Notes" })).toBeVisible()
}

const addNote = async (page: Page, text: string) => {
  await noteField(page).fill(text)
  await addButton(page).click()
}

const secondTab = async (context: BrowserContext) => {
  const other = await context.newPage()
  await open(other)
  return other
}

test.beforeEach(async ({ page }) => {
  await open(page)
})

test("shows the two starting notes in order", async ({ page }) => {
  await expect(count(page)).toHaveText("2")
  await expect(items(page)).toHaveCount(2)
  await expect(items(page).nth(0)).toContainText("Buy milk")
  await expect(items(page).nth(1)).toContainText("Call the dentist")
  await expect(page.getByRole("button", { name: "Delete Buy milk" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Delete Call the dentist" })).toBeVisible()
  await expect(page.getByText("No notes yet.")).toBeHidden()
})

test("adds a trimmed note as the last item and empties the field", async ({ page }) => {
  await addNote(page, "  Water plants  ")

  await expect(count(page)).toHaveText("3")
  await expect(items(page)).toHaveCount(3)
  await expect(items(page).nth(2)).toContainText("Water plants")
  await expect(page.getByRole("button", { name: "Delete Water plants", exact: true })).toBeVisible()
  await expect(noteField(page)).toHaveValue("")
})

test("refuses an empty or blank note", async ({ page }) => {
  await addButton(page).click()
  await expect(alertSaying(page, "Note cannot be empty")).toBeVisible()

  await addNote(page, "    ")
  await expect(alertSaying(page, "Note cannot be empty")).toBeVisible()
  await expect(count(page)).toHaveText("2")
})

test("allows exactly 80 characters and refuses 81", async ({ page }) => {
  await addNote(page, "b".repeat(81))
  await expect(alertSaying(page, "Note must be 80 characters or fewer")).toBeVisible()
  await expect(count(page)).toHaveText("2")

  await addNote(page, "a".repeat(80))
  await expect(count(page)).toHaveText("3")
  await expect(items(page).nth(2)).toContainText("a".repeat(80))
  await expect(page.getByRole("alert").filter({ hasText: "Note must be 80 characters or fewer" })).toHaveCount(0)
})

test("refuses a note already on the list", async ({ page }) => {
  await addNote(page, " Buy milk ")

  await expect(alertSaying(page, "That note is already on the list")).toBeVisible()
  await expect(count(page)).toHaveText("2")
})

test("a valid add removes the alert", async ({ page }) => {
  await addButton(page).click()
  await expect(alertSaying(page, "Note cannot be empty")).toBeVisible()

  await addNote(page, "Pay rent")
  await expect(count(page)).toHaveText("3")
  await expect(page.getByRole("alert").filter({ hasText: "Note cannot be empty" })).toHaveCount(0)
})

test("deletes a note at once and shows the empty text when none are left", async ({ page }) => {
  await page.getByRole("button", { name: "Delete Buy milk" }).click()
  await expect(count(page)).toHaveText("1")
  await expect(notes(page)).not.toContainText("Buy milk")

  await page.getByRole("button", { name: "Delete Call the dentist" }).click()
  await expect(count(page)).toHaveText("0")
  await expect(items(page)).toHaveCount(0)
  await expect(page.getByText("No notes yet.")).toBeVisible()
})

test("notes survive a reload", async ({ page }) => {
  await addNote(page, "Pay rent")
  await page.getByRole("button", { name: "Delete Buy milk" }).click()
  await expect(count(page)).toHaveText("2")

  await page.reload()
  await expect(count(page)).toHaveText("2")
  await expect(items(page).nth(0)).toContainText("Call the dentist")
  await expect(items(page).nth(1)).toContainText("Pay rent")
})

test("an emptied list stays empty after a reload", async ({ page }) => {
  await page.getByRole("button", { name: "Delete Buy milk" }).click()
  await page.getByRole("button", { name: "Delete Call the dentist" }).click()
  await expect(count(page)).toHaveText("0")

  await page.reload()
  await expect(page.getByRole("heading", { level: 1, name: "Notes" })).toBeVisible()
  await expect(count(page)).toHaveText("0")
  await expect(page.getByText("No notes yet.")).toBeVisible()
})

test("notes survive closing the page and opening it again", async ({ page, context }) => {
  await addNote(page, "Pay rent")
  await expect(count(page)).toHaveText("3")
  await page.close()

  const again = await secondTab(context)
  await expect(count(again)).toHaveText("3")
  await expect(items(again).nth(2)).toContainText("Pay rent")
})

test("a note added in one tab shows in another within a second", async ({ page, context }) => {
  const other = await secondTab(context)
  await expect(count(other)).toHaveText("2")

  await addNote(page, "Pay rent")

  await expect(count(other)).toHaveText("3", SYNC)
  await expect(items(other).nth(2)).toContainText("Pay rent", SYNC)
})

test("a note deleted in one tab disappears from another within a second", async ({ page, context }) => {
  const other = await secondTab(context)
  await expect(count(other)).toHaveText("2")

  await other.getByRole("button", { name: "Delete Call the dentist" }).click()

  await expect(count(page)).toHaveText("1", SYNC)
  await expect(notes(page)).not.toContainText("Call the dentist", SYNC)
})

test("a tab opened later shows the current list", async ({ page, context }) => {
  await addNote(page, "Pay rent")
  await page.getByRole("button", { name: "Delete Buy milk" }).click()
  await expect(count(page)).toHaveText("2")

  const other = await secondTab(context)
  await expect(count(other)).toHaveText("2")
  await expect(items(other).nth(0)).toContainText("Call the dentist")
  await expect(items(other).nth(1)).toContainText("Pay rent")
})

test("two tabs adding different notes at once both keep their note", async ({ page, context }) => {
  const other = await secondTab(context)

  await noteField(page).fill("Pay rent")
  await noteField(other).fill("Feed the cat")
  await Promise.all([addButton(page).click(), addButton(other).click()])

  for (const tab of [page, other]) {
    await expect(count(tab)).toHaveText("4", SYNC)
    await expect(items(tab).nth(0)).toContainText("Buy milk")
    await expect(items(tab).nth(1)).toContainText("Call the dentist")
    await expect(notes(tab)).toContainText("Pay rent")
    await expect(notes(tab)).toContainText("Feed the cat")
  }

  const order = await items(page).allTextContents()
  await expect(items(other)).toHaveText(order)

  await page.reload()
  await expect(count(page)).toHaveText("4")
})

test("two tabs adding the same text at once keep it only once", async ({ page, context }) => {
  const other = await secondTab(context)

  await noteField(page).fill("Pay rent")
  await noteField(other).fill("Pay rent")
  await Promise.all([addButton(page).click(), addButton(other).click()])

  await page.waitForTimeout(1000)
  for (const tab of [page, other]) {
    await expect(count(tab)).toHaveText("3")
    await expect(tab.getByRole("button", { name: "Delete Pay rent", exact: true })).toHaveCount(1)
  }
})

test("adding in one tab while deleting in another keeps both changes", async ({ page, context }) => {
  const other = await secondTab(context)

  await noteField(page).fill("Pay rent")
  await Promise.all([
    addButton(page).click(),
    other.getByRole("button", { name: "Delete Buy milk" }).click(),
  ])

  for (const tab of [page, other]) {
    await expect(count(tab)).toHaveText("2", SYNC)
    await expect(notes(tab)).toContainText("Pay rent")
    await expect(notes(tab)).toContainText("Call the dentist")
    await expect(notes(tab)).not.toContainText("Buy milk")
  }

  await page.reload()
  await expect(count(page)).toHaveText("2")
  await expect(notes(page)).not.toContainText("Buy milk")
})
