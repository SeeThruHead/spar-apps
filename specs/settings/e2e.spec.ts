import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const nav = (page: Page) => page.getByRole("navigation", { name: "Settings" })

const navLink = (page: Page, name: string) => nav(page).getByRole("link", { name, exact: true })

const profileForm = (page: Page) => page.getByRole("form", { name: "Profile" })

const notificationsForm = (page: Page) => page.getByRole("form", { name: "Notifications" })

const saveStatus = (page: Page) => page.getByRole("status", { name: "Save status" })

const sessionList = (page: Page) => page.getByRole("list", { name: "Sessions" })

const sessionCount = (page: Page) => page.getByRole("status", { name: "Session count" })

const alertSaying = (page: Page, text: string) => page.getByRole("alert").filter({ hasText: text }).first()

const field = (page: Page, name: string) => profileForm(page).getByRole("textbox", { name, exact: true })

const toggle = (page: Page, name: string) => notificationsForm(page).getByRole("switch", { name, exact: true })

const openProfile = async (page: Page) => {
  await page.goto("/settings/profile")
  await expect(page.getByRole("heading", { level: 2, name: "Profile" })).toBeVisible()
}

const openNotifications = async (page: Page) => {
  await page.goto("/settings/notifications")
  await expect(page.getByRole("heading", { level: 2, name: "Notifications" })).toBeVisible()
}

const openSessions = async (page: Page) => {
  await page.goto("/settings/security/sessions")
  await expect(page.getByRole("heading", { level: 2, name: "Sessions" })).toBeVisible()
}

test("the root address goes to the profile page inside the frame", async ({ page }) => {
  await page.goto("/")

  await expect(page).toHaveURL(/\/settings\/profile$/)
  await expect(page.getByRole("heading", { level: 1, name: "Settings" })).toBeVisible()
  await expect(page.getByRole("heading", { level: 2, name: "Profile" })).toBeVisible()
  await expect(page.getByText("Signed in as Ada Lovelace")).toBeVisible()
  await expect(nav(page).getByRole("link")).toHaveText(["Profile", "Notifications", "Sessions"])
  await expect(navLink(page, "Profile")).toHaveAttribute("aria-current", "page")
  await expect(navLink(page, "Notifications")).not.toHaveAttribute("aria-current")
  await expect(navLink(page, "Sessions")).not.toHaveAttribute("aria-current")
})

test("/settings and /settings/security are replaced by their first page", async ({ page }) => {
  await page.goto("/settings")
  await expect(page).toHaveURL(/\/settings\/profile$/)
  await expect(page.getByRole("heading", { level: 2, name: "Profile" })).toBeVisible()

  await page.goto("/settings/security")
  await expect(page).toHaveURL(/\/settings\/security\/sessions$/)
  await expect(page.getByRole("heading", { level: 2, name: "Sessions" })).toBeVisible()
  await expect(navLink(page, "Sessions")).toHaveAttribute("aria-current", "page")
  await expect(navLink(page, "Profile")).not.toHaveAttribute("aria-current")
})

test("an unknown settings address shows Not found inside the frame", async ({ page }) => {
  await page.goto("/settings/billing")

  await expect(page.getByRole("heading", { level: 1, name: "Settings" })).toBeVisible()
  await expect(page.getByRole("heading", { level: 2, name: "Not found" })).toBeVisible()
  await expect(page.getByText("There is no settings page here.")).toBeVisible()
  await expect(nav(page).getByRole("link")).toHaveCount(3)
})

test("the links move between pages and mark the current one", async ({ page }) => {
  await openProfile(page)

  await navLink(page, "Notifications").click()
  await expect(page).toHaveURL(/\/settings\/notifications$/)
  await expect(page.getByRole("heading", { level: 2, name: "Notifications" })).toBeVisible()
  await expect(navLink(page, "Notifications")).toHaveAttribute("aria-current", "page")
  await expect(navLink(page, "Profile")).not.toHaveAttribute("aria-current")

  await navLink(page, "Sessions").click()
  await expect(page).toHaveURL(/\/settings\/security\/sessions$/)
  await expect(page.getByRole("heading", { level: 2, name: "Sessions" })).toBeVisible()
  await expect(navLink(page, "Sessions")).toHaveAttribute("aria-current", "page")

  await navLink(page, "Profile").click()
  await expect(page).toHaveURL(/\/settings\/profile$/)
  await expect(page.getByRole("heading", { level: 2, name: "Profile" })).toBeVisible()
})

test("the profile form starts with the server's values and an empty status", async ({ page }) => {
  await openProfile(page)

  await expect(field(page, "Display name")).toHaveValue("Ada Lovelace")
  await expect(field(page, "Email")).toHaveValue("ada@example.test")
  await expect(field(page, "Bio")).toHaveValue("Mathematician and writer.")
  await expect(profileForm(page).getByRole("button", { name: "Save profile" })).toBeEnabled()
  await expect(saveStatus(page)).toHaveText("")
})

test("an invalid profile shows both problems and saves nothing", async ({ page }) => {
  await openProfile(page)

  await field(page, "Display name").fill("   ")
  await field(page, "Email").fill("nobody")
  await profileForm(page).getByRole("button", { name: "Save profile" }).click()

  await expect(alertSaying(page, "Display name is required")).toBeVisible()
  await expect(alertSaying(page, "Email must contain @")).toBeVisible()
  await expect(saveStatus(page)).not.toHaveText("Saving…")
  await expect(page.getByText("Signed in as Ada Lovelace")).toBeVisible()
})

test("a valid profile saves after a wait and updates the frame", async ({ page }) => {
  await openProfile(page)

  await field(page, "Display name").fill("Ada King")
  await field(page, "Bio").fill("Wrote the first program.")
  await expect(page.getByText("Signed in as Ada Lovelace")).toBeVisible()

  const save = profileForm(page).getByRole("button", { name: "Save profile" })

  await save.click()
  await expect(save).toBeDisabled()
  await expect(saveStatus(page)).toHaveText("Saving…")
  await expect(page.getByText("Signed in as Ada Lovelace")).toBeVisible()

  await expect(saveStatus(page)).toHaveText("Profile saved")
  await expect(save).toBeEnabled()
  await expect(page.getByText("Signed in as Ada King")).toBeVisible()

  await navLink(page, "Notifications").click()
  await expect(page.getByRole("dialog", { name: "Unsaved changes" })).toHaveCount(0)
  await expect(page).toHaveURL(/\/settings\/notifications$/)
  await expect(page.getByText("Signed in as Ada King")).toBeVisible()

  await navLink(page, "Profile").click()
  await expect(field(page, "Display name")).toHaveValue("Ada King")
  await expect(field(page, "Email")).toHaveValue("ada@example.test")
  await expect(field(page, "Bio")).toHaveValue("Wrote the first program.")
})

test("Enter in a single-line field saves the profile", async ({ page }) => {
  await openProfile(page)

  await field(page, "Display name").fill("Countess Lovelace")
  await field(page, "Display name").press("Enter")

  await expect(saveStatus(page)).toHaveText("Profile saved")
  await expect(page.getByText("Signed in as Countess Lovelace")).toBeVisible()
})

test("the server refuses a taken email and the typed values stay", async ({ page }) => {
  await openProfile(page)

  await field(page, "Display name").fill("Someone")
  await field(page, "Email").fill("taken@example.test")
  const save = profileForm(page).getByRole("button", { name: "Save profile" })
  await save.click()
  await expect(save).toBeDisabled()

  await expect(alertSaying(page, "That email is already in use")).toBeVisible()
  await expect(save).toBeEnabled()
  await expect(saveStatus(page)).toHaveText("")
  await expect(field(page, "Display name")).toHaveValue("Someone")
  await expect(field(page, "Email")).toHaveValue("taken@example.test")
  await expect(page.getByText("Signed in as Ada Lovelace")).toBeVisible()
})

test("a failed save still counts as unsaved changes", async ({ page }) => {
  await openProfile(page)

  await field(page, "Email").fill("taken@example.test")
  await profileForm(page).getByRole("button", { name: "Save profile" }).click()
  await expect(alertSaying(page, "That email is already in use")).toBeVisible()

  await navLink(page, "Sessions").click()
  await expect(page.getByRole("dialog", { name: "Unsaved changes" })).toBeVisible()
})

test("changing a field after a save empties the status", async ({ page }) => {
  await openProfile(page)

  await field(page, "Bio").fill("Poetical science.")
  await profileForm(page).getByRole("button", { name: "Save profile" }).click()
  await expect(saveStatus(page)).toHaveText("Profile saved")

  await field(page, "Bio").fill("Poetical science!")
  await expect(saveStatus(page)).toHaveText("")
})

test("notification switches start from the server, flip, and save", async ({ page }) => {
  await openNotifications(page)

  await expect(notificationsForm(page).getByRole("switch")).toHaveCount(4)
  await expect(toggle(page, "Comments")).toBeChecked()
  await expect(toggle(page, "Mentions")).toBeChecked()
  await expect(toggle(page, "Weekly summary")).not.toBeChecked()
  await expect(toggle(page, "Product news")).not.toBeChecked()
  await expect(saveStatus(page)).toHaveText("")

  await toggle(page, "Mentions").click()
  await toggle(page, "Weekly summary").click()
  await expect(toggle(page, "Mentions")).not.toBeChecked()
  await expect(toggle(page, "Weekly summary")).toBeChecked()

  const save = notificationsForm(page).getByRole("button", { name: "Save notifications" })

  await save.click()
  await expect(save).toBeDisabled()
  await expect(saveStatus(page)).toHaveText("Saving…")
  await expect(saveStatus(page)).toHaveText("Notifications saved")
  await expect(save).toBeEnabled()

  await toggle(page, "Product news").click()
  await expect(saveStatus(page)).toHaveText("")
  await toggle(page, "Product news").click()

  await navLink(page, "Profile").click()
  await expect(page.getByRole("dialog", { name: "Unsaved changes" })).toHaveCount(0)
  await expect(page).toHaveURL(/\/settings\/profile$/)

  await navLink(page, "Notifications").click()
  await expect(toggle(page, "Comments")).toBeChecked()
  await expect(toggle(page, "Mentions")).not.toBeChecked()
  await expect(toggle(page, "Weekly summary")).toBeChecked()
  await expect(toggle(page, "Product news")).not.toBeChecked()
})

test("leaving with unsaved profile changes asks; Stay and Escape keep them, Leave drops them", async ({ page }) => {
  await openProfile(page)

  await field(page, "Display name").fill("Changed Name")

  const dialog = page.getByRole("dialog", { name: "Unsaved changes" })

  await navLink(page, "Notifications").click()
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText("You have unsaved changes. Leave this page?")
  expect(await dialog.evaluate((node) => node.contains(document.activeElement))).toBe(true)
  await dialog.getByRole("button", { name: "Stay" }).click()
  await expect(dialog).toBeHidden()
  await expect(page).toHaveURL(/\/settings\/profile$/)
  await expect(field(page, "Display name")).toHaveValue("Changed Name")

  await navLink(page, "Sessions").click()
  await expect(dialog).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
  await expect(page).toHaveURL(/\/settings\/profile$/)
  await expect(field(page, "Display name")).toHaveValue("Changed Name")

  await navLink(page, "Notifications").click()
  await dialog.getByRole("button", { name: "Leave" }).click()
  await expect(dialog).toBeHidden()
  await expect(page).toHaveURL(/\/settings\/notifications$/)
  await expect(page.getByRole("heading", { level: 2, name: "Notifications" })).toBeVisible()
  await expect(page.getByText("Signed in as Ada Lovelace")).toBeVisible()

  await navLink(page, "Profile").click()
  await expect(dialog).toHaveCount(0)
  await expect(field(page, "Display name")).toHaveValue("Ada Lovelace")
})

test("leaving with unsaved notification changes asks, and Leave drops them", async ({ page }) => {
  await openNotifications(page)

  await toggle(page, "Product news").click()
  await navLink(page, "Sessions").click()

  const dialog = page.getByRole("dialog", { name: "Unsaved changes" })

  await expect(dialog).toBeVisible()
  await dialog.getByRole("button", { name: "Leave" }).click()
  await expect(page).toHaveURL(/\/settings\/security\/sessions$/)

  await navLink(page, "Notifications").click()
  await expect(toggle(page, "Product news")).not.toBeChecked()
})

test("changing a value and changing it back leaves nothing unsaved", async ({ page }) => {
  await openNotifications(page)

  await toggle(page, "Comments").click()
  await toggle(page, "Comments").click()
  await navLink(page, "Profile").click()

  await expect(page).toHaveURL(/\/settings\/profile$/)
  await expect(page.getByRole("dialog", { name: "Unsaved changes" })).toHaveCount(0)

  await field(page, "Display name").fill("Other")
  await field(page, "Display name").fill("Ada Lovelace")
  await navLink(page, "Sessions").click()

  await expect(page).toHaveURL(/\/settings\/security\/sessions$/)
  await expect(page.getByRole("dialog", { name: "Unsaved changes" })).toHaveCount(0)
})

test("the link to the page already shown does nothing, even with unsaved changes", async ({ page }) => {
  await openProfile(page)

  await field(page, "Bio").fill("Draft")
  await navLink(page, "Profile").click()

  await expect(page.getByRole("dialog", { name: "Unsaved changes" })).toHaveCount(0)
  await expect(page).toHaveURL(/\/settings\/profile$/)
  await expect(field(page, "Bio")).toHaveValue("Draft")
})

test("the sessions page lists the three sessions; only others can be revoked", async ({ page }) => {
  await openSessions(page)

  await expect(sessionCount(page)).toHaveText("3")

  const items = sessionList(page).getByRole("listitem")

  await expect(items).toHaveCount(3)
  await expect(items.nth(0)).toContainText("Firefox on Linux")
  await expect(items.nth(0)).toContainText("Berlin")
  await expect(items.nth(0)).toContainText("This device")
  await expect(items.nth(0).getByRole("button")).toHaveCount(0)
  await expect(items.nth(1)).toContainText("Safari on iPhone")
  await expect(items.nth(1)).toContainText("Hamburg")
  await expect(items.nth(1)).toContainText("Last active 2 hours ago")
  await expect(items.nth(1).getByRole("button", { name: "Revoke Safari on iPhone" })).toBeVisible()
  await expect(items.nth(2)).toContainText("Chrome on Windows")
  await expect(items.nth(2)).toContainText("Munich")
  await expect(items.nth(2)).toContainText("Last active 3 days ago")
  await expect(items.nth(2).getByRole("button", { name: "Revoke Chrome on Windows" })).toBeVisible()
})

test("Cancel and Escape close the revoke dialog, change nothing and return focus", async ({ page }) => {
  await openSessions(page)

  const opener = page.getByRole("button", { name: "Revoke Chrome on Windows" })
  const dialog = page.getByRole("dialog", { name: "Revoke session" })

  await opener.click()
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText("Revoke Chrome on Windows? That device will be signed out.")
  expect(await dialog.evaluate((node) => node.contains(document.activeElement))).toBe(true)
  await dialog.getByRole("button", { name: "Cancel" }).click()
  await expect(dialog).toBeHidden()
  await expect(opener).toBeFocused()
  await expect(sessionCount(page)).toHaveText("3")

  await opener.click()
  await expect(dialog).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
  await expect(opener).toBeFocused()
  await expect(sessionList(page).getByRole("listitem")).toHaveCount(3)
})

test("revoking waits for the server, then removes the session for good", async ({ page }) => {
  await openSessions(page)

  await page.getByRole("button", { name: "Revoke Safari on iPhone" }).click()

  const dialog = page.getByRole("dialog", { name: "Revoke session" })

  await expect(dialog).toContainText("Revoke Safari on iPhone? That device will be signed out.")
  await dialog.getByRole("button", { name: "Revoke", exact: true }).click()
  await expect(dialog.getByRole("button", { name: "Revoke", exact: true })).toBeDisabled()
  await expect(dialog.getByRole("button", { name: "Cancel" })).toBeDisabled()
  await expect(dialog).toBeVisible()

  await expect(dialog).toBeHidden()
  await expect(sessionCount(page)).toHaveText("2")

  const items = sessionList(page).getByRole("listitem")

  await expect(items).toHaveCount(2)
  await expect(items.nth(0)).toContainText("Firefox on Linux")
  await expect(items.nth(1)).toContainText("Chrome on Windows")
  await expect(sessionList(page)).not.toContainText("Safari on iPhone")

  await navLink(page, "Profile").click()
  await expect(page.getByRole("heading", { level: 2, name: "Profile" })).toBeVisible()
  await navLink(page, "Sessions").click()
  await expect(sessionCount(page)).toHaveText("2")
  await expect(sessionList(page)).not.toContainText("Safari on iPhone")
})
