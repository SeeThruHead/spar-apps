import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const tree = (page: Page) => page.getByRole("navigation", { name: "Folders" })

const folderLink = (page: Page, name: string) => tree(page).getByRole("link", { name, exact: true })

const main = (page: Page) => page.getByRole("main")

const heading = (page: Page) => main(page).getByRole("heading", { level: 2 })

const files = (page: Page) => page.getByRole("table", { name: "Files" })

const rows = (page: Page) => files(page).getByRole("row")

const count = (page: Page) => page.getByRole("status", { name: "File count" })

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true })

const open = async (page: Page, path: string, title: string) => {
  await page.goto(path)
  await expect(page.getByRole("heading", { level: 1, name: "Files" })).toBeVisible()
  await expect(heading(page)).toHaveText(title)
}

const expectFiles = async (page: Page, names: string[]) => {
  await expect(rows(page)).toHaveCount(names.length + 1)
  for (const [index, name] of names.entries()) {
    await expect(rows(page).nth(index + 1)).toContainText(name)
  }
}

test("Home shows the tree, its one file and no folder actions", async ({ page }) => {
  await open(page, "/f/", "Home")

  await expect(folderLink(page, "Home")).toHaveAttribute("href", "/f/")
  await expect(folderLink(page, "Documents")).toHaveAttribute("href", "/f/Documents")
  await expect(folderLink(page, "Work")).toHaveAttribute("href", "/f/Documents/Work")
  await expect(folderLink(page, "Photos")).toHaveAttribute("href", "/f/Photos")
  await expect(tree(page).getByRole("link")).toHaveCount(4)
  await expect(tree(page).getByRole("link", { name: "readme.txt" })).toHaveCount(0)

  await expect(folderLink(page, "Home")).toHaveAttribute("aria-current", "page")
  await expect(tree(page).locator("[aria-current]")).toHaveCount(1)

  await expect(count(page)).toHaveText("1 file")
  await expect(files(page).getByRole("columnheader")).toHaveText(["Name", "Size", "Actions"])
  await expectFiles(page, ["readme.txt"])
  await expect(rows(page).nth(1)).toContainText("3 KB")

  await expect(button(page, "New folder")).toBeVisible()
  await expect(button(page, "Rename folder")).toHaveCount(0)
  await expect(button(page, "Delete folder")).toHaveCount(0)
})

test("the only file in a folder has both move buttons disabled", async ({ page }) => {
  await open(page, "/f/", "Home")

  await expect(button(page, "Move readme.txt up")).toBeDisabled()
  await expect(button(page, "Move readme.txt down")).toBeDisabled()
})

test("loading a nested address opens that folder", async ({ page }) => {
  await open(page, "/f/Documents/Work", "Work")

  await expect(count(page)).toHaveText("2 files")
  await expectFiles(page, ["plan.txt", "budget.xlsx"])
  await expect(rows(page).nth(1)).toContainText("4 KB")
  await expect(rows(page).nth(2)).toContainText("18 KB")
  await expect(folderLink(page, "Work")).toHaveAttribute("aria-current", "page")
  await expect(tree(page).locator("[aria-current]")).toHaveCount(1)
  await expect(button(page, "Rename folder")).toBeVisible()
  await expect(button(page, "Delete folder")).toBeVisible()
})

test("a trailing slash and the bare /f both work", async ({ page }) => {
  await open(page, "/f/Photos/", "Photos")
  await expect(count(page)).toHaveText("2 files")

  await open(page, "/f", "Home")
  await expect(count(page)).toHaveText("1 file")
})

test("/ shows Home and replaces the address with /f/", async ({ page }) => {
  await open(page, "/", "Home")
  await expect(page).toHaveURL(/\/f\/$/)
})

test("tree links open folders, and back and forward work", async ({ page }) => {
  await open(page, "/f/", "Home")

  await folderLink(page, "Photos").click()
  await expect(heading(page)).toHaveText("Photos")
  await expect(page).toHaveURL(/\/f\/Photos$/)
  await expectFiles(page, ["beach.jpg", "cat.png"])
  await expect(rows(page).nth(1)).toContainText("2048 KB")
  await expect(rows(page).nth(2)).toContainText("512 KB")
  await expect(folderLink(page, "Photos")).toHaveAttribute("aria-current", "page")
  await expect(folderLink(page, "Home")).not.toHaveAttribute("aria-current", "page")

  await folderLink(page, "Work").click()
  await expect(heading(page)).toHaveText("Work")
  await expect(page).toHaveURL(/\/f\/Documents\/Work$/)

  await page.goBack()
  await expect(heading(page)).toHaveText("Photos")
  await page.goForward()
  await expect(heading(page)).toHaveText("Work")
})

test("changes survive moving between folders and going back", async ({ page }) => {
  await open(page, "/f/Photos", "Photos")

  await button(page, "Delete cat.png").click()
  await page.getByRole("dialog", { name: "Delete file" }).getByRole("button", { name: "Delete" }).click()
  await expect(count(page)).toHaveText("1 file")

  await folderLink(page, "Home").click()
  await expect(heading(page)).toHaveText("Home")
  await folderLink(page, "Photos").click()
  await expect(heading(page)).toHaveText("Photos")
  await expectFiles(page, ["beach.jpg"])

  await folderLink(page, "Documents").click()
  await page.goBack()
  await expect(heading(page)).toHaveText("Photos")
  await expect(count(page)).toHaveText("1 file")
})

test("an unknown address shows the not found view", async ({ page }) => {
  await page.goto("/f/Nope")
  await expect(heading(page)).toHaveText("Folder not found")
  await expect(main(page)).toContainText("There is no folder at /f/Nope.")
  await expect(button(page, "New folder")).toHaveCount(0)
  await expect(count(page)).toHaveCount(0)
  await expect(files(page)).toHaveCount(0)
  await expect(folderLink(page, "Documents")).toBeVisible()
  await expect(tree(page).locator("[aria-current]")).toHaveCount(0)

  const home = main(page).getByRole("link", { name: "Go to Home" })

  await expect(home).toHaveAttribute("href", "/f/")
  await home.click()
  await expect(heading(page)).toHaveText("Home")
})

test("a missing sub-folder of a real folder is not found", async ({ page }) => {
  await page.goto("/f/Documents/Nope")
  await expect(heading(page)).toHaveText("Folder not found")
  await expect(main(page)).toContainText("There is no folder at /f/Documents/Nope.")
})

test("first up and last down are disabled", async ({ page }) => {
  await open(page, "/f/Documents", "Documents")

  await expect(count(page)).toHaveText("3 files")
  await expectFiles(page, ["letter.docx", "notes.txt", "todo.md"])
  await expect(button(page, "Move letter.docx up")).toBeDisabled()
  await expect(button(page, "Move letter.docx down")).toBeEnabled()
  await expect(button(page, "Move notes.txt up")).toBeEnabled()
  await expect(button(page, "Move notes.txt down")).toBeEnabled()
  await expect(button(page, "Move todo.md up")).toBeEnabled()
  await expect(button(page, "Move todo.md down")).toBeDisabled()
})

test("moving keeps focus on the pressed button so Enter moves again", async ({ page }) => {
  await open(page, "/f/Documents", "Documents")

  await button(page, "Move todo.md up").focus()
  await page.keyboard.press("Enter")
  await expectFiles(page, ["letter.docx", "todo.md", "notes.txt"])
  await expect(button(page, "Move todo.md up")).toBeFocused()

  await page.keyboard.press("Enter")
  await expectFiles(page, ["todo.md", "letter.docx", "notes.txt"])
  await expect(button(page, "Move todo.md up")).toBeDisabled()
  await expect(button(page, "Move todo.md down")).toBeFocused()

  await page.keyboard.press("Enter")
  await expectFiles(page, ["letter.docx", "todo.md", "notes.txt"])
  await expect(button(page, "Move todo.md down")).toBeFocused()

  await page.keyboard.press("Enter")
  await expectFiles(page, ["letter.docx", "notes.txt", "todo.md"])
  await expect(button(page, "Move todo.md down")).toBeDisabled()
  await expect(button(page, "Move todo.md up")).toBeFocused()
})

test("clicking move down moves one step and focus follows the row", async ({ page }) => {
  await open(page, "/f/Documents/Work", "Work")

  await button(page, "Move plan.txt down").click()
  await expectFiles(page, ["budget.xlsx", "plan.txt"])
  await expect(rows(page).nth(2)).toContainText("4 KB")
  await expect(button(page, "Move plan.txt up")).toBeFocused()
})

test("the new order is kept after leaving the folder", async ({ page }) => {
  await open(page, "/f/Documents", "Documents")

  await button(page, "Move letter.docx down").click()
  await expectFiles(page, ["notes.txt", "letter.docx", "todo.md"])

  await folderLink(page, "Photos").click()
  await expect(heading(page)).toHaveText("Photos")
  await folderLink(page, "Documents").click()
  await expect(heading(page)).toHaveText("Documents")
  await expectFiles(page, ["notes.txt", "letter.docx", "todo.md"])
})

test("creates a folder that appears last in the tree and is empty", async ({ page }) => {
  await open(page, "/f/", "Home")

  await button(page, "New folder").click()

  const dialog = page.getByRole("dialog", { name: "New folder" })
  const name = dialog.getByRole("textbox", { name: "Name" })

  await expect(dialog).toBeVisible()
  await expect(name).toHaveValue("")
  await expect(name).toBeFocused()

  await name.fill("  Archive  ")
  await dialog.getByRole("button", { name: "Create" }).click()

  await expect(dialog).toBeHidden()
  await expect(button(page, "New folder")).toBeFocused()
  await expect(heading(page)).toHaveText("Home")
  await expect(folderLink(page, "Archive")).toHaveAttribute("href", "/f/Archive")
  await expect(tree(page).getByRole("link")).toHaveText(["Home", "Documents", "Work", "Photos", "Archive"])

  await folderLink(page, "Archive").click()
  await expect(page).toHaveURL(/\/f\/Archive$/)
  await expect(heading(page)).toHaveText("Archive")
  await expect(count(page)).toHaveText("0 files")
  await expect(main(page)).toContainText("This folder has no files.")
  await expect(files(page)).toHaveCount(0)
})

test("creates a nested folder with Enter and encodes spaces in its address", async ({ page }) => {
  await open(page, "/f/Documents", "Documents")

  await button(page, "New folder").click()

  const dialog = page.getByRole("dialog", { name: "New folder" })

  await dialog.getByRole("textbox", { name: "Name" }).fill("Old Stuff")
  await dialog.getByRole("textbox", { name: "Name" }).press("Enter")

  await expect(dialog).toBeHidden()
  await expect(heading(page)).toHaveText("Documents")
  await expect(folderLink(page, "Old Stuff")).toHaveAttribute("href", "/f/Documents/Old%20Stuff")

  await folderLink(page, "Old Stuff").click()
  await expect(page).toHaveURL(/\/f\/Documents\/Old%20Stuff$/)
  await expect(heading(page)).toHaveText("Old Stuff")
  await expect(folderLink(page, "Old Stuff")).toHaveAttribute("aria-current", "page")
})

test("refuses bad folder names one message at a time", async ({ page }) => {
  await open(page, "/f/", "Home")

  await button(page, "New folder").click()

  const dialog = page.getByRole("dialog", { name: "New folder" })
  const name = dialog.getByRole("textbox", { name: "Name" })
  const create = dialog.getByRole("button", { name: "Create" })
  const alert = dialog.getByRole("alert")

  await name.fill("   ")
  await create.click()
  await expect(alert).toHaveText("Name is required")

  await name.fill("a/b")
  await create.click()
  await expect(alert).toHaveText("Name cannot contain /")
  await expect(name).toHaveValue("a/b")

  await name.fill(" Photos ")
  await create.click()
  await expect(alert).toHaveText("That name is already taken")

  await name.fill("readme.txt")
  await create.click()
  await expect(alert).toHaveText("That name is already taken")

  await expect(dialog).toBeVisible()
  await dialog.getByRole("button", { name: "Cancel" }).click()
  await expect(dialog).toBeHidden()
  await expect(tree(page).getByRole("link")).toHaveCount(4)
  await expect(button(page, "New folder")).toBeFocused()
})

test("a name only taken in another folder is allowed", async ({ page }) => {
  await open(page, "/f/Photos", "Photos")

  await button(page, "New folder").click()

  const dialog = page.getByRole("dialog", { name: "New folder" })

  await dialog.getByRole("textbox", { name: "Name" }).fill("Work")
  await dialog.getByRole("button", { name: "Create" }).click()
  await expect(dialog).toBeHidden()
  await expect(tree(page).getByRole("link", { name: "Work", exact: true })).toHaveCount(2)
})

test("Escape closes the new folder dialog and creates nothing", async ({ page }) => {
  await open(page, "/f/", "Home")

  await button(page, "New folder").click()

  const dialog = page.getByRole("dialog", { name: "New folder" })

  await dialog.getByRole("textbox", { name: "Name" }).fill("Ghost")
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
  await expect(folderLink(page, "Ghost")).toHaveCount(0)
  await expect(button(page, "New folder")).toBeFocused()
})

test("renames the open folder and replaces the address", async ({ page }) => {
  await open(page, "/f/", "Home")
  await folderLink(page, "Documents").click()
  await expect(heading(page)).toHaveText("Documents")

  await button(page, "Rename folder").click()

  const dialog = page.getByRole("dialog", { name: "Rename folder" })
  const name = dialog.getByRole("textbox", { name: "Name" })

  await expect(name).toHaveValue("Documents")
  await expect(name).toBeFocused()

  await name.fill("Old Stuff")
  await dialog.getByRole("button", { name: "Save" }).click()

  await expect(dialog).toBeHidden()
  await expect(page).toHaveURL(/\/f\/Old%20Stuff$/)
  await expect(heading(page)).toHaveText("Old Stuff")
  await expect(folderLink(page, "Documents")).toHaveCount(0)
  await expect(folderLink(page, "Old Stuff")).toHaveAttribute("aria-current", "page")
  await expect(count(page)).toHaveText("3 files")
  await expectFiles(page, ["letter.docx", "notes.txt", "todo.md"])
  await expect(button(page, "Rename folder")).toBeFocused()

  await page.goBack()
  await expect(heading(page)).toHaveText("Home")

  await page.goForward()
  await expect(heading(page)).toHaveText("Old Stuff")
  await folderLink(page, "Work").click()
  await expect(page).toHaveURL(/\/f\/Old%20Stuff\/Work$/)
  await expectFiles(page, ["plan.txt", "budget.xlsx"])
})

test("renaming a folder checks names in its parent", async ({ page }) => {
  await open(page, "/f/Photos", "Photos")

  await button(page, "Rename folder").click()

  const dialog = page.getByRole("dialog", { name: "Rename folder" })
  const name = dialog.getByRole("textbox", { name: "Name" })
  const save = dialog.getByRole("button", { name: "Save" })

  await name.fill("Documents")
  await save.click()
  await expect(dialog.getByRole("alert")).toHaveText("That name is already taken")

  await name.fill("readme.txt")
  await save.click()
  await expect(dialog.getByRole("alert")).toHaveText("That name is already taken")

  await name.fill("")
  await save.click()
  await expect(dialog.getByRole("alert")).toHaveText("Name is required")

  await name.fill("Photos")
  await save.click()
  await expect(dialog).toBeHidden()
  await expect(heading(page)).toHaveText("Photos")
  await expect(page).toHaveURL(/\/f\/Photos$/)
})

test("Escape closes the rename folder dialog and changes nothing", async ({ page }) => {
  await open(page, "/f/Photos", "Photos")

  await button(page, "Rename folder").click()

  const dialog = page.getByRole("dialog", { name: "Rename folder" })

  await dialog.getByRole("textbox", { name: "Name" }).fill("Pictures")
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
  await expect(heading(page)).toHaveText("Photos")
  await expect(folderLink(page, "Pictures")).toHaveCount(0)
  await expect(button(page, "Rename folder")).toBeFocused()
})

test("deletes a folder after confirming and opens its parent", async ({ page }) => {
  await open(page, "/f/Documents/Work", "Work")

  await button(page, "Delete folder").click()

  const dialog = page.getByRole("dialog", { name: "Delete folder" })

  await expect(dialog).toContainText("Delete Work and everything in it?")
  await dialog.getByRole("button", { name: "Cancel" }).click()
  await expect(dialog).toBeHidden()
  await expect(heading(page)).toHaveText("Work")
  await expect(button(page, "Delete folder")).toBeFocused()

  await button(page, "Delete folder").click()
  await dialog.getByRole("button", { name: "Delete" }).click()

  await expect(dialog).toBeHidden()
  await expect(page).toHaveURL(/\/f\/Documents$/)
  await expect(heading(page)).toHaveText("Documents")
  await expect(folderLink(page, "Work")).toHaveCount(0)
  await expect(folderLink(page, "Documents")).toHaveAttribute("aria-current", "page")
  await expect(count(page)).toHaveText("3 files")
})

test("deleting a top folder removes its sub-folders and opens Home", async ({ page }) => {
  await open(page, "/f/Documents", "Documents")

  await button(page, "Delete folder").click()

  const dialog = page.getByRole("dialog", { name: "Delete folder" })

  await expect(dialog).toContainText("Delete Documents and everything in it?")
  await dialog.getByRole("button", { name: "Delete" }).click()

  await expect(page).toHaveURL(/\/f\/$/)
  await expect(heading(page)).toHaveText("Home")
  await expect(tree(page).getByRole("link")).toHaveText(["Home", "Photos"])
})

test("renames a file in place and returns focus to its rename button", async ({ page }) => {
  await open(page, "/f/Documents", "Documents")

  await button(page, "Rename notes.txt").click()

  const dialog = page.getByRole("dialog", { name: "Rename file" })
  const name = dialog.getByRole("textbox", { name: "Name" })

  await expect(name).toHaveValue("notes.txt")
  await expect(name).toBeFocused()

  await name.fill(" ideas.txt ")
  await name.press("Enter")

  await expect(dialog).toBeHidden()
  await expectFiles(page, ["letter.docx", "ideas.txt", "todo.md"])
  await expect(rows(page).nth(2)).toContainText("1 KB")
  await expect(files(page)).not.toContainText("notes.txt")
  await expect(button(page, "Rename ideas.txt")).toBeFocused()
  await expect(count(page)).toHaveText("3 files")
})

test("renaming a file refuses names taken by files or folders in its folder", async ({ page }) => {
  await open(page, "/f/Documents", "Documents")

  await button(page, "Rename todo.md").click()

  const dialog = page.getByRole("dialog", { name: "Rename file" })
  const name = dialog.getByRole("textbox", { name: "Name" })
  const save = dialog.getByRole("button", { name: "Save" })

  await name.fill("letter.docx")
  await save.click()
  await expect(dialog.getByRole("alert")).toHaveText("That name is already taken")

  await name.fill("Work")
  await save.click()
  await expect(dialog.getByRole("alert")).toHaveText("That name is already taken")

  await name.fill("x/y.md")
  await save.click()
  await expect(dialog.getByRole("alert")).toHaveText("Name cannot contain /")

  await name.fill("readme.txt")
  await save.click()
  await expect(dialog).toBeHidden()
  await expectFiles(page, ["letter.docx", "notes.txt", "readme.txt"])
})

test("saving a file's unchanged name is allowed", async ({ page }) => {
  await open(page, "/f/Photos", "Photos")

  await button(page, "Rename cat.png").click()

  const dialog = page.getByRole("dialog", { name: "Rename file" })

  await dialog.getByRole("button", { name: "Save" }).click()
  await expect(dialog).toBeHidden()
  await expectFiles(page, ["beach.jpg", "cat.png"])
  await expect(button(page, "Rename cat.png")).toBeFocused()
})

test("Escape closes the rename file dialog and changes nothing", async ({ page }) => {
  await open(page, "/f/Photos", "Photos")

  await button(page, "Rename beach.jpg").click()

  const dialog = page.getByRole("dialog", { name: "Rename file" })

  await dialog.getByRole("textbox", { name: "Name" }).fill("sea.jpg")
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
  await expectFiles(page, ["beach.jpg", "cat.png"])
  await expect(button(page, "Rename beach.jpg")).toBeFocused()
})

test("deletes a file after confirming, and keeps it on cancel", async ({ page }) => {
  await open(page, "/f/Documents/Work", "Work")

  await button(page, "Delete plan.txt").click()

  const dialog = page.getByRole("dialog", { name: "Delete file" })

  await expect(dialog).toContainText("Delete plan.txt?")
  await dialog.getByRole("button", { name: "Cancel" }).click()
  await expect(dialog).toBeHidden()
  await expect(count(page)).toHaveText("2 files")
  await expect(button(page, "Delete plan.txt")).toBeFocused()

  await button(page, "Delete plan.txt").click()
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
  await expect(count(page)).toHaveText("2 files")

  await button(page, "Delete plan.txt").click()
  await dialog.getByRole("button", { name: "Delete" }).click()

  await expect(dialog).toBeHidden()
  await expect(count(page)).toHaveText("1 file")
  await expectFiles(page, ["budget.xlsx"])
  await expect(button(page, "New folder")).toBeFocused()
  await expect(button(page, "Move budget.xlsx up")).toBeDisabled()
  await expect(button(page, "Move budget.xlsx down")).toBeDisabled()
})

test("deleting the last file leaves the empty-folder text", async ({ page }) => {
  await open(page, "/f/", "Home")

  await button(page, "Delete readme.txt").click()
  await page.getByRole("dialog", { name: "Delete file" }).getByRole("button", { name: "Delete" }).click()

  await expect(count(page)).toHaveText("0 files")
  await expect(files(page)).toHaveCount(0)
  await expect(main(page)).toContainText("This folder has no files.")
})
