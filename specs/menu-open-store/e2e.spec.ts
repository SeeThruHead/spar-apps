import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

type MenuName = "File" | "Edit" | "View"

const toolbar = (page: Page) => page.getByRole("toolbar", { name: "Main" })

const menuButton = (page: Page, name: MenuName) => toolbar(page).getByRole("button", { name, exact: true })

const menu = (page: Page, name: MenuName) => page.getByRole("menu", { name, exact: true })

const item = (page: Page, menuName: MenuName, name: string) =>
  menu(page, menuName).getByRole(name === "Word counts" ? "menuitemcheckbox" : "menuitem", { name, exact: true })

const list = (page: Page) => page.getByRole("listbox", { name: "Documents" })

const options = (page: Page) => list(page).getByRole("option")

const option = (page: Page, name: string) => list(page).getByRole("option", { name, exact: true })

const count = (page: Page) => page.getByRole("status", { name: "Document count" })

const choose = async (page: Page, menuName: MenuName, itemName: string) => {
  await menuButton(page, menuName).click()
  await item(page, menuName, itemName).click()
  await expect(menu(page, menuName)).toBeHidden()
}

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Documents" })).toBeVisible()
})

test("shows the starting documents with the first one selected and no menu open", async ({ page }) => {
  await expect(toolbar(page).getByRole("button")).toHaveText(["File", "Edit", "View"])
  await expect(options(page)).toHaveText(["Meeting notes", "Budget 2026", "Trip plan"])
  await expect(option(page, "Meeting notes")).toHaveAttribute("aria-selected", "true")
  await expect(option(page, "Budget 2026")).toHaveAttribute("aria-selected", "false")
  await expect(option(page, "Trip plan")).toHaveAttribute("aria-selected", "false")
  await expect(count(page)).toHaveText("3 documents")
  await expect(list(page)).not.toContainText("120 words")
  await expect(page.getByText("No documents")).toBeHidden()
  await expect(page.getByRole("menu")).toHaveCount(0)
  for (const name of ["File", "Edit", "View"] as const) {
    await expect(menuButton(page, name)).toHaveAttribute("aria-haspopup", "menu")
    await expect(menuButton(page, name)).toHaveAttribute("aria-expanded", "false")
  }
})

test("clicking an option selects that document only", async ({ page }) => {
  await option(page, "Trip plan").click()

  await expect(option(page, "Trip plan")).toHaveAttribute("aria-selected", "true")
  await expect(option(page, "Meeting notes")).toHaveAttribute("aria-selected", "false")
  await expect(option(page, "Budget 2026")).toHaveAttribute("aria-selected", "false")
})

test("menus open and close from their buttons, one at a time", async ({ page }) => {
  await menuButton(page, "File").click()

  await expect(menu(page, "File")).toBeVisible()
  await expect(menuButton(page, "File")).toHaveAttribute("aria-expanded", "true")
  await expect(menu(page, "File").getByRole("menuitem")).toHaveText(["New document", "Duplicate", "Delete"])
  await expect(item(page, "File", "New document")).toBeFocused()

  await menuButton(page, "File").click()
  await expect(menu(page, "File")).toBeHidden()
  await expect(menuButton(page, "File")).toHaveAttribute("aria-expanded", "false")
  await expect(page.getByRole("menuitem")).toHaveCount(0)

  await menuButton(page, "Edit").click()
  await expect(menu(page, "Edit").getByRole("menuitem")).toHaveText(["Move up", "Move down"])
  await expect(item(page, "Edit", "Move up")).toBeFocused()

  await menuButton(page, "View").click()
  await expect(menu(page, "Edit")).toBeHidden()
  await expect(menuButton(page, "Edit")).toHaveAttribute("aria-expanded", "false")
  await expect(menu(page, "View")).toBeVisible()
  await expect(menuButton(page, "View")).toHaveAttribute("aria-expanded", "true")
  await expect(page.getByRole("menu")).toHaveCount(1)
  await expect(item(page, "View", "Word counts")).toHaveAttribute("aria-checked", "false")
  await expect(item(page, "View", "Sort by title")).toBeVisible()
  await expect(item(page, "View", "Word counts")).toBeFocused()
})

test("arrow keys and the mouse move the highlight, Escape closes and returns focus", async ({ page }) => {
  await menuButton(page, "File").click()
  await expect(item(page, "File", "New document")).toBeFocused()

  await page.keyboard.press("ArrowDown")
  await expect(item(page, "File", "Duplicate")).toBeFocused()
  await page.keyboard.press("ArrowDown")
  await expect(item(page, "File", "Delete")).toBeFocused()
  await page.keyboard.press("ArrowDown")
  await expect(item(page, "File", "New document")).toBeFocused()
  await page.keyboard.press("ArrowUp")
  await expect(item(page, "File", "Delete")).toBeFocused()

  await item(page, "File", "Duplicate").hover()
  await expect(item(page, "File", "Duplicate")).toBeFocused()
  await page.keyboard.press("ArrowUp")
  await expect(item(page, "File", "New document")).toBeFocused()

  await page.keyboard.press("Escape")
  await expect(menu(page, "File")).toBeHidden()
  await expect(menuButton(page, "File")).toBeFocused()
  await expect(menuButton(page, "File")).toHaveAttribute("aria-expanded", "false")
  await expect(options(page)).toHaveCount(3)
})

test("clicking outside closes the open menu", async ({ page }) => {
  await menuButton(page, "View").click()
  await expect(menu(page, "View")).toBeVisible()

  await page.getByRole("heading", { level: 1, name: "Documents" }).click()

  await expect(menu(page, "View")).toBeHidden()
  await expect(menuButton(page, "View")).toHaveAttribute("aria-expanded", "false")
  await expect(list(page)).not.toContainText("120 words")
})

test("New document adds Untitled documents at the end and returns focus to File", async ({ page }) => {
  await choose(page, "File", "New document")

  await expect(menuButton(page, "File")).toBeFocused()
  await expect(options(page)).toHaveText(["Meeting notes", "Budget 2026", "Trip plan", "Untitled 1"])
  await expect(option(page, "Untitled 1")).toHaveAttribute("aria-selected", "true")
  await expect(option(page, "Meeting notes")).toHaveAttribute("aria-selected", "false")
  await expect(count(page)).toHaveText("4 documents")

  await choose(page, "File", "New document")
  await expect(options(page)).toHaveText(["Meeting notes", "Budget 2026", "Trip plan", "Untitled 1", "Untitled 2"])
  await expect(option(page, "Untitled 2")).toHaveAttribute("aria-selected", "true")

  await option(page, "Untitled 1").click()
  await choose(page, "File", "Delete")
  await expect(options(page)).toHaveText(["Meeting notes", "Budget 2026", "Trip plan", "Untitled 2"])
  await expect(option(page, "Untitled 2")).toHaveAttribute("aria-selected", "true")

  await choose(page, "File", "New document")
  await expect(options(page)).toHaveText(["Meeting notes", "Budget 2026", "Trip plan", "Untitled 2", "Untitled 1"])
  await expect(option(page, "Untitled 1")).toHaveAttribute("aria-selected", "true")
  await expect(count(page)).toHaveText("5 documents")
})

test("Enter and Space activate the highlighted item", async ({ page }) => {
  await menuButton(page, "File").click()
  await expect(item(page, "File", "New document")).toBeFocused()
  await page.keyboard.press("Enter")

  await expect(menu(page, "File")).toBeHidden()
  await expect(menuButton(page, "File")).toBeFocused()
  await expect(count(page)).toHaveText("4 documents")

  await menuButton(page, "File").click()
  await expect(item(page, "File", "New document")).toBeFocused()
  await page.keyboard.press("Space")

  await expect(menu(page, "File")).toBeHidden()
  await expect(options(page)).toHaveText(["Meeting notes", "Budget 2026", "Trip plan", "Untitled 1", "Untitled 2"])
})

test("Duplicate inserts a copy right after the selected document and selects it", async ({ page }) => {
  await option(page, "Budget 2026").click()
  await choose(page, "File", "Duplicate")

  await expect(options(page)).toHaveText(["Meeting notes", "Budget 2026", "Budget 2026 copy", "Trip plan"])
  await expect(option(page, "Budget 2026 copy")).toHaveAttribute("aria-selected", "true")
  await expect(option(page, "Budget 2026")).toHaveAttribute("aria-selected", "false")
  await expect(count(page)).toHaveText("4 documents")

  await choose(page, "View", "Word counts")
  await expect(option(page, "Budget 2026 copy")).toContainText("45 words")
})

test("Move up and Move down swap the selected document and are disabled at the edges", async ({ page }) => {
  await menuButton(page, "Edit").click()
  await expect(item(page, "Edit", "Move up")).toHaveAttribute("aria-disabled", "true")
  await expect(item(page, "Edit", "Move down")).not.toHaveAttribute("aria-disabled", "true")
  await page.keyboard.press("Escape")

  await option(page, "Trip plan").click()
  await menuButton(page, "Edit").click()
  await expect(item(page, "Edit", "Move down")).toHaveAttribute("aria-disabled", "true")
  await expect(item(page, "Edit", "Move up")).not.toHaveAttribute("aria-disabled", "true")

  await page.keyboard.press("ArrowDown")
  await expect(item(page, "Edit", "Move down")).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(menu(page, "Edit")).toBeVisible()
  await expect(options(page)).toHaveText(["Meeting notes", "Budget 2026", "Trip plan"])

  await item(page, "Edit", "Move up").click()
  await expect(menu(page, "Edit")).toBeHidden()
  await expect(menuButton(page, "Edit")).toBeFocused()
  await expect(options(page)).toHaveText(["Meeting notes", "Trip plan", "Budget 2026"])
  await expect(option(page, "Trip plan")).toHaveAttribute("aria-selected", "true")

  await choose(page, "Edit", "Move up")
  await expect(options(page)).toHaveText(["Trip plan", "Meeting notes", "Budget 2026"])

  await choose(page, "Edit", "Move down")
  await expect(options(page)).toHaveText(["Meeting notes", "Trip plan", "Budget 2026"])
  await expect(option(page, "Trip plan")).toHaveAttribute("aria-selected", "true")
})

test("Delete removes the selected document and moves the selection, down to an empty list", async ({ page }) => {
  await option(page, "Budget 2026").click()
  await choose(page, "File", "Delete")
  await expect(options(page)).toHaveText(["Meeting notes", "Trip plan"])
  await expect(option(page, "Trip plan")).toHaveAttribute("aria-selected", "true")
  await expect(count(page)).toHaveText("2 documents")

  await choose(page, "File", "Delete")
  await expect(options(page)).toHaveText(["Meeting notes"])
  await expect(option(page, "Meeting notes")).toHaveAttribute("aria-selected", "true")
  await expect(count(page)).toHaveText("1 document")

  await choose(page, "File", "Delete")
  await expect(options(page)).toHaveCount(0)
  await expect(count(page)).toHaveText("0 documents")
  await expect(page.getByText("No documents")).toBeVisible()

  await menuButton(page, "File").click()
  await expect(item(page, "File", "New document")).not.toHaveAttribute("aria-disabled", "true")
  await expect(item(page, "File", "Duplicate")).toHaveAttribute("aria-disabled", "true")
  await expect(item(page, "File", "Delete")).toHaveAttribute("aria-disabled", "true")

  await menuButton(page, "Edit").click()
  await expect(item(page, "Edit", "Move up")).toHaveAttribute("aria-disabled", "true")
  await expect(item(page, "Edit", "Move down")).toHaveAttribute("aria-disabled", "true")

  await menuButton(page, "File").click()
  await item(page, "File", "New document").click()
  await expect(options(page)).toHaveText(["Untitled 1"])
  await expect(option(page, "Untitled 1")).toHaveAttribute("aria-selected", "true")
  await expect(page.getByText("No documents")).toBeHidden()
})

test("Word counts toggles the counts and is kept after a reload", async ({ page }) => {
  await choose(page, "View", "Word counts")

  await expect(option(page, "Meeting notes")).toContainText("120 words")
  await expect(option(page, "Budget 2026")).toContainText("45 words")
  await expect(option(page, "Trip plan")).toContainText("300 words")

  await choose(page, "File", "New document")
  await expect(option(page, "Untitled 1")).toContainText("0 words")

  await menuButton(page, "View").click()
  await expect(item(page, "View", "Word counts")).toHaveAttribute("aria-checked", "true")
  await page.keyboard.press("Escape")

  await page.reload()
  await expect(option(page, "Meeting notes")).toContainText("120 words")
  await expect(option(page, "Untitled 1")).toContainText("0 words")
  await menuButton(page, "View").click()
  await expect(item(page, "View", "Word counts")).toHaveAttribute("aria-checked", "true")
  await item(page, "View", "Word counts").click()

  await expect(list(page)).not.toContainText("120 words")
  await menuButton(page, "View").click()
  await expect(item(page, "View", "Word counts")).toHaveAttribute("aria-checked", "false")
})

test("Sort by title orders A to Z, keeps the selection, and survives a reload", async ({ page }) => {
  await choose(page, "View", "Sort by title")

  await expect(menuButton(page, "View")).toBeFocused()
  await expect(options(page)).toHaveText(["Budget 2026", "Meeting notes", "Trip plan"])
  await expect(option(page, "Meeting notes")).toHaveAttribute("aria-selected", "true")

  await page.reload()
  await expect(options(page)).toHaveText(["Budget 2026", "Meeting notes", "Trip plan"])
  await expect(option(page, "Meeting notes")).toHaveAttribute("aria-selected", "true")
})

test("documents and selection are kept after a reload", async ({ page }) => {
  await choose(page, "File", "New document")
  await option(page, "Budget 2026").click()
  await choose(page, "File", "Duplicate")

  await page.reload()
  await expect(page.getByRole("heading", { level: 1, name: "Documents" })).toBeVisible()
  await expect(options(page)).toHaveText(["Meeting notes", "Budget 2026", "Budget 2026 copy", "Trip plan", "Untitled 1"])
  await expect(option(page, "Budget 2026 copy")).toHaveAttribute("aria-selected", "true")
  await expect(count(page)).toHaveText("5 documents")
})
