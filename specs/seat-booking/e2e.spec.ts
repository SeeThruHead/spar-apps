import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const map = (page: Page) => page.getByRole("grid", { name: "Seat map" })

const seat = (page: Page, id: string) => page.getByRole("button", { name: `Seat ${id}`, exact: true })

const selection = (page: Page) => page.getByRole("status", { name: "Selection" })

const timeLeft = (page: Page) => page.getByRole("status", { name: "Time left" })

const holdButton = (page: Page) => page.getByRole("button", { name: "Hold seats" })

const payForm = (page: Page) => page.getByRole("form", { name: "Payment" })

const alertSaying = (page: Page, text: string) => page.getByRole("alert").filter({ hasText: text }).first()

const choose = async (page: Page, ...ids: string[]) => {
  for (const id of ids) await seat(page, id).click()
}

const holdAndWait = async (page: Page, ...ids: string[]) => {
  await choose(page, ...ids)
  await holdButton(page).click()
  await expect(page.getByRole("heading", { level: 1, name: "Pay for your seats" })).toBeVisible()
  await expect(page).toHaveURL(/\/pay$/)
}

const fillPayment = async (page: Page, name: string, card: string) => {
  await payForm(page).getByRole("textbox", { name: "Name on card" }).fill(name)
  await payForm(page).getByRole("textbox", { name: "Card number" }).fill(card)
}

test.beforeEach(async ({ page }) => {
  await page.clock.install()
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Choose your seats" })).toBeVisible()
  await expect(map(page)).toBeVisible()
})

test("shows the 8 by 12 seat map with the taken seats disabled", async ({ page }) => {
  await expect(page.getByText("Loading seats…")).toBeHidden()
  await expect(map(page).getByRole("row")).toHaveCount(8)
  await expect(map(page).getByRole("rowheader")).toHaveText(["A", "B", "C", "D", "E", "F", "G", "H"])
  await expect(map(page).getByRole("row").first().getByRole("gridcell")).toHaveCount(12)
  await expect(map(page).getByRole("button")).toHaveCount(96)
  await expect(map(page).getByRole("button", { disabled: true })).toHaveCount(8)

  for (const id of ["A1", "A2", "C5", "C6", "C7", "E10", "F1", "H12"]) await expect(seat(page, id)).toBeDisabled()

  for (const id of ["A3", "A10", "D7", "D8", "H1", "H11"]) {
    await expect(seat(page, id)).toBeEnabled()
    await expect(seat(page, id)).toHaveAttribute("aria-pressed", "false")
  }

  await expect(selection(page)).toHaveText("No seats chosen")
  await expect(holdButton(page)).toBeDisabled()
})

test("choosing and unchoosing seats lists them in seat order", async ({ page }) => {
  await choose(page, "B10", "A4", "A3")

  await expect(selection(page)).toHaveText("3 seats: A3, A4, B10")
  await expect(seat(page, "B10")).toHaveAttribute("aria-pressed", "true")
  await expect(seat(page, "B1")).toHaveAttribute("aria-pressed", "false")
  await expect(holdButton(page)).toBeEnabled()

  await seat(page, "A4").click()
  await expect(seat(page, "A4")).toHaveAttribute("aria-pressed", "false")
  await expect(selection(page)).toHaveText("2 seats: A3, B10")

  await seat(page, "A3").click()
  await expect(selection(page)).toHaveText("1 seat: B10")

  await seat(page, "B10").click()
  await expect(selection(page)).toHaveText("No seats chosen")
  await expect(holdButton(page)).toBeDisabled()
})

test("refuses a seventh seat until one is unchosen", async ({ page }) => {
  await choose(page, "B1", "B2", "B3", "B4", "B5", "B6")
  await expect(selection(page)).toHaveText("6 seats: B1, B2, B3, B4, B5, B6")

  await seat(page, "B7").click()
  await expect(alertSaying(page, "You can choose up to 6 seats")).toBeVisible()
  await expect(seat(page, "B7")).toHaveAttribute("aria-pressed", "false")
  await expect(selection(page)).toHaveText("6 seats: B1, B2, B3, B4, B5, B6")

  await seat(page, "B1").click()
  await expect(page.getByRole("alert").filter({ hasText: "You can choose up to 6 seats" })).toHaveCount(0)
  await expect(selection(page)).toHaveText("5 seats: B2, B3, B4, B5, B6")

  await seat(page, "B7").click()
  await expect(selection(page)).toHaveText("6 seats: B2, B3, B4, B5, B6, B7")
})

test("seats taken by someone else are refused and the rest stay chosen", async ({ page }) => {
  await choose(page, "E5", "D8", "D7")
  await holdButton(page).click()

  await expect(alertSaying(page, "Sorry, these seats were just taken: D7, D8")).toBeVisible()
  await expect(page).not.toHaveURL(/\/pay$/)
  await expect(page.getByRole("heading", { level: 1, name: "Choose your seats" })).toBeVisible()
  await expect(seat(page, "D7")).toBeDisabled()
  await expect(seat(page, "D8")).toBeDisabled()
  await expect(seat(page, "E5")).toHaveAttribute("aria-pressed", "true")
  await expect(selection(page)).toHaveText("1 seat: E5")

  await holdButton(page).click()
  await expect(page.getByRole("heading", { level: 1, name: "Pay for your seats" })).toBeVisible()
  await expect(page.getByText("Seats: E5")).toBeVisible()
  await expect(page.getByText("Total: €12.00")).toBeVisible()
})

test("a granted hold goes to /pay with the seats, the total and a 2 minute countdown", async ({ page }) => {
  await choose(page, "A4", "A3")
  await holdButton(page).click()
  await expect(seat(page, "A5")).toBeDisabled()

  await expect(page.getByRole("heading", { level: 1, name: "Pay for your seats" })).toBeVisible()
  await expect(page).toHaveURL(/\/pay$/)
  await expect(page.getByText("Seats: A3, A4")).toBeVisible()
  await expect(page.getByText("Total: €24.00")).toBeVisible()
  await expect(timeLeft(page)).toHaveText(/^(2:00|1:59)$/)
  await expect(payForm(page).getByRole("button", { name: "Pay" })).toBeEnabled()
  await expect(page.getByRole("button", { name: "Release seats" })).toBeEnabled()

  await page.clock.runFor(60_000)
  await expect(timeLeft(page)).toHaveText(/^(1:00|0:59)$/)
})

test("the total is 12.00 per seat for six seats", async ({ page }) => {
  await holdAndWait(page, "G1", "G2", "G3", "G4", "G5", "G6")
  await expect(page.getByText("Seats: G1, G2, G3, G4, G5, G6")).toBeVisible()
  await expect(page.getByText("Total: €72.00")).toBeVisible()
})

test("the hold expires after 2 minutes and the seats are free again", async ({ page }) => {
  await holdAndWait(page, "A3", "A4")
  await fillPayment(page, "Ada Lovelace", "4111")

  await page.clock.runFor(118_000)
  await expect(timeLeft(page)).toHaveText(/^0:0[12]$/)
  await expect(page.getByRole("heading", { level: 1, name: "Pay for your seats" })).toBeVisible()

  await page.clock.runFor(2_000)
  await expect(page.getByRole("heading", { level: 1, name: "Hold expired" })).toBeVisible()
  await expect(page.getByText("Your hold ran out after 2 minutes and the seats were released.")).toBeVisible()
  await expect(payForm(page)).toHaveCount(0)

  await page.getByRole("button", { name: "Choose again" }).click()
  await expect(page).not.toHaveURL(/\/pay$/)
  await expect(page.getByRole("heading", { level: 1, name: "Choose your seats" })).toBeVisible()
  await expect(selection(page)).toHaveText("No seats chosen")
  await expect(seat(page, "A3")).toBeEnabled()
  await expect(seat(page, "A3")).toHaveAttribute("aria-pressed", "false")
  await expect(seat(page, "A4")).toBeEnabled()

  await holdAndWait(page, "A3", "A4")
  await expect(page.getByText("Seats: A3, A4")).toBeVisible()
})

test("payment checks the name and the card number before sending", async ({ page }) => {
  await holdAndWait(page, "C1")

  await fillPayment(page, "   ", "1234")
  await payForm(page).getByRole("button", { name: "Pay" }).click()
  await expect(payForm(page).getByRole("alert").filter({ hasText: "Name on card is required" }).first()).toBeVisible()
  await expect(payForm(page).getByRole("alert").filter({ hasText: "Card number must be 16 digits" }).first()).toBeVisible()
  await expect(page.getByRole("heading", { level: 1, name: "Pay for your seats" })).toBeVisible()

  await fillPayment(page, "Ada Lovelace", "4111-1111-1111-1111")
  await payForm(page).getByRole("button", { name: "Pay" }).click()
  await expect(payForm(page).getByRole("alert").filter({ hasText: "Card number must be 16 digits" }).first()).toBeVisible()
  await expect(page.getByRole("alert").filter({ hasText: "Name on card is required" })).toHaveCount(0)
  await expect(page.getByText("Processing payment…")).toHaveCount(0)
  await expect(page.getByRole("heading", { level: 1, name: "Pay for your seats" })).toBeVisible()
})

test("paying books the seats, and they are taken when booking more", async ({ page }) => {
  await holdAndWait(page, "A4", "A3")
  await fillPayment(page, "Ada Lovelace", "4111 1111 1111 1111")
  await payForm(page).getByRole("button", { name: "Pay" }).click()

  await expect(page.getByText("Processing payment…")).toBeVisible()
  await expect(payForm(page).getByRole("button", { name: "Pay" })).toBeDisabled()
  await expect(page.getByRole("button", { name: "Release seats" })).toBeDisabled()

  await expect(page.getByRole("heading", { level: 1, name: "Booked" })).toBeVisible()
  await expect(page.getByText("Booking reference: BK-1001")).toBeVisible()
  await expect(page.getByText("Seats: A3, A4")).toBeVisible()

  await page.getByRole("button", { name: "Book more seats" }).click()
  await expect(page).not.toHaveURL(/\/pay$/)
  await expect(page.getByRole("heading", { level: 1, name: "Choose your seats" })).toBeVisible()
  await expect(selection(page)).toHaveText("No seats chosen")
  await expect(seat(page, "A3")).toBeDisabled()
  await expect(seat(page, "A4")).toBeDisabled()
  await expect(map(page).getByRole("button", { disabled: true })).toHaveCount(10)

  await holdAndWait(page, "C1")
  await fillPayment(page, "Grace Hopper", "5555555555554444")
  await payForm(page).getByRole("button", { name: "Pay" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Booked" })).toBeVisible()
  await expect(page.getByText("Booking reference: BK-1002")).toBeVisible()
  await expect(page.getByText("Seats: C1")).toBeVisible()
})

test("once payment is sent the hold no longer expires", async ({ page }) => {
  await holdAndWait(page, "F5")
  await fillPayment(page, "Alan Turing", "4111 1111 1111 1111")

  await page.clock.runFor(119_000)
  await expect(timeLeft(page)).toHaveText(/^0:0[12]$/)
  await payForm(page).getByRole("button", { name: "Pay" }).click()
  await expect(page.getByText("Processing payment…")).toBeVisible()

  await page.clock.runFor(5_000)
  await expect(page.getByRole("heading", { level: 1, name: "Booked" })).toBeVisible()
  await expect(page.getByRole("heading", { level: 1, name: "Hold expired" })).toHaveCount(0)
  await expect(page.getByText("Seats: F5")).toBeVisible()
})

test("releasing the seats goes back to choosing with them free", async ({ page }) => {
  await holdAndWait(page, "A3", "A4")
  await page.getByRole("button", { name: "Release seats" }).click()

  await expect(page).not.toHaveURL(/\/pay$/)
  await expect(page.getByRole("heading", { level: 1, name: "Choose your seats" })).toBeVisible()
  await expect(selection(page)).toHaveText("No seats chosen")
  await expect(seat(page, "A3")).toBeEnabled()
  await expect(seat(page, "A3")).toHaveAttribute("aria-pressed", "false")
  await expect(seat(page, "A4")).toBeEnabled()

  await holdAndWait(page, "A3")
  await expect(page.getByText("Seats: A3")).toBeVisible()
})

test("opening /pay directly starts at choosing", async ({ page }) => {
  await page.goto("/pay")
  await expect(page).not.toHaveURL(/\/pay$/)
  await expect(page.getByRole("heading", { level: 1, name: "Choose your seats" })).toBeVisible()
  await expect(map(page)).toBeVisible()
  await expect(selection(page)).toHaveText("No seats chosen")
})
