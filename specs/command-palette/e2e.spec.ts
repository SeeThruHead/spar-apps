import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const opener = (page: Page) => page.getByRole("button", { name: "Command palette" })

const palette = (page: Page) => page.getByRole("dialog", { name: "Command palette" })

const filter = (page: Page) => palette(page).getByRole("textbox", { name: "Filter commands" })

const commands = (page: Page) => palette(page).getByRole("listbox", { name: "Commands" })

const options = (page: Page) => commands(page).getByRole("option")

const active = (page: Page) => commands(page).getByRole("option", { selected: true })

const toast = (page: Page) => page.getByRole("status", { name: "Notification" })

const files = (page: Page) => page.getByRole("list", { name: "Files" }).getByRole("listitem")

const openByButton = async (page: Page) => {
  await opener(page).click()
  await expect(palette(page)).toBeVisible()
}

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Workspace" })).toBeVisible()
})

test("shows the starting workspace with no palette and no toast", async ({ page }) => {
  await expect(files(page)).toHaveText(["README.md", "notes.txt"])
  await expect(page.getByText("Theme: Light", { exact: true })).toBeVisible()
  await expect(page.getByText("Signed in as Ada Lovelace", { exact: true })).toBeVisible()
  await expect(opener(page)).toBeVisible()
  await expect(palette(page)).toBeHidden()
  await expect(toast(page)).toHaveCount(0)
})

test("the button opens the palette with all commands, the first active and focus in the filter", async ({ page }) => {
  await openByButton(page)

  await expect(filter(page)).toBeFocused()
  await expect(filter(page)).toHaveValue("")
  await expect(options(page)).toHaveText(["New file", "Open settings", "Toggle theme", "Sign out"])
  await expect(active(page)).toHaveCount(1)
  await expect(active(page)).toHaveText("New file")
  await expect(commands(page).getByRole("option", { name: "Open settings" })).toHaveAttribute("aria-selected", "false")
})

test("Ctrl+K opens the palette from anywhere on the page", async ({ page }) => {
  await page.keyboard.press("Control+k")

  await expect(palette(page)).toBeVisible()
  await expect(filter(page)).toBeFocused()
  await expect(options(page)).toHaveCount(4)
})

test("Ctrl+K while open keeps the palette open and the filter text", async ({ page }) => {
  await openByButton(page)
  await filter(page).fill("set")
  await page.keyboard.press("Control+k")

  await expect(palette(page)).toBeVisible()
  await expect(filter(page)).toHaveValue("set")
  await expect(options(page)).toHaveText(["Open settings"])
})

test("filtering ignores case and surrounding spaces", async ({ page }) => {
  await openByButton(page)

  await filter(page).fill("T")
  await expect(options(page)).toHaveText(["Open settings", "Toggle theme", "Sign out"])
  await expect(active(page)).toHaveText("Open settings")

  await filter(page).fill("FILE")
  await expect(options(page)).toHaveText(["New file"])

  await filter(page).fill("  theme  ")
  await expect(options(page)).toHaveText(["Toggle theme"])
  await expect(active(page)).toHaveText("Toggle theme")
})

test("no match shows a message and Enter does nothing", async ({ page }) => {
  await openByButton(page)
  await filter(page).fill("xyz")

  await expect(options(page)).toHaveCount(0)
  await expect(palette(page)).toContainText("No matching commands")

  await page.keyboard.press("Enter")
  await expect(palette(page)).toBeVisible()
  await expect(toast(page)).toHaveCount(0)
})

test("arrow keys move the active option and wrap around, focus stays in the filter", async ({ page }) => {
  await openByButton(page)

  await page.keyboard.press("ArrowUp")
  await expect(active(page)).toHaveText("Sign out")
  await expect(filter(page)).toBeFocused()

  await page.keyboard.press("ArrowDown")
  await expect(active(page)).toHaveText("New file")

  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("ArrowDown")
  await expect(active(page)).toHaveText("Toggle theme")
  await expect(active(page)).toHaveCount(1)
  await expect(filter(page)).toBeFocused()

  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("ArrowDown")
  await expect(active(page)).toHaveText("New file")
})

test("changing the filter makes the first shown option active again", async ({ page }) => {
  await openByButton(page)
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("ArrowDown")
  await expect(active(page)).toHaveText("Toggle theme")

  await filter(page).pressSequentially("e")

  await expect(options(page)).toHaveText(["New file", "Open settings", "Toggle theme"])
  await expect(active(page)).toHaveText("New file")
})

test("Enter runs the active command, closes the palette, returns focus and shows a toast", async ({ page }) => {
  await openByButton(page)
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Enter")

  await expect(palette(page)).toBeHidden()
  await expect(opener(page)).toBeFocused()
  await expect(toast(page)).toHaveText("Settings opened")
  await expect(files(page)).toHaveCount(2)
  await expect(page.getByText("Theme: Light", { exact: true })).toBeVisible()
})

test("New file adds numbered files", async ({ page }) => {
  await openByButton(page)
  await page.keyboard.press("Enter")
  await expect(toast(page)).toHaveText("Created Untitled 1")
  await expect(files(page)).toHaveText(["README.md", "notes.txt", "Untitled 1"])

  await openByButton(page)
  await filter(page).fill("new")
  await page.keyboard.press("Enter")
  await expect(toast(page)).toHaveText("Created Untitled 2")
  await expect(files(page)).toHaveText(["README.md", "notes.txt", "Untitled 1", "Untitled 2"])
})

test("Toggle theme switches to dark and back to light", async ({ page }) => {
  await openByButton(page)
  await filter(page).fill("T")
  await page.keyboard.press("ArrowDown")
  await expect(active(page)).toHaveText("Toggle theme")
  await page.keyboard.press("Enter")

  await expect(page.getByText("Theme: Dark", { exact: true })).toBeVisible()
  await expect(toast(page)).toHaveText("Switched to dark theme")

  await openByButton(page)
  await commands(page).getByRole("option", { name: "Toggle theme" }).click()

  await expect(palette(page)).toBeHidden()
  await expect(page.getByText("Theme: Light", { exact: true })).toBeVisible()
  await expect(toast(page)).toHaveText("Switched to light theme")
})

test("clicking Sign out signs out, and running it again keeps it so", async ({ page }) => {
  await openByButton(page)
  await commands(page).getByRole("option", { name: "Sign out" }).click()

  await expect(palette(page)).toBeHidden()
  await expect(page.getByText("Signed out", { exact: true })).toBeVisible()
  await expect(page.getByText("Signed in as Ada Lovelace", { exact: true })).toHaveCount(0)
  await expect(toast(page)).toHaveText("You have been signed out")

  await openByButton(page)
  await page.keyboard.press("ArrowUp")
  await page.keyboard.press("Enter")
  await expect(page.getByText("Signed out", { exact: true })).toBeVisible()
  await expect(toast(page)).toHaveText("You have been signed out")
})

test("Escape closes without running and returns focus to the button", async ({ page }) => {
  await openByButton(page)
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Escape")

  await expect(palette(page)).toBeHidden()
  await expect(opener(page)).toBeFocused()
  await expect(toast(page)).toHaveCount(0)
  await expect(page.getByText("Theme: Light", { exact: true })).toBeVisible()
})

test("closing after Ctrl+K returns focus to what was focused before", async ({ page }) => {
  await opener(page).focus()
  await page.keyboard.press("Control+k")
  await expect(palette(page)).toBeVisible()
  await expect(filter(page)).toBeFocused()

  await page.keyboard.press("Escape")
  await expect(palette(page)).toBeHidden()
  await expect(opener(page)).toBeFocused()
})

test("reopening starts with an empty filter and the first option active", async ({ page }) => {
  await openByButton(page)
  await filter(page).fill("sign")
  await page.keyboard.press("Escape")

  await openByButton(page)
  await expect(filter(page)).toHaveValue("")
  await expect(filter(page)).toBeFocused()
  await expect(options(page)).toHaveCount(4)
  await expect(active(page)).toHaveText("New file")
})

test("a toast disappears after about 3000 ms", async ({ page }) => {
  await openByButton(page)
  await filter(page).fill("settings")
  await page.keyboard.press("Enter")

  await expect(toast(page)).toHaveText("Settings opened")
  await page.waitForTimeout(1500)
  await expect(toast(page)).toBeVisible()
  await expect(toast(page)).toHaveCount(0, { timeout: 4000 })
})

test("a new toast replaces the current one and restarts the 3000 ms", async ({ page }) => {
  await openByButton(page)
  await filter(page).fill("settings")
  await page.keyboard.press("Enter")
  await expect(toast(page)).toHaveText("Settings opened")

  await page.waitForTimeout(2000)
  await openByButton(page)
  await filter(page).fill("theme")
  await page.keyboard.press("Enter")

  await expect(toast(page)).toHaveCount(1)
  await expect(toast(page)).toHaveText("Switched to dark theme")

  await page.waitForTimeout(1500)
  await expect(toast(page)).toHaveText("Switched to dark theme")
  await expect(toast(page)).toHaveCount(0, { timeout: 4000 })
})
