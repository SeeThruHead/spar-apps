import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const list = (page: Page) => page.getByRole("list", { name: "Contacts" })

const panel = (page: Page) => page.getByRole("region", { name: "Contact details" })

const form = (page: Page) => panel(page).getByRole("form", { name: "Edit contact" })

const field = (page: Page, name: string) => form(page).getByRole("textbox", { name, exact: true })

const nameButton = (page: Page, name: string) => list(page).getByRole("button", { name, exact: true })

const saveStatus = (page: Page) => panel(page).getByRole("status", { name: "Save status" })

const panelHeading = (page: Page) => panel(page).getByRole("heading", { level: 2 })

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Contacts" })).toBeVisible()
})

test("shows the four starting contacts in order with nothing selected", async ({ page }) => {
  const items = list(page).getByRole("listitem")

  await expect(items).toHaveCount(4)
  await expect(items.nth(0)).toContainText("Ada Lovelace")
  await expect(items.nth(0)).toContainText("ada@example.test")
  await expect(items.nth(1)).toContainText("Grace Hopper")
  await expect(items.nth(1)).toContainText("grace@example.test")
  await expect(items.nth(2)).toContainText("Alan Turing")
  await expect(items.nth(2)).toContainText("alan@example.test")
  await expect(items.nth(3)).toContainText("Katherine Johnson")
  await expect(items.nth(3)).toContainText("katherine@example.test")

  for (const name of ["Ada Lovelace", "Grace Hopper", "Alan Turing", "Katherine Johnson"]) {
    await expect(nameButton(page, name)).toHaveAttribute("aria-pressed", "false")
    await expect(list(page).getByRole("button", { name: `Rename ${name}`, exact: true })).toBeVisible()
  }

  await expect(panel(page)).toContainText("Select a contact")
  await expect(form(page)).toHaveCount(0)
})

test("selecting a contact fills the panel and marks the button pressed", async ({ page }) => {
  await nameButton(page, "Grace Hopper").click()

  await expect(nameButton(page, "Grace Hopper")).toHaveAttribute("aria-pressed", "true")
  await expect(nameButton(page, "Ada Lovelace")).toHaveAttribute("aria-pressed", "false")
  await expect(panelHeading(page)).toHaveText("Grace Hopper")
  await expect(field(page, "Name")).toHaveValue("Grace Hopper")
  await expect(field(page, "Email")).toHaveValue("grace@example.test")
  await expect(field(page, "Phone")).toHaveValue("555-0102")
  await expect(saveStatus(page)).toHaveText("")
  await expect(panel(page)).not.toContainText("Select a contact")

  await nameButton(page, "Alan Turing").click()

  await expect(nameButton(page, "Alan Turing")).toHaveAttribute("aria-pressed", "true")
  await expect(nameButton(page, "Grace Hopper")).toHaveAttribute("aria-pressed", "false")
  await expect(panelHeading(page)).toHaveText("Alan Turing")
  await expect(field(page, "Email")).toHaveValue("alan@example.test")
  await expect(field(page, "Phone")).toHaveValue("555-0103")
})

test("a valid save updates the heading and says Saved; typing clears it", async ({ page }) => {
  await nameButton(page, "Ada Lovelace").click()
  await field(page, "Name").fill("Ada King")
  await field(page, "Phone").fill("555-0199")
  await form(page).getByRole("button", { name: "Save", exact: true }).click()

  await expect(panelHeading(page)).toHaveText("Ada King")
  await expect(saveStatus(page)).toHaveText("Saved")
  await expect(panel(page).getByRole("alert")).toHaveCount(0)
  await expect(field(page, "Name")).toHaveValue("Ada King")
  await expect(field(page, "Phone")).toHaveValue("555-0199")

  await field(page, "Email").fill("ada.king@example.test")
  await expect(saveStatus(page)).toHaveText("")
})

test("an invalid save shows both problems and saves nothing", async ({ page }) => {
  await nameButton(page, "Grace Hopper").click()
  await field(page, "Name").fill("   ")
  await field(page, "Email").fill("no-at-sign")
  await form(page).getByRole("button", { name: "Save", exact: true }).click()

  await expect(panel(page).getByRole("alert").filter({ hasText: "Name is required" }).first()).toBeVisible()
  await expect(panel(page).getByRole("alert").filter({ hasText: "Email must contain @" }).first()).toBeVisible()
  await expect(panelHeading(page)).toHaveText("Grace Hopper")
  await expect(saveStatus(page)).toHaveText("")

  await form(page).getByRole("button", { name: "Discard changes" }).click()
  await expect(field(page, "Name")).toHaveValue("Grace Hopper")
  await expect(field(page, "Email")).toHaveValue("grace@example.test")
  await expect(panel(page).getByRole("alert")).toHaveCount(0)
})

test("an invalid email alone is refused with only the email alert", async ({ page }) => {
  await nameButton(page, "Alan Turing").click()
  await field(page, "Name").fill("Alan M. Turing")
  await field(page, "Email").fill("alan.example.test")
  await form(page).getByRole("button", { name: "Save", exact: true }).click()

  await expect(panel(page).getByRole("alert").filter({ hasText: "Email must contain @" }).first()).toBeVisible()
  await expect(panel(page).getByRole("alert").filter({ hasText: "Name is required" })).toHaveCount(0)
  await expect(panelHeading(page)).toHaveText("Alan Turing")
  await expect(saveStatus(page)).toHaveText("")
})

test("Discard changes goes back to the last saved values", async ({ page }) => {
  await nameButton(page, "Katherine Johnson").click()
  await field(page, "Phone").fill("555-9999")
  await form(page).getByRole("button", { name: "Save", exact: true }).click()
  await expect(saveStatus(page)).toHaveText("Saved")

  await field(page, "Name").fill("Somebody Else")
  await field(page, "Phone").fill("000")
  await expect(saveStatus(page)).toHaveText("")
  await form(page).getByRole("button", { name: "Discard changes" }).click()

  await expect(field(page, "Name")).toHaveValue("Katherine Johnson")
  await expect(field(page, "Email")).toHaveValue("katherine@example.test")
  await expect(field(page, "Phone")).toHaveValue("555-9999")
  await expect(panelHeading(page)).toHaveText("Katherine Johnson")
  await expect(saveStatus(page)).toHaveText("")
})

test("selecting another contact drops unsaved typing and the Saved status", async ({ page }) => {
  await nameButton(page, "Ada Lovelace").click()
  await field(page, "Phone").fill("555-0000")
  await form(page).getByRole("button", { name: "Save", exact: true }).click()
  await expect(saveStatus(page)).toHaveText("Saved")

  await nameButton(page, "Grace Hopper").click()
  await expect(saveStatus(page)).toHaveText("")
  await field(page, "Name").fill("Unsaved Name")

  await nameButton(page, "Alan Turing").click()
  await nameButton(page, "Grace Hopper").click()

  await expect(field(page, "Name")).toHaveValue("Grace Hopper")
  await expect(panelHeading(page)).toHaveText("Grace Hopper")
})

test("renames a contact inline in the list", async ({ page }) => {
  const item = list(page).getByRole("listitem").nth(2)

  await list(page).getByRole("button", { name: "Rename Alan Turing", exact: true }).click()

  await expect(item.getByRole("textbox", { name: "New name" })).toHaveValue("Alan Turing")
  await expect(item.getByRole("button", { name: "Save name" })).toBeVisible()
  await expect(item.getByRole("button", { name: "Cancel rename" })).toBeVisible()
  await expect(nameButton(page, "Alan Turing")).toHaveCount(0)
  await expect(item).toContainText("alan@example.test")

  await item.getByRole("textbox", { name: "New name" }).fill("Alan M. Turing")
  await item.getByRole("button", { name: "Save name" }).click()

  await expect(item.getByRole("textbox", { name: "New name" })).toHaveCount(0)
  await expect(nameButton(page, "Alan M. Turing")).toBeVisible()
  await expect(list(page).getByRole("button", { name: "Rename Alan M. Turing", exact: true })).toBeVisible()
  await expect(nameButton(page, "Alan Turing")).toHaveCount(0)
  await expect(list(page).getByRole("listitem")).toHaveCount(4)
})

test("Cancel rename changes nothing", async ({ page }) => {
  const item = list(page).getByRole("listitem").nth(0)

  await list(page).getByRole("button", { name: "Rename Ada Lovelace", exact: true }).click()
  await item.getByRole("textbox", { name: "New name" }).fill("Someone Else")
  await item.getByRole("button", { name: "Cancel rename" }).click()

  await expect(item.getByRole("textbox", { name: "New name" })).toHaveCount(0)
  await expect(nameButton(page, "Ada Lovelace")).toBeVisible()
  await expect(list(page)).not.toContainText("Someone Else")
})

test("an empty rename is refused and the inline edit stays open", async ({ page }) => {
  const item = list(page).getByRole("listitem").nth(1)

  await list(page).getByRole("button", { name: "Rename Grace Hopper", exact: true }).click()
  await item.getByRole("textbox", { name: "New name" }).fill("  ")
  await item.getByRole("button", { name: "Save name" }).click()

  await expect(item.getByRole("alert").filter({ hasText: "Name is required" }).first()).toBeVisible()
  await expect(item.getByRole("textbox", { name: "New name" })).toBeVisible()

  await item.getByRole("button", { name: "Cancel rename" }).click()
  await expect(nameButton(page, "Grace Hopper")).toBeVisible()
})

test("opening a second rename cancels the first", async ({ page }) => {
  await list(page).getByRole("button", { name: "Rename Ada Lovelace", exact: true }).click()
  await list(page).getByRole("listitem").nth(0).getByRole("textbox", { name: "New name" }).fill("Ada X")
  await list(page).getByRole("button", { name: "Rename Grace Hopper", exact: true }).click()

  await expect(list(page).getByRole("textbox", { name: "New name" })).toHaveCount(1)
  await expect(list(page).getByRole("listitem").nth(1).getByRole("textbox", { name: "New name" })).toHaveValue("Grace Hopper")
  await expect(nameButton(page, "Ada Lovelace")).toBeVisible()
  await expect(list(page)).not.toContainText("Ada X")
})
