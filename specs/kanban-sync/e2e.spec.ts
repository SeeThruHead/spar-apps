import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const column = (page: Page, name: string) => page.getByRole("region", { name, exact: true })

const cards = (page: Page, name: string) => column(page, name).getByRole("listitem")

const pending = (page: Page) => page.getByRole("status", { name: "Pending moves" })

const online = (page: Page) => page.getByRole("switch", { name: "Online" })

const log = (page: Page) => page.getByRole("list", { name: "Sync log" }).getByRole("listitem")

const move = (page: Page, title: string, to: string) =>
  page.getByRole("button", { name: `Move ${title} to ${to}`, exact: true }).click()

const lockedToast = (page: Page, title: string) =>
  page.getByRole("alert").filter({ hasText: `Could not move ${title}: it is locked by Sam. The move was undone.` })

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Board" })).toBeVisible()
})

test("shows the three columns with their starting cards", async ({ page }) => {
  await expect(page.getByRole("region")).toHaveCount(3)
  await expect(column(page, "To do").getByRole("heading", { level: 2 })).toHaveText("To do")
  await expect(column(page, "Doing").getByRole("heading", { level: 2 })).toHaveText("Doing")
  await expect(column(page, "Done").getByRole("heading", { level: 2 })).toHaveText("Done")

  await expect(cards(page, "To do")).toHaveCount(3)
  await expect(cards(page, "To do").nth(0)).toContainText("Write report")
  await expect(cards(page, "To do").nth(1)).toContainText("Fix login bug")
  await expect(cards(page, "To do").nth(2)).toContainText("Plan sprint")
  await expect(cards(page, "Doing")).toHaveCount(1)
  await expect(cards(page, "Doing").nth(0)).toContainText("Review design")
  await expect(cards(page, "Done")).toHaveCount(1)
  await expect(cards(page, "Done").nth(0)).toContainText("Set up CI")

  await expect(online(page)).toBeChecked()
  await expect(pending(page)).toHaveText("0")
  await expect(log(page)).toHaveCount(0)
})

test("each card has a move button for each neighbouring column only", async ({ page }) => {
  const first = cards(page, "To do").nth(0)

  await expect(first.getByRole("button", { name: "Move Write report to Doing", exact: true })).toBeVisible()
  await expect(first.getByRole("button")).toHaveCount(1)

  const doing = cards(page, "Doing").nth(0)

  await expect(doing.getByRole("button", { name: "Move Review design to To do", exact: true })).toBeVisible()
  await expect(doing.getByRole("button", { name: "Move Review design to Done", exact: true })).toBeVisible()
  await expect(doing.getByRole("button")).toHaveCount(2)

  const done = cards(page, "Done").nth(0)

  await expect(done.getByRole("button", { name: "Move Set up CI to Doing", exact: true })).toBeVisible()
  await expect(done.getByRole("button")).toHaveCount(1)
})

test("the switch turns off and on", async ({ page }) => {
  await online(page).click()
  await expect(online(page)).not.toBeChecked()
  await online(page).click()
  await expect(online(page)).toBeChecked()
})

test("an online move shows at once, is sent and accepted", async ({ page }) => {
  await move(page, "Write report", "Doing")

  await expect(cards(page, "To do")).toHaveCount(2)
  await expect(cards(page, "Doing")).toHaveCount(2)
  await expect(cards(page, "Doing").nth(0)).toContainText("Review design")
  await expect(cards(page, "Doing").nth(1)).toContainText("Write report")
  await expect(pending(page)).toHaveText("1")

  await expect(log(page)).toHaveText(["Accepted: Write report to Doing"])
  await expect(pending(page)).toHaveText("0")
  await expect(cards(page, "Doing").nth(1)).toContainText("Write report")
  await expect(cards(page, "Doing").nth(1).getByRole("button", { name: "Move Write report to Done", exact: true })).toBeVisible()
})

test("a move of a locked card is undone with a toast", async ({ page }) => {
  await move(page, "Review design", "Done")

  await expect(cards(page, "Done")).toHaveCount(2)
  await expect(cards(page, "Done").nth(1)).toContainText("Review design")
  await expect(cards(page, "Doing")).toHaveCount(0)

  await expect(log(page)).toHaveText(["Refused: Review design to Done"])
  await expect(pending(page)).toHaveText("0")
  await expect(cards(page, "Doing")).toHaveCount(1)
  await expect(cards(page, "Doing").nth(0)).toContainText("Review design")
  await expect(cards(page, "Done")).toHaveCount(1)
  await expect(cards(page, "Done").nth(0)).toContainText("Set up CI")

  const toast = lockedToast(page, "Review design")

  await expect(toast).toBeVisible()
  await toast.getByRole("button", { name: "Dismiss" }).click()
  await expect(toast).toHaveCount(0)
})

test("offline moves are queued and sent in order once back online", async ({ page }) => {
  await online(page).click()
  await move(page, "Write report", "Doing")
  await move(page, "Plan sprint", "Doing")
  await move(page, "Write report", "Done")

  await expect(pending(page)).toHaveText("3")
  await expect(cards(page, "To do")).toHaveCount(1)
  await expect(cards(page, "To do").nth(0)).toContainText("Fix login bug")
  await expect(cards(page, "Doing")).toHaveCount(2)
  await expect(cards(page, "Doing").nth(0)).toContainText("Review design")
  await expect(cards(page, "Doing").nth(1)).toContainText("Plan sprint")
  await expect(cards(page, "Done")).toHaveCount(2)
  await expect(cards(page, "Done").nth(1)).toContainText("Write report")

  await page.waitForTimeout(1000)
  await expect(log(page)).toHaveCount(0)
  await expect(pending(page)).toHaveText("3")

  await online(page).click()

  await expect(log(page)).toHaveText([
    "Accepted: Write report to Doing",
    "Accepted: Plan sprint to Doing",
    "Accepted: Write report to Done",
  ])
  await expect(pending(page)).toHaveText("0")
  await expect(cards(page, "Done").nth(1)).toContainText("Write report")
})

test("a refused queued move drops the later moves of the same card", async ({ page }) => {
  await online(page).click()
  await move(page, "Review design", "To do")
  await move(page, "Write report", "Doing")
  await move(page, "Review design", "Doing")

  await expect(pending(page)).toHaveText("3")

  await online(page).click()

  await expect(log(page)).toHaveText(["Refused: Review design to To do", "Accepted: Write report to Doing"])
  await expect(pending(page)).toHaveText("0")
  await page.waitForTimeout(800)
  await expect(log(page)).toHaveCount(2)
  await expect(lockedToast(page, "Review design")).toHaveCount(1)
  await expect(page.getByRole("alert")).toHaveCount(1)
  await expect(cards(page, "Doing").filter({ hasText: "Review design" })).toHaveCount(1)
  await expect(cards(page, "Doing").filter({ hasText: "Write report" })).toHaveCount(1)
  await expect(cards(page, "To do")).toHaveCount(2)
})

test("going offline lets the sent move finish but holds the rest", async ({ page }) => {
  await move(page, "Write report", "Doing")
  await move(page, "Plan sprint", "Doing")
  await online(page).click()

  await expect(log(page)).toHaveText(["Accepted: Write report to Doing"])
  await page.waitForTimeout(800)
  await expect(log(page)).toHaveCount(1)
  await expect(pending(page)).toHaveText("1")

  await online(page).click()
  await expect(log(page)).toHaveText(["Accepted: Write report to Doing", "Accepted: Plan sprint to Doing"])
  await expect(pending(page)).toHaveText("0")
})

test("the board, the outbox and the switch survive a reload", async ({ page }) => {
  await move(page, "Write report", "Doing")
  await expect(log(page)).toHaveCount(1)
  await expect(pending(page)).toHaveText("0")

  await online(page).click()
  await move(page, "Plan sprint", "Doing")
  await expect(pending(page)).toHaveText("1")

  await page.reload()
  await expect(page.getByRole("heading", { level: 1, name: "Board" })).toBeVisible()

  await expect(online(page)).not.toBeChecked()
  await expect(pending(page)).toHaveText("1")
  await expect(log(page)).toHaveCount(0)
  await expect(cards(page, "To do")).toHaveCount(1)
  await expect(cards(page, "Doing")).toHaveCount(3)
  await expect(cards(page, "Doing").nth(0)).toContainText("Review design")
  await expect(cards(page, "Doing").nth(1)).toContainText("Write report")
  await expect(cards(page, "Doing").nth(2)).toContainText("Plan sprint")

  await online(page).click()
  await expect(log(page)).toHaveText(["Accepted: Plan sprint to Doing"])
  await expect(pending(page)).toHaveText("0")

  await page.reload()
  await expect(online(page)).toBeChecked()
  await expect(pending(page)).toHaveText("0")
  await expect(cards(page, "Doing")).toHaveCount(3)
  await page.waitForTimeout(800)
  await expect(log(page)).toHaveCount(0)
})

test("waiting moves are sent on their own after a reload with the switch on", async ({ page }) => {
  await online(page).click()
  await move(page, "Set up CI", "Doing")
  await expect(pending(page)).toHaveText("1")

  await online(page).click()
  await page.reload()

  await expect(log(page)).toHaveText(["Accepted: Set up CI to Doing"])
  await expect(pending(page)).toHaveText("0")
  await expect(cards(page, "Doing").nth(1)).toContainText("Set up CI")
})
