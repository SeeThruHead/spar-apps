import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const grid = (page: Page) => page.getByRole("grid")

const day = (page: Page, name: string) => grid(page).getByRole("gridcell", { name, exact: true })

const loading = (page: Page) => page.getByRole("status").filter({ hasText: "Loading events" })

const events = (page: Page) => page.getByRole("list", { name: "Events", exact: true })

const addButton = (page: Page) => page.getByRole("button", { name: "Add event", exact: true })

const addDialog = (page: Page) => page.getByRole("dialog", { name: "Add event" })

const eventsHeading = (page: Page, text: string) => page.getByRole("heading", { level: 2, name: text, exact: true })

const openNovember = async (page: Page) => {
  await page.goto("/2026/11")
  await expect(page.getByRole("heading", { level: 1, name: "November 2026" })).toBeVisible()
  await expect(day(page, "19 November 2026")).toContainText("3 events")
}

test("/ goes to November 2026", async ({ page }) => {
  await page.goto("/")
  await expect(page).toHaveURL(/\/2026\/11$/)
  await expect(page.getByRole("heading", { level: 1, name: "November 2026" })).toBeVisible()
})

test("shows the loading text, then the counts and today's events", async ({ page }) => {
  await page.goto("/2026/11")
  await expect(loading(page)).toBeVisible()
  await expect(addButton(page)).toBeDisabled()

  await expect(day(page, "19 November 2026")).toContainText("3 events")
  await expect(loading(page)).toHaveCount(0)
  await expect(addButton(page)).toBeEnabled()
  await expect(day(page, "3 November 2026")).toContainText("1 event")
  await expect(day(page, "27 November 2026")).toContainText("1 event")
  await expect(day(page, "20 November 2026")).toHaveText("20")

  await expect(eventsHeading(page, "Events on 19 November 2026")).toBeVisible()
  await expect(events(page).getByRole("listitem")).toHaveText(["08:30 Standup", "12:00 Lunch with Sam", "17:15 Yoga"])
})

test("lays out November 2026 Monday first with blank cells", async ({ page }) => {
  await openNovember(page)

  await expect(grid(page)).toHaveAccessibleName("November 2026")
  await expect(grid(page).getByRole("columnheader")).toHaveText(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"])
  await expect(grid(page).getByRole("row")).toHaveCount(7)
  await expect(grid(page).getByRole("gridcell")).toHaveCount(42)
  await expect(grid(page).getByRole("row").nth(1).getByRole("gridcell")).toHaveText(["", "", "", "", "", "", "1"])
  await expect(grid(page).getByRole("row").nth(6).getByRole("gridcell")).toHaveText(["30", "", "", "", "", "", ""])
})

test("marks today, selects it and gives it the only tab stop", async ({ page }) => {
  await openNovember(page)

  await expect(day(page, "19 November 2026")).toHaveAttribute("aria-current", "date")
  await expect(grid(page).locator("[aria-current]")).toHaveCount(1)
  await expect(day(page, "19 November 2026")).toHaveAttribute("aria-selected", "true")
  await expect(day(page, "18 November 2026")).toHaveAttribute("aria-selected", "false")
  await expect(day(page, "19 November 2026")).toHaveAttribute("tabindex", "0")
  await expect(day(page, "18 November 2026")).toHaveAttribute("tabindex", "-1")
  await expect(grid(page).locator('[tabindex="0"]')).toHaveCount(1)
})

test("clicking a day selects it and shows its events", async ({ page }) => {
  await openNovember(page)

  await day(page, "3 November 2026").click()
  await expect(day(page, "3 November 2026")).toHaveAttribute("aria-selected", "true")
  await expect(day(page, "3 November 2026")).toBeFocused()
  await expect(day(page, "19 November 2026")).toHaveAttribute("aria-selected", "false")
  await expect(eventsHeading(page, "Events on 3 November 2026")).toBeVisible()
  await expect(events(page).getByRole("listitem")).toHaveText(["09:00 Dentist"])

  await day(page, "20 November 2026").click()
  await expect(eventsHeading(page, "Events on 20 November 2026")).toBeVisible()
  await expect(page.getByText("No events")).toBeVisible()
  await expect(events(page)).toHaveCount(0)
})

test("arrow keys, Home and End move the selection inside the month", async ({ page }) => {
  await openNovember(page)
  await day(page, "19 November 2026").click()

  const expectSelected = async (name: string) => {
    await expect(day(page, name)).toBeFocused()
    await expect(day(page, name)).toHaveAttribute("aria-selected", "true")
    await expect(day(page, name)).toHaveAttribute("tabindex", "0")
  }

  await page.keyboard.press("ArrowRight")
  await expectSelected("20 November 2026")
  await expect(day(page, "19 November 2026")).toHaveAttribute("aria-selected", "false")
  await expect(page.getByText("No events")).toBeVisible()

  await page.keyboard.press("ArrowDown")
  await expectSelected("27 November 2026")
  await expect(events(page).getByRole("listitem")).toHaveText(["18:00 Book club"])

  await page.keyboard.press("ArrowLeft")
  await expectSelected("26 November 2026")

  await page.keyboard.press("ArrowUp")
  await expectSelected("19 November 2026")

  await page.keyboard.press("Home")
  await expectSelected("1 November 2026")
  await page.keyboard.press("ArrowLeft")
  await expectSelected("1 November 2026")
  await page.keyboard.press("ArrowUp")
  await expectSelected("1 November 2026")

  await page.keyboard.press("End")
  await expectSelected("30 November 2026")
  await page.keyboard.press("ArrowRight")
  await expectSelected("30 November 2026")
  await page.keyboard.press("ArrowDown")
  await expectSelected("30 November 2026")
  await expect(eventsHeading(page, "Events on 30 November 2026")).toBeVisible()
})

test("next and previous month links walk across the year", async ({ page }) => {
  await openNovember(page)

  await page.getByRole("link", { name: "Next month" }).click()
  await expect(page).toHaveURL(/\/2026\/12$/)
  await expect(page.getByRole("heading", { level: 1, name: "December 2026" })).toBeVisible()
  await expect(grid(page)).toHaveAccessibleName("December 2026")
  await expect(grid(page).getByRole("row")).toHaveCount(6)
  await expect(grid(page).getByRole("row").nth(1).getByRole("gridcell")).toHaveText(["", "1", "2", "3", "4", "5", "6"])
  await expect(day(page, "1 December 2026")).toHaveAttribute("aria-selected", "true")
  await expect(eventsHeading(page, "Events on 1 December 2026")).toBeVisible()
  await expect(page.getByText("No events")).toBeVisible()
  await expect(grid(page).locator("[aria-current]")).toHaveCount(0)
  await expect(day(page, "24 December 2026")).toContainText("1 event")

  await day(page, "24 December 2026").click()
  await expect(events(page).getByRole("listitem")).toHaveText(["19:00 Family dinner"])
  await day(page, "31 December 2026").click()
  await expect(events(page).getByRole("listitem")).toHaveText(["23:00 New Year party"])

  await page.getByRole("link", { name: "Next month" }).click()
  await expect(page).toHaveURL(/\/2027\/01$/)
  await expect(page.getByRole("heading", { level: 1, name: "January 2027" })).toBeVisible()
  await expect(day(page, "1 January 2027")).toHaveAttribute("aria-selected", "true")

  await page.getByRole("link", { name: "Previous month" }).click()
  await expect(page).toHaveURL(/\/2026\/12$/)
  await expect(page.getByRole("heading", { level: 1, name: "December 2026" })).toBeVisible()
  await expect(day(page, "1 December 2026")).toHaveAttribute("aria-selected", "true")

  await page.getByRole("link", { name: "Today", exact: true }).click()
  await expect(page).toHaveURL(/\/2026\/11$/)
  await expect(day(page, "19 November 2026")).toHaveAttribute("aria-selected", "true")
})

test("October 2026 has no events and selects day 1", async ({ page }) => {
  await openNovember(page)

  await page.getByRole("link", { name: "Previous month" }).click()
  await expect(page).toHaveURL(/\/2026\/10$/)
  await expect(page.getByRole("heading", { level: 1, name: "October 2026" })).toBeVisible()
  await expect(day(page, "1 October 2026")).toHaveAttribute("aria-selected", "true")
  await expect(eventsHeading(page, "Events on 1 October 2026")).toBeVisible()
  await expect(page.getByText("No events")).toBeVisible()
  await expect(grid(page)).not.toContainText("event")
})

test("a month already fetched shows its events at once", async ({ page }) => {
  await openNovember(page)

  await page.getByRole("link", { name: "Next month" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "December 2026" })).toBeVisible()
  await expect(page.getByText("No events")).toBeVisible()

  await page.getByRole("link", { name: "Previous month" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "November 2026" })).toBeVisible()
  await expect(day(page, "19 November 2026")).toContainText("3 events", { timeout: 150 })
  expect(await loading(page).count()).toBe(0)
  await expect(events(page).getByRole("listitem")).toHaveCount(3, { timeout: 150 })
})

test("a late answer never shows in another month", async ({ page }) => {
  await openNovember(page)

  await page.getByRole("link", { name: "Next month" }).click()
  await expect(page).toHaveURL(/\/2026\/12$/)
  await page.getByRole("link", { name: "Next month" }).click()
  await expect(page).toHaveURL(/\/2027\/01$/)
  await expect(page.getByText("No events")).toBeVisible()

  await page.waitForTimeout(500)
  await expect(grid(page)).not.toContainText("event")
  await expect(day(page, "24 January 2027")).toHaveText("24")
  await expect(page.getByText("No events")).toBeVisible()
})

test("adds an event to today in time order", async ({ page }) => {
  await openNovember(page)

  await addButton(page).click()

  const dialog = addDialog(page)

  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText("On 19 November 2026")
  await expect(dialog.getByRole("textbox", { name: "Title" })).toHaveValue("")
  await expect(dialog.getByRole("textbox", { name: "Time" })).toHaveValue("")
  expect(await dialog.evaluate((node) => node.contains(document.activeElement))).toBe(true)

  await dialog.getByRole("textbox", { name: "Title" }).fill("Call mom")
  await dialog.getByRole("textbox", { name: "Time" }).fill("10:00")
  await dialog.getByRole("button", { name: "Save" }).click()
  await expect(dialog.getByRole("button", { name: "Save" })).toBeDisabled()

  await expect(dialog).toBeHidden()
  await expect(events(page).getByRole("listitem")).toHaveText([
    "08:30 Standup",
    "10:00 Call mom",
    "12:00 Lunch with Sam",
    "17:15 Yoga",
  ])
  await expect(day(page, "19 November 2026")).toContainText("4 events")
  await expect(addButton(page)).toBeFocused()

  await page.getByRole("link", { name: "Next month" }).click()
  await expect(page.getByText("No events")).toBeVisible()
  await page.getByRole("link", { name: "Previous month" }).click()
  await expect(day(page, "19 November 2026")).toContainText("4 events")
  await expect(events(page).getByRole("listitem")).toHaveText([
    "08:30 Standup",
    "10:00 Call mom",
    "12:00 Lunch with Sam",
    "17:15 Yoga",
  ])
})

test("an event at an existing time goes after the earlier one", async ({ page }) => {
  await openNovember(page)

  await addButton(page).click()
  await addDialog(page).getByRole("textbox", { name: "Title" }).fill("Coffee")
  await addDialog(page).getByRole("textbox", { name: "Time" }).fill("12:00")
  await addDialog(page).getByRole("button", { name: "Save" }).click()

  await expect(addDialog(page)).toBeHidden()
  await expect(events(page).getByRole("listitem")).toHaveText([
    "08:30 Standup",
    "12:00 Lunch with Sam",
    "12:00 Coffee",
    "17:15 Yoga",
  ])
})

test("adds a trimmed title to an empty day", async ({ page }) => {
  await openNovember(page)

  await day(page, "20 November 2026").click()
  await addButton(page).click()
  await expect(addDialog(page)).toContainText("On 20 November 2026")
  await addDialog(page).getByRole("textbox", { name: "Title" }).fill("  Run  ")
  await addDialog(page).getByRole("textbox", { name: "Time" }).fill("07:05")
  await addDialog(page).getByRole("button", { name: "Save" }).click()

  await expect(addDialog(page)).toBeHidden()
  await expect(events(page).getByRole("listitem")).toHaveText(["07:05 Run"])
  await expect(page.getByText("No events")).toHaveCount(0)
  await expect(day(page, "20 November 2026")).toContainText("1 event")
})

test("refuses a missing title and a bad time", async ({ page }) => {
  await openNovember(page)

  await addButton(page).click()

  const dialog = addDialog(page)

  await dialog.getByRole("textbox", { name: "Time" }).fill("24:00")
  await dialog.getByRole("button", { name: "Save" }).click()
  await expect(dialog.getByRole("alert").filter({ hasText: "Title is required" }).first()).toBeVisible()
  await expect(dialog.getByRole("alert").filter({ hasText: "Time must be HH:MM" }).first()).toBeVisible()
  await expect(dialog).toBeVisible()

  await dialog.getByRole("textbox", { name: "Title" }).fill("   ")
  await dialog.getByRole("textbox", { name: "Time" }).fill("09:00")
  await dialog.getByRole("button", { name: "Save" }).click()
  await expect(dialog.getByRole("alert").filter({ hasText: "Title is required" }).first()).toBeVisible()
  await expect(dialog).toBeVisible()

  await dialog.getByRole("textbox", { name: "Title" }).fill("Walk")
  await dialog.getByRole("textbox", { name: "Time" }).fill("9:00")
  await dialog.getByRole("button", { name: "Save" }).click()
  await expect(dialog.getByRole("alert").filter({ hasText: "Time must be HH:MM" }).first()).toBeVisible()
  await expect(dialog).toBeVisible()

  await dialog.getByRole("button", { name: "Cancel" }).click()
  await expect(dialog).toBeHidden()
  await expect(addButton(page)).toBeFocused()
  await expect(events(page).getByRole("listitem")).toHaveCount(3)
  await expect(day(page, "19 November 2026")).toContainText("3 events")
})

test("Escape closes the dialog, adds nothing, and it reopens empty", async ({ page }) => {
  await openNovember(page)

  await addButton(page).click()
  await addDialog(page).getByRole("textbox", { name: "Title" }).fill("Nope")
  await addDialog(page).getByRole("textbox", { name: "Time" }).fill("11:00")
  await page.keyboard.press("Escape")

  await expect(addDialog(page)).toBeHidden()
  await expect(addButton(page)).toBeFocused()
  await expect(events(page).getByRole("listitem")).toHaveCount(3)

  await addButton(page).click()
  await expect(addDialog(page).getByRole("textbox", { name: "Title" })).toHaveValue("")
  await expect(addDialog(page).getByRole("textbox", { name: "Time" })).toHaveValue("")
})

for (const path of ["/2026/13", "/2026/00", "/2026/1", "/abc/11"]) {
  test(`${path} is not found`, async ({ page }) => {
    await page.goto(path)
    await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible()
    await page.getByRole("link", { name: "Go to today" }).click()
    await expect(page).toHaveURL(/\/2026\/11$/)
    await expect(page.getByRole("heading", { level: 1, name: "November 2026" })).toBeVisible()
  })
}
