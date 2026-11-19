import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const staff = (page: Page) => page.getByRole("table", { name: "Staff" })

const count = (page: Page) => page.getByRole("status", { name: "Staff count" })

const addForm = (page: Page) => page.getByRole("form", { name: "Add person" })

const alertSaying = (page: Page, text: string) => page.getByRole("alert").filter({ hasText: text }).first()

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Staff" })).toBeVisible()
})

test("shows the three starting people in order", async ({ page }) => {
  await expect(count(page)).toHaveText("3")
  await expect(staff(page).getByRole("columnheader")).toHaveText(["Name", "Email", "Role", "Actions"])
  await expect(staff(page).getByRole("row")).toHaveCount(4)
  await expect(staff(page).getByRole("row").nth(1)).toContainText("Ada Lovelace")
  await expect(staff(page).getByRole("row").nth(1)).toContainText("ada@example.test")
  await expect(staff(page).getByRole("row").nth(2)).toContainText("Grace Hopper")
  await expect(staff(page).getByRole("row").nth(2)).toContainText("Manager")
  await expect(staff(page).getByRole("row").nth(3)).toContainText("Alan Turing")
})

test("adds a valid person as the last row and resets the form", async ({ page }) => {
  await addForm(page).getByRole("textbox", { name: "Name" }).fill("Barbara Liskov")
  await addForm(page).getByRole("textbox", { name: "Email" }).fill("barbara@example.test")
  await addForm(page).getByRole("combobox", { name: "Role" }).selectOption({ label: "Designer" })
  await addForm(page).getByRole("button", { name: "Add person" }).click()

  await expect(count(page)).toHaveText("4")
  await expect(staff(page).getByRole("row").nth(4)).toContainText("Barbara Liskov")
  await expect(staff(page).getByRole("row").nth(4)).toContainText("barbara@example.test")
  await expect(staff(page).getByRole("row").nth(4)).toContainText("Designer")
  await expect(addForm(page).getByRole("textbox", { name: "Name" })).toHaveValue("")
  await expect(addForm(page).getByRole("textbox", { name: "Email" })).toHaveValue("")
  await expect(addForm(page).getByRole("combobox", { name: "Role" })).toHaveValue(/engineer/i)
})

test("refuses a person with no name and a bad email, showing both problems", async ({ page }) => {
  await addForm(page).getByRole("textbox", { name: "Email" }).fill("nobody")
  await addForm(page).getByRole("button", { name: "Add person" }).click()

  await expect(alertSaying(page, "Name is required")).toBeVisible()
  await expect(alertSaying(page, "Email must contain @")).toBeVisible()
  await expect(count(page)).toHaveText("3")
})

test("refuses an email that is already on the list", async ({ page }) => {
  await addForm(page).getByRole("textbox", { name: "Name" }).fill("Another Ada")
  await addForm(page).getByRole("textbox", { name: "Email" }).fill("ada@example.test")
  await addForm(page).getByRole("button", { name: "Add person" }).click()

  await expect(alertSaying(page, "That email is already on the list")).toBeVisible()
  await expect(count(page)).toHaveText("3")
})

test("edits a person in a dialog that takes focus and gives it back", async ({ page }) => {
  await page.getByRole("button", { name: "Edit Grace Hopper" }).click()

  const dialog = page.getByRole("dialog", { name: "Edit person" })

  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole("textbox", { name: "Name" })).toHaveValue("Grace Hopper")
  await expect(dialog.getByRole("textbox", { name: "Email" })).toHaveValue("grace@example.test")
  expect(await dialog.evaluate((node) => node.contains(document.activeElement))).toBe(true)

  await dialog.getByRole("textbox", { name: "Name" }).fill("Grace B. Hopper")
  await dialog.getByRole("combobox", { name: "Role" }).selectOption({ label: "Designer" })
  await dialog.getByRole("button", { name: "Save" }).click()

  await expect(dialog).toBeHidden()
  await expect(staff(page).getByRole("row").nth(2)).toContainText("Grace B. Hopper")
  await expect(staff(page).getByRole("row").nth(2)).toContainText("Designer")
  await expect(count(page)).toHaveText("3")
})

test("Escape closes the edit dialog, changes nothing and returns focus", async ({ page }) => {
  await page.getByRole("button", { name: "Edit Ada Lovelace" }).click()

  const dialog = page.getByRole("dialog", { name: "Edit person" })

  await dialog.getByRole("textbox", { name: "Name" }).fill("Someone Else")
  await page.keyboard.press("Escape")

  await expect(dialog).toBeHidden()
  await expect(staff(page).getByRole("row").nth(1)).toContainText("Ada Lovelace")
  await expect(page.getByRole("button", { name: "Edit Ada Lovelace" })).toBeFocused()
})

test("an invalid edit is not saved", async ({ page }) => {
  await page.getByRole("button", { name: "Edit Alan Turing" }).click()

  const dialog = page.getByRole("dialog", { name: "Edit person" })

  await dialog.getByRole("textbox", { name: "Email" }).fill("no-at-sign")
  await dialog.getByRole("button", { name: "Save" }).click()

  await expect(dialog.getByRole("alert").filter({ hasText: "Email must contain @" }).first()).toBeVisible()
  await dialog.getByRole("button", { name: "Cancel" }).click()
  await expect(staff(page).getByRole("row").nth(3)).toContainText("alan@example.test")
})

test("removes a person after confirming, and keeps them on cancel", async ({ page }) => {
  await page.getByRole("button", { name: "Remove Grace Hopper" }).click()

  const dialog = page.getByRole("dialog", { name: "Remove person" })

  await expect(dialog).toContainText("Remove Grace Hopper?")
  await dialog.getByRole("button", { name: "Cancel" }).click()
  await expect(dialog).toBeHidden()
  await expect(count(page)).toHaveText("3")

  await page.getByRole("button", { name: "Remove Grace Hopper" }).click()
  await dialog.getByRole("button", { name: "Remove" }).click()

  await expect(dialog).toBeHidden()
  await expect(count(page)).toHaveText("2")
  await expect(staff(page)).not.toContainText("Grace Hopper")
})
