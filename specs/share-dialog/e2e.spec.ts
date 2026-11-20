import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const count = (page: Page) => page.getByRole("status", { name: "Access count" })

const people = (page: Page) => page.getByRole("list", { name: "People with access" })

const items = (page: Page) => people(page).getByRole("listitem")

const panelHeading = (page: Page) => page.getByRole("heading", { level: 2, name: "Share Quarterly plan" })

const emailField = (page: Page) => page.getByRole("textbox", { name: "Email" })

const roleSelect = (page: Page) => page.getByRole("combobox", { name: "Role" })

const inviteButton = (page: Page) => page.getByRole("button", { name: "Invite", exact: true })

const closeButton = (page: Page) => page.getByRole("button", { name: "Close", exact: true })

const alertSaying = (page: Page, text: string) => page.getByRole("alert").filter({ hasText: text }).first()

const statusSaying = (page: Page, text: string) => page.getByRole("status").filter({ hasText: text }).first()

const openPanel = async (page: Page) => {
  await page.getByRole("button", { name: "Share", exact: true }).click()
  await expect(panelHeading(page)).toBeVisible()
}

const invite = async (page: Page, email: string, role?: string) => {
  await emailField(page).fill(email)
  if (role) await roleSelect(page).selectOption({ label: role })
  await inviteButton(page).click()
}

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Quarterly plan" })).toBeVisible()
})

test("shows the document page with the panel hidden", async ({ page }) => {
  await expect(page.getByText("Draft numbers for the next quarter.")).toBeVisible()
  await expect(page.getByRole("button", { name: "Star", exact: true })).toHaveAttribute("aria-pressed", "false")
  await expect(count(page)).toHaveText("3 people have access")
  await expect(page.getByRole("button", { name: "Share", exact: true })).toBeVisible()
  await expect(panelHeading(page)).toBeHidden()
  await expect(emailField(page)).toBeHidden()
})

test("Star toggles between pressed and not pressed", async ({ page }) => {
  const star = page.getByRole("button", { name: "Star", exact: true })

  await star.click()
  await expect(star).toHaveAttribute("aria-pressed", "true")
  await star.click()
  await expect(star).toHaveAttribute("aria-pressed", "false")
})

test("Share opens the panel with the starting people in order", async ({ page }) => {
  await openPanel(page)

  await expect(emailField(page)).toHaveValue("")
  await expect(roleSelect(page)).toHaveValue(/viewer/i)
  await expect(roleSelect(page).getByRole("option")).toHaveText(["Viewer", "Commenter", "Editor"])
  await expect(items(page)).toHaveCount(3)
  await expect(items(page).nth(0)).toContainText("mara@example.test")
  await expect(items(page).nth(0)).toContainText("Owner")
  await expect(items(page).nth(1)).toContainText("jun@example.test")
  await expect(items(page).nth(1)).toContainText("Editor")
  await expect(items(page).nth(2)).toContainText("lena@example.test")
  await expect(items(page).nth(2)).toContainText("Viewer")
  await expect(items(page).nth(0).getByRole("button")).toHaveCount(0)
  await expect(page.getByRole("button", { name: "Remove jun@example.test" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Remove lena@example.test" })).toBeVisible()
})

test("a valid invite waits for the server, then adds the person and resets the fields", async ({ page }) => {
  await openPanel(page)
  await invite(page, "  sam@example.test  ", "Editor")

  await expect(inviteButton(page)).toBeDisabled()
  await expect(closeButton(page)).toBeDisabled()
  await expect(roleSelect(page)).toHaveValue(/editor/i)

  await expect(items(page)).toHaveCount(4)
  await expect(items(page).nth(3)).toContainText("sam@example.test")
  await expect(items(page).nth(3)).toContainText("Editor")
  await expect(statusSaying(page, "Invited sam@example.test as Editor")).toBeVisible()
  await expect(emailField(page)).toHaveValue("")
  await expect(roleSelect(page)).toHaveValue(/viewer/i)
  await expect(inviteButton(page)).toBeEnabled()
  await expect(closeButton(page)).toBeEnabled()
  await expect(count(page)).toHaveText("4 people have access")
  await expect(page.getByRole("button", { name: "Remove sam@example.test" })).toBeVisible()
})

test("an email without @ is refused without a server call", async ({ page }) => {
  await openPanel(page)
  await invite(page, "nobody")

  await expect(alertSaying(page, "Enter an email address with @")).toBeVisible()
  await expect(inviteButton(page)).toBeEnabled()
  await expect(items(page)).toHaveCount(3)
  await expect(count(page)).toHaveText("3 people have access")
})

test("an empty email is refused", async ({ page }) => {
  await openPanel(page)
  await inviteButton(page).click()

  await expect(alertSaying(page, "Enter an email address with @")).toBeVisible()
  await expect(items(page)).toHaveCount(3)
})

test("the server refuses someone who already has access", async ({ page }) => {
  await openPanel(page)
  await invite(page, "jun@example.test", "Commenter")

  await expect(alertSaying(page, "jun@example.test already has access")).toBeVisible()
  await expect(emailField(page)).toHaveValue("jun@example.test")
  await expect(items(page)).toHaveCount(3)
  await expect(count(page)).toHaveText("3 people have access")
})

test("the server refuses blocked.test addresses", async ({ page }) => {
  await openPanel(page)
  await invite(page, "eve@blocked.test")

  await expect(alertSaying(page, "Invitations to blocked.test are not allowed")).toBeVisible()
  await expect(emailField(page)).toHaveValue("eve@blocked.test")
  await expect(items(page)).toHaveCount(3)
})

test("a new invite clears the earlier problem", async ({ page }) => {
  await openPanel(page)
  await invite(page, "nobody")
  await expect(alertSaying(page, "Enter an email address with @")).toBeVisible()

  await invite(page, "kim@example.test", "Commenter")
  await expect(statusSaying(page, "Invited kim@example.test as Commenter")).toBeVisible()
  await expect(page.getByRole("alert").filter({ hasText: "Enter an email address with @" })).toHaveCount(0)
  await expect(items(page).nth(3)).toContainText("Commenter")
})

test("removing people waits for the server and updates the count", async ({ page }) => {
  await openPanel(page)

  const removeJun = page.getByRole("button", { name: "Remove jun@example.test" })

  await removeJun.click()
  await expect(removeJun).toBeDisabled()
  await expect(statusSaying(page, "Removed jun@example.test")).toBeVisible()
  await expect(items(page)).toHaveCount(2)
  await expect(people(page)).not.toContainText("jun@example.test")
  await expect(count(page)).toHaveText("2 people have access")

  await page.getByRole("button", { name: "Remove lena@example.test" }).click()
  await expect(statusSaying(page, "Removed lena@example.test")).toBeVisible()
  await expect(items(page)).toHaveCount(1)
  await expect(count(page)).toHaveText("1 person has access")
})

test("Close hides the panel; reopening keeps the list and resets the fields", async ({ page }) => {
  await openPanel(page)
  await invite(page, "sam@example.test", "Editor")
  await expect(items(page)).toHaveCount(4)
  await emailField(page).fill("half typed")
  await roleSelect(page).selectOption({ label: "Commenter" })

  await closeButton(page).click()
  await expect(panelHeading(page)).toBeHidden()
  await expect(count(page)).toHaveText("4 people have access")

  await openPanel(page)
  await expect(emailField(page)).toHaveValue("")
  await expect(roleSelect(page)).toHaveValue(/viewer/i)
  await expect(items(page)).toHaveCount(4)
  await expect(items(page).nth(3)).toContainText("sam@example.test")
  await expect(page.getByRole("status").filter({ hasText: "Invited sam@example.test" })).toHaveCount(0)
})
