import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const messages = (page: Page) => page.getByRole("list", { name: "Messages" })

const items = (page: Page) => messages(page).getByRole("listitem")

const inboxUnread = (page: Page) => page.getByRole("status", { name: "Inbox unread" })

const archiveUnread = (page: Page) => page.getByRole("status", { name: "Archive unread" })

const sync = (page: Page) => page.getByRole("status", { name: "Sync" })

const toast = (page: Page) => page.getByRole("status", { name: "Notification" })

const folderButton = (page: Page, name: "Inbox" | "Archive") => page.getByRole("button", { name, exact: true })

const archiveButton = (page: Page, subject: string) =>
  page.getByRole("button", { name: `Archive ${subject}`, exact: true })

const waitForList = async (page: Page) => {
  await expect(page.getByRole("heading", { level: 1, name: "Mail" })).toBeVisible()
  await expect(inboxUnread(page)).toBeVisible()
}

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await waitForList(page)
})

test("shows the Inbox with its three messages, unread markers and counts", async ({ page }) => {
  await expect(folderButton(page, "Inbox")).toHaveAttribute("aria-pressed", "true")
  await expect(folderButton(page, "Archive")).toHaveAttribute("aria-pressed", "false")
  await expect(inboxUnread(page)).toHaveText("2")
  await expect(archiveUnread(page)).toHaveText("1")
  await expect(sync(page)).toHaveText("All changes saved")

  await expect(items(page)).toHaveCount(3)
  await expect(items(page).nth(0).getByRole("link")).toHaveAccessibleName("Engine notes")
  await expect(items(page).nth(0)).toContainText("Ada Lovelace")
  await expect(items(page).nth(0)).toContainText("Unread")
  await expect(items(page).nth(1).getByRole("link")).toHaveAccessibleName("Compiler meeting")
  await expect(items(page).nth(1)).toContainText("Grace Hopper")
  await expect(items(page).nth(1)).toContainText("Unread")
  await expect(items(page).nth(2).getByRole("link")).toHaveAccessibleName("Lunch on Friday")
  await expect(items(page).nth(2)).toContainText("Alan Turing")
  await expect(items(page).nth(2)).not.toContainText("Unread")
  await expect(archiveButton(page, "Engine notes")).toBeVisible()
  await expect(archiveButton(page, "Lunch on Friday")).toBeVisible()
})

test("the Archive folder shows its two messages without archive buttons", async ({ page }) => {
  await folderButton(page, "Archive").click()

  await expect(folderButton(page, "Archive")).toHaveAttribute("aria-pressed", "true")
  await expect(folderButton(page, "Inbox")).toHaveAttribute("aria-pressed", "false")
  await expect(page).toHaveURL(/\/$/)
  await expect(items(page)).toHaveCount(2)
  await expect(items(page).nth(0).getByRole("link")).toHaveAccessibleName("Trajectory figures")
  await expect(items(page).nth(0)).toContainText("Katherine Johnson")
  await expect(items(page).nth(0)).toContainText("Unread")
  await expect(items(page).nth(1).getByRole("link")).toHaveAccessibleName("Old thread")
  await expect(items(page).nth(1)).toContainText("Edsger Dijkstra")
  await expect(items(page).nth(1)).not.toContainText("Unread")
  await expect(messages(page).getByRole("button")).toHaveCount(0)
})

test("opening a message shows it and marks it read, which survives a reload", async ({ page }) => {
  await page.getByRole("link", { name: "Engine notes" }).click()

  await expect(page).toHaveURL(/\/m\/1$/)
  await expect(page.getByRole("heading", { level: 1, name: "Engine notes" })).toBeVisible()
  await expect(page.getByText("From: Ada Lovelace")).toBeVisible()
  await expect(page.getByText("The analytical engine draft is attached.")).toBeVisible()

  await page.waitForTimeout(800)
  await page.getByRole("link", { name: "Back to inbox" }).click()

  await expect(page).toHaveURL(/\/$/)
  await expect(inboxUnread(page)).toHaveText("1")
  await expect(items(page).nth(0)).not.toContainText("Unread")
  await expect(items(page).nth(1)).toContainText("Unread")

  await page.reload()
  await waitForList(page)
  await expect(inboxUnread(page)).toHaveText("1")
  await expect(items(page).nth(0)).not.toContainText("Unread")
})

test("opening a message from the Archive marks it read there", async ({ page }) => {
  await folderButton(page, "Archive").click()
  await page.getByRole("link", { name: "Trajectory figures" }).click()

  await expect(page).toHaveURL(/\/m\/4$/)
  await expect(page.getByRole("heading", { level: 1, name: "Trajectory figures" })).toBeVisible()
  await expect(page.getByText("From: Katherine Johnson")).toBeVisible()

  await page.getByRole("link", { name: "Back to inbox" }).click()

  await expect(folderButton(page, "Inbox")).toHaveAttribute("aria-pressed", "true")
  await expect(archiveUnread(page)).toHaveText("0")
  await expect(inboxUnread(page)).toHaveText("2")
})

test("an unknown message id shows Message not found", async ({ page }) => {
  await page.goto("/m/99")

  await expect(page.getByRole("heading", { level: 1, name: "Message not found" })).toBeVisible()
  await expect(page.getByRole("link", { name: "Back to inbox" })).toBeVisible()
})

test("archiving moves the message at once, shows a toast and saves to the server", async ({ page }) => {
  await archiveButton(page, "Compiler meeting").click()

  await expect(items(page)).toHaveCount(2)
  await expect(messages(page)).not.toContainText("Compiler meeting")
  await expect(inboxUnread(page)).toHaveText("1")
  await expect(archiveUnread(page)).toHaveText("2")
  await expect(toast(page)).toContainText("Message archived")
  await expect(toast(page).getByRole("button", { name: "Undo" })).toBeVisible()
  await expect(sync(page)).toHaveText("Saving 1 change")

  await expect(sync(page)).toHaveText("All changes saved", { timeout: 5000 })

  await folderButton(page, "Archive").click()
  await expect(items(page)).toHaveCount(3)
  await expect(items(page).nth(0).getByRole("link")).toHaveAccessibleName("Compiler meeting")
  await expect(items(page).nth(1).getByRole("link")).toHaveAccessibleName("Trajectory figures")
  await expect(items(page).nth(2).getByRole("link")).toHaveAccessibleName("Old thread")

  await page.reload()
  await waitForList(page)
  await expect(messages(page)).not.toContainText("Compiler meeting")
  await expect(inboxUnread(page)).toHaveText("1")
  await expect(archiveUnread(page)).toHaveText("2")
})

test("Undo puts the message back in its place and the server ends up unchanged", async ({ page }) => {
  await archiveButton(page, "Compiler meeting").click()
  await toast(page).getByRole("button", { name: "Undo" }).click()

  await expect(toast(page)).toBeHidden()
  await expect(items(page)).toHaveCount(3)
  await expect(items(page).nth(1).getByRole("link")).toHaveAccessibleName("Compiler meeting")
  await expect(inboxUnread(page)).toHaveText("2")
  await expect(archiveUnread(page)).toHaveText("1")
  await expect(sync(page)).toHaveText("Saving 2 changes")

  await expect(sync(page)).toHaveText("All changes saved", { timeout: 7000 })

  await page.reload()
  await waitForList(page)
  await expect(items(page)).toHaveCount(3)
  await expect(items(page).nth(1).getByRole("link")).toHaveAccessibleName("Compiler meeting")
  await expect(archiveUnread(page)).toHaveText("1")
})

test("an archive survives a reload made while it is still being sent", async ({ page }) => {
  await archiveButton(page, "Compiler meeting").click()
  await page.reload()
  await waitForList(page)

  await expect(messages(page)).not.toContainText("Compiler meeting")
  await expect(inboxUnread(page)).toHaveText("1")
  await expect(archiveUnread(page)).toHaveText("2")
  await expect(sync(page)).toHaveText("Saving 1 change")
  await expect(toast(page)).toHaveCount(0)

  await expect(sync(page)).toHaveText("All changes saved", { timeout: 5000 })

  await page.reload()
  await waitForList(page)
  await expect(sync(page)).toHaveText("All changes saved")
  await expect(messages(page)).not.toContainText("Compiler meeting")
  await folderButton(page, "Archive").click()
  await expect(items(page).nth(0).getByRole("link")).toHaveAccessibleName("Compiler meeting")
})

test("the toast disappears 5000 ms after it appears", async ({ page }) => {
  await archiveButton(page, "Lunch on Friday").click()

  await expect(toast(page)).toContainText("Message archived")
  await page.waitForTimeout(3500)
  await expect(toast(page)).toContainText("Message archived")
  await expect(toast(page)).toHaveCount(0, { timeout: 4000 })
})

test("a second archive replaces the toast and Undo only restores the newest", async ({ page }) => {
  await archiveButton(page, "Engine notes").click()
  await archiveButton(page, "Compiler meeting").click()

  await expect(toast(page)).toHaveCount(1)
  await toast(page).getByRole("button", { name: "Undo" }).click()

  await expect(items(page)).toHaveCount(2)
  await expect(items(page).nth(0).getByRole("link")).toHaveAccessibleName("Compiler meeting")
  await expect(items(page).nth(1).getByRole("link")).toHaveAccessibleName("Lunch on Friday")
  await expect(inboxUnread(page)).toHaveText("1")
  await expect(archiveUnread(page)).toHaveText("2")
})

test("archiving every Inbox message leaves No messages", async ({ page }) => {
  await archiveButton(page, "Engine notes").click()
  await archiveButton(page, "Compiler meeting").click()
  await archiveButton(page, "Lunch on Friday").click()

  await expect(page.getByText("No messages")).toBeVisible()
  await expect(messages(page)).toHaveCount(0)
  await expect(inboxUnread(page)).toHaveText("0")
  await expect(archiveUnread(page)).toHaveText("3")
  await expect(sync(page)).toHaveText("Saving 3 changes")

  await folderButton(page, "Archive").click()
  await expect(items(page)).toHaveCount(5)
})
