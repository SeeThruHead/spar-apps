import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const permissions: [string, boolean, boolean][] = [
  ["View dashboard", true, true],
  ["View reports", true, true],
  ["Export reports", false, true],
  ["Create posts", false, true],
  ["Edit posts", false, true],
  ["Delete posts", false, false],
  ["Publish posts", false, true],
  ["Manage comments", false, true],
  ["Manage users", false, false],
  ["Change settings", false, false],
]

const table = (page: Page) => page.getByRole("table", { name: "Permissions" })

const box = (page: Page, permission: string, role: string) =>
  page.getByRole("checkbox", { name: `${permission} for ${role}`, exact: true })

const changes = (page: Page) => page.getByRole("status", { name: "Changes" })

const result = (page: Page) => page.getByRole("status", { name: "Save result" })

const saveButton = (page: Page) => page.getByRole("button", { name: "Save", exact: true })

const discardButton = (page: Page) => page.getByRole("button", { name: "Discard", exact: true })

const lastSave = (page: Page) => page.getByRole("list", { name: "Last save" })

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Permissions" })).toBeVisible()
})

test("shows the ten permissions with their starting values", async ({ page }) => {
  await expect(table(page).getByRole("columnheader")).toHaveText(["Permission", "Viewer", "Editor", "Admin"])
  await expect(table(page).getByRole("row")).toHaveCount(11)

  for (const [index, [name, viewer, editor]] of permissions.entries()) {
    await expect(table(page).getByRole("row").nth(index + 1)).toContainText(name)
    if (viewer) await expect(box(page, name, "Viewer")).toBeChecked()
    else await expect(box(page, name, "Viewer")).not.toBeChecked()
    if (editor) await expect(box(page, name, "Editor")).toBeChecked()
    else await expect(box(page, name, "Editor")).not.toBeChecked()
    await expect(box(page, name, "Viewer")).toBeEnabled()
    await expect(box(page, name, "Editor")).toBeEnabled()
  }

  await expect(table(page).getByRole("checkbox")).toHaveCount(30)
  await expect(table(page).getByRole("checkbox", { checked: true })).toHaveCount(19)
})

test("starts with no changes, disabled buttons, an empty result and no last save", async ({ page }) => {
  await expect(changes(page)).toHaveText("No unsaved changes")
  await expect(saveButton(page)).toBeDisabled()
  await expect(discardButton(page)).toBeDisabled()
  await expect(result(page)).toHaveText("")
  await expect(lastSave(page)).toHaveCount(0)
})

test("every Admin checkbox is checked and cannot be unchecked", async ({ page }) => {
  for (const [name] of permissions) {
    await expect(box(page, name, "Admin")).toBeChecked()
    await expect(box(page, name, "Admin")).toBeDisabled()
  }

  await box(page, "Manage users", "Admin").click({ force: true })
  await expect(box(page, "Manage users", "Admin")).toBeChecked()
  await expect(changes(page)).toHaveText("No unsaved changes")
  await expect(saveButton(page)).toBeDisabled()
})

test("counts changed cells, and toggling a cell back makes it unchanged", async ({ page }) => {
  await box(page, "Delete posts", "Editor").click()
  await expect(box(page, "Delete posts", "Editor")).toBeChecked()
  await expect(changes(page)).toHaveText("1 unsaved change")
  await expect(saveButton(page)).toBeEnabled()
  await expect(discardButton(page)).toBeEnabled()

  await box(page, "View dashboard", "Viewer").click()
  await expect(box(page, "View dashboard", "Viewer")).not.toBeChecked()
  await expect(changes(page)).toHaveText("2 unsaved changes")

  await box(page, "Delete posts", "Editor").click()
  await expect(changes(page)).toHaveText("1 unsaved change")

  await box(page, "View dashboard", "Viewer").click()
  await expect(changes(page)).toHaveText("No unsaved changes")
  await expect(saveButton(page)).toBeDisabled()
  await expect(discardButton(page)).toBeDisabled()
})

test("saves the changed cells, locking the grid while waiting", async ({ page }) => {
  await box(page, "Publish posts", "Editor").click()
  await box(page, "Export reports", "Viewer").click()
  await box(page, "Delete posts", "Editor").click()
  await expect(changes(page)).toHaveText("3 unsaved changes")

  await saveButton(page).click()

  await expect(result(page)).toHaveText("Saving...")
  await expect(saveButton(page)).toBeDisabled()
  await expect(discardButton(page)).toBeDisabled()
  await expect(box(page, "Create posts", "Viewer")).toBeDisabled()
  await expect(box(page, "Create posts", "Editor")).toBeDisabled()

  await expect(result(page)).toHaveText("Saved 3 changes")
  await expect(changes(page)).toHaveText("No unsaved changes")
  await expect(saveButton(page)).toBeDisabled()
  await expect(discardButton(page)).toBeDisabled()
  await expect(box(page, "Create posts", "Viewer")).toBeEnabled()
  await expect(box(page, "Export reports", "Viewer")).toBeChecked()
  await expect(box(page, "Delete posts", "Editor")).toBeChecked()
  await expect(box(page, "Publish posts", "Editor")).not.toBeChecked()

  await expect(lastSave(page).getByRole("listitem")).toHaveText([
    "Granted Export reports to Viewer",
    "Granted Delete posts to Editor",
    "Revoked Publish posts from Editor",
  ])
})

test("a later save sends only what changed since the last save", async ({ page }) => {
  await box(page, "Export reports", "Viewer").click()
  await box(page, "Manage users", "Editor").click()
  await saveButton(page).click()
  await expect(result(page)).toHaveText("Saved 2 changes")

  await box(page, "Export reports", "Viewer").click()
  await expect(result(page)).toHaveText("")
  await expect(changes(page)).toHaveText("1 unsaved change")
  await expect(lastSave(page).getByRole("listitem")).toHaveCount(2)

  await saveButton(page).click()
  await expect(result(page)).toHaveText("Saved 1 change")
  await expect(lastSave(page).getByRole("listitem")).toHaveText(["Revoked Export reports from Viewer"])
  await expect(box(page, "Manage users", "Editor")).toBeChecked()
})

test("a cell toggled and toggled back is not sent", async ({ page }) => {
  await box(page, "Change settings", "Editor").click()
  await box(page, "View reports", "Viewer").click()
  await box(page, "Change settings", "Editor").click()

  await saveButton(page).click()
  await expect(result(page)).toHaveText("Saved 1 change")
  await expect(lastSave(page).getByRole("listitem")).toHaveText(["Revoked View reports from Viewer"])
})

test("Discard restores the saved values without calling the server", async ({ page }) => {
  await box(page, "Manage comments", "Viewer").click()
  await box(page, "Edit posts", "Editor").click()
  await expect(changes(page)).toHaveText("2 unsaved changes")

  await discardButton(page).click()

  await expect(changes(page)).toHaveText("No unsaved changes")
  await expect(box(page, "Manage comments", "Viewer")).not.toBeChecked()
  await expect(box(page, "Edit posts", "Editor")).toBeChecked()
  await expect(saveButton(page)).toBeDisabled()
  await expect(discardButton(page)).toBeDisabled()
  await expect(result(page)).toHaveText("")
  await expect(lastSave(page)).toHaveCount(0)
})

test("Discard goes back to the last saved values, not the starting ones", async ({ page }) => {
  await box(page, "Delete posts", "Viewer").click()
  await saveButton(page).click()
  await expect(result(page)).toHaveText("Saved 1 change")

  await box(page, "Delete posts", "Viewer").click()
  await box(page, "View dashboard", "Editor").click()
  await discardButton(page).click()

  await expect(box(page, "Delete posts", "Viewer")).toBeChecked()
  await expect(box(page, "View dashboard", "Editor")).toBeChecked()
  await expect(changes(page)).toHaveText("No unsaved changes")
  await expect(lastSave(page).getByRole("listitem")).toHaveText(["Granted Delete posts to Viewer"])
})
