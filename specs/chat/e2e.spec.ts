import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const log = (page: Page) => page.getByRole("log", { name: "Messages" })

const items = (page: Page) => log(page).getByRole("listitem")

const item = (page: Page, text: string) => items(page).filter({ hasText: text })

const composer = (page: Page) => page.getByRole("form", { name: "Send message" })

const field = (page: Page) => composer(page).getByRole("textbox", { name: "Message" })

const send = async (page: Page, text: string) => {
  await field(page).fill(text)
  await composer(page).getByRole("button", { name: "Send" }).click()
}

const distanceFromBottom = (page: Page) =>
  log(page).evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight)

const indexOf = async (page: Page, text: string) =>
  (await items(page).allTextContents()).findIndex((t) => t.includes(text))

const sendTen = async (page: Page) => {
  for (let i = 1; i <= 10; i++) await send(page, `Line ${i} of ten`)
  await expect(item(page, "Line 10 of ten")).toBeVisible()
}

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Chat room" })).toBeVisible()
})

test("shows the three starting messages in order, without status or buttons", async ({ page }) => {
  await expect(items(page).nth(0)).toContainText("Mira")
  await expect(items(page).nth(0)).toContainText("Morning, everyone.")
  await expect(items(page).nth(1)).toContainText("Tomas")
  await expect(items(page).nth(1)).toContainText("Coffee is ready in the kitchen.")
  await expect(items(page).nth(2)).toContainText("Mira")
  await expect(items(page).nth(2)).toContainText("Standup in ten minutes.")
  for (let i = 0; i < 3; i++) {
    await expect(items(page).nth(i).getByRole("button")).toHaveCount(0)
    await expect(items(page).nth(i)).not.toContainText("Sending")
    await expect(items(page).nth(i)).not.toContainText("Sent")
    await expect(items(page).nth(i)).not.toContainText("Failed")
  }
  await expect(composer(page).getByRole("button", { name: "Send" })).toBeVisible()
})

test("incoming messages arrive every two seconds in the given order", async ({ page }) => {
  await expect(items(page).nth(3)).toContainText("Has anyone seen the release notes?", { timeout: 5000 })
  await expect(items(page).nth(3)).toContainText("Tomas")
  await expect(items(page).nth(3).getByRole("button")).toHaveCount(0)
  await expect(items(page).nth(3)).not.toContainText("Sent")
  await expect(items(page).nth(4)).toContainText("They are in the shared folder.", { timeout: 5000 })
  await expect(items(page).nth(4)).toContainText("Mira")
  await expect(items(page).nth(5)).toContainText("Thanks, found them.", { timeout: 5000 })
  await expect(items(page).nth(5)).toContainText("Priya")
})

test("the incoming order starts again after the fourth message", async ({ page }) => {
  test.setTimeout(40_000)
  await expect(items(page).nth(6)).toContainText("Lunch at noon?", { timeout: 15_000 })
  await expect(items(page).nth(6)).toContainText("Tomas")
  await expect(items(page).nth(7)).toContainText("Has anyone seen the release notes?", { timeout: 5000 })
  await expect(items(page).nth(7)).toContainText("Tomas")
  await expect(item(page, "Has anyone seen the release notes?")).toHaveCount(2)
})

test("a sent message shows Sending at once, then Sent", async ({ page }) => {
  await send(page, "Hello from the test")

  const mine = item(page, "Hello from the test")

  await expect(mine).toContainText("You")
  await expect(mine).toContainText("Sending")
  await expect(field(page)).toHaveValue("")
  await expect(field(page)).toBeFocused()
  await expect(mine).toContainText("Sent")
  await expect(mine).not.toContainText("Sending")
  await expect(mine.getByRole("button")).toHaveCount(0)
})

test("Enter in the field sends, trimming spaces", async ({ page }) => {
  await field(page).fill("   Pressed enter   ")
  await field(page).press("Enter")

  await expect(item(page, "Pressed enter")).toHaveCount(1)
  await expect(item(page, "Pressed enter")).toContainText("Sent")
  await expect(field(page)).toHaveValue("")
  await expect(field(page)).toBeFocused()
})

test("an empty or blank message is not sent", async ({ page }) => {
  await send(page, "   ")
  await page.waitForTimeout(300)

  await expect(item(page, "You")).toHaveCount(0)
  await expect(item(page, "Sending")).toHaveCount(0)
})

test("every third send fails, Retry keeps the place, and retries are counted", async ({ page }) => {
  await send(page, "Alpha one")
  await send(page, "Bravo two")
  await send(page, "Charlie three")

  await expect(item(page, "Alpha one")).toContainText("Sent")
  await expect(item(page, "Bravo two")).toContainText("Sent")
  await expect(item(page, "Charlie three")).toContainText("Failed")
  await expect(item(page, "Alpha one").getByRole("button")).toHaveCount(0)
  await expect(item(page, "Charlie three").getByRole("button", { name: "Retry" })).toBeVisible()

  const before = await indexOf(page, "Charlie three")

  expect(before).toBeGreaterThan(await indexOf(page, "Bravo two"))
  expect(await indexOf(page, "Bravo two")).toBeGreaterThan(await indexOf(page, "Alpha one"))

  await item(page, "Charlie three").getByRole("button", { name: "Retry" }).click()
  await expect(item(page, "Charlie three")).toContainText("Sending")
  await expect(item(page, "Charlie three").getByRole("button", { name: "Retry" })).toHaveCount(0)
  await expect(item(page, "Charlie three")).toContainText("Sent")
  expect(await indexOf(page, "Charlie three")).toBe(before)
  await expect(item(page, "Charlie three")).toHaveCount(1)

  await send(page, "Delta four")
  await expect(item(page, "Delta four")).toContainText("Sent")
  await send(page, "Echo five")
  await expect(item(page, "Echo five")).toContainText("Failed")
  await expect(item(page, "Echo five").getByRole("button", { name: "Retry" })).toBeVisible()
})

test("the log follows the newest message while at the bottom", async ({ page }) => {
  await sendTen(page)

  expect(await log(page).evaluate((el) => el.scrollHeight - el.clientHeight)).toBeGreaterThan(40)
  await expect.poll(() => distanceFromBottom(page)).toBeLessThanOrEqual(1)

  const n = await items(page).count()

  await expect(items(page)).toHaveCount(n + 1, { timeout: 5000 })
  await expect.poll(() => distanceFromBottom(page)).toBeLessThanOrEqual(1)
})

test("incoming messages do not move the log when scrolled up", async ({ page }) => {
  await sendTen(page)
  await expect.poll(() => distanceFromBottom(page)).toBeLessThanOrEqual(1)

  const n = await items(page).count()

  await expect(items(page)).toHaveCount(n + 1, { timeout: 5000 })
  await log(page).evaluate((el) => {
    el.scrollTop = 0
  })
  await page.waitForTimeout(100)

  const m = await items(page).count()

  await expect(items(page)).toHaveCount(m + 1, { timeout: 5000 })
  await page.waitForTimeout(300)
  expect(await log(page).evaluate((el) => el.scrollTop)).toBe(0)
})

test("sending one's own message scrolls to the end even when scrolled up", async ({ page }) => {
  await sendTen(page)
  await log(page).evaluate((el) => {
    el.scrollTop = 0
  })
  await page.waitForTimeout(100)

  await send(page, "Back to the bottom")
  await expect.poll(() => distanceFromBottom(page)).toBeLessThanOrEqual(1)
})

test("the conversation survives a reload, scrolled to its end", async ({ page }) => {
  await send(page, "Remember this line")
  await expect(item(page, "Remember this line")).toContainText("Sent")
  await expect(item(page, "Has anyone seen the release notes?")).toBeVisible({ timeout: 5000 })
  await sendTen(page)
  await expect(item(page, "Line 10 of ten")).not.toContainText("Sending")

  const before = await items(page).allTextContents()

  await page.reload()
  await expect(page.getByRole("heading", { level: 1, name: "Chat room" })).toBeVisible()
  await expect(items(page).nth(before.length - 1)).toBeVisible()

  const after = await items(page).allTextContents()

  expect(after.slice(0, before.length)).toEqual(before)
  await expect(field(page)).toHaveValue("")
  await expect.poll(() => distanceFromBottom(page)).toBeLessThanOrEqual(1)
})

test("a failed message stays failed after reload and the send count starts over", async ({ page }) => {
  await send(page, "Alpha one")
  await send(page, "Bravo two")
  await send(page, "Charlie three")
  await expect(item(page, "Charlie three")).toContainText("Failed")

  await page.reload()
  await expect(item(page, "Alpha one")).toContainText("Sent")
  await expect(item(page, "Bravo two")).toContainText("Sent")
  await expect(item(page, "Charlie three")).toContainText("Failed")

  await item(page, "Charlie three").getByRole("button", { name: "Retry" }).click()
  await expect(item(page, "Charlie three")).toContainText("Sent")
})

test("a message still sending when the page is left comes back as Failed", async ({ page }) => {
  await send(page, "Caught mid flight")
  await page.reload()

  await expect(item(page, "Caught mid flight")).toContainText("Failed")
  await expect(item(page, "Caught mid flight").getByRole("button", { name: "Retry" })).toBeVisible()
  await expect(item(page, "Caught mid flight")).toContainText("You")
})

test("unreadable saved data gives the starting data", async ({ page }) => {
  await send(page, "Before the damage")
  await expect(item(page, "Before the damage")).toContainText("Sent")

  await page.addInitScript(() => {
    localStorage.setItem("chat-room.v1", "{not json")
  })
  await page.reload()

  await expect(page.getByRole("heading", { level: 1, name: "Chat room" })).toBeVisible()
  await expect(items(page).nth(0)).toContainText("Morning, everyone.")
  await expect(items(page).nth(1)).toContainText("Coffee is ready in the kitchen.")
  await expect(items(page).nth(2)).toContainText("Standup in ten minutes.")
  await expect(item(page, "Before the damage")).toHaveCount(0)

  await send(page, "After the damage")
  await expect(item(page, "After the damage")).toContainText("Sent")
})
