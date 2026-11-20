import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const form = (page: Page) => page.getByRole("form", { name: "Contact" })

const nameField = (page: Page) => form(page).getByRole("textbox", { name: "Name" })

const emailField = (page: Page) => form(page).getByRole("textbox", { name: "Email" })

const topicField = (page: Page) => form(page).getByRole("combobox", { name: "Topic" })

const messageField = (page: Page) => form(page).getByRole("textbox", { name: "Message" })

const sendButton = (page: Page) => form(page).getByRole("button", { name: "Send", exact: true })

const alertSaying = (page: Page, text: string) => page.getByRole("alert").filter({ hasText: text }).first()

const fillValid = async (page: Page, overrides: { name?: string; email?: string; topic?: string; message?: string } = {}) => {
  await nameField(page).fill(overrides.name ?? "Ada Lovelace")
  await emailField(page).fill(overrides.email ?? "ada@example.test")
  await topicField(page).selectOption({ label: overrides.topic ?? "Billing" })
  await messageField(page).fill(overrides.message ?? "Please send me my latest invoice.")
}

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Contact us" })).toBeVisible()
})

test("shows an empty form at the start", async ({ page }) => {
  await expect(nameField(page)).toHaveValue("")
  await expect(emailField(page)).toHaveValue("")
  await expect(messageField(page)).toHaveValue("")
  await expect(topicField(page).getByRole("option")).toHaveText(["Choose a topic", "General question", "Billing", "Technical support"])
  await expect(topicField(page).locator("option:checked")).toHaveText("Choose a topic")
  await expect(sendButton(page)).toBeEnabled()
  await expect(page.getByRole("alert")).toHaveCount(0)
})

test("shows all page problems at once and does not call the server", async ({ page }) => {
  await emailField(page).fill("someone@blocked.test")
  await messageField(page).fill("   short    ")
  await sendButton(page).click()

  await expect(alertSaying(page, "Name is required")).toBeVisible()
  await expect(alertSaying(page, "Choose a topic")).toBeVisible()
  await expect(alertSaying(page, "Message must be at least 10 characters")).toBeVisible()
  await expect(page.getByRole("alert").filter({ hasText: "Email must contain @" })).toHaveCount(0)
  await expect(nameField(page)).toHaveAttribute("aria-invalid", "true")
  await expect(topicField(page)).toHaveAttribute("aria-invalid", "true")
  await expect(messageField(page)).toHaveAttribute("aria-invalid", "true")
  await expect(emailField(page)).not.toHaveAttribute("aria-invalid", "true")

  await page.waitForTimeout(700)
  await expect(page.getByRole("alert").filter({ hasText: "This email domain is not accepted" })).toHaveCount(0)
  await expect(sendButton(page)).toBeEnabled()
  await expect(emailField(page)).toHaveValue("someone@blocked.test")
})

test("an email without @ is a problem", async ({ page }) => {
  await fillValid(page, { email: "ada.example.test" })
  await sendButton(page).click()

  await expect(alertSaying(page, "Email must contain @")).toBeVisible()
  await expect(emailField(page)).toHaveAttribute("aria-invalid", "true")
  await expect(page.getByRole("alert")).toHaveCount(1)
})

test("old problems clear when the form is sent again", async ({ page }) => {
  await sendButton(page).click()
  await expect(alertSaying(page, "Name is required")).toBeVisible()

  await fillValid(page)
  await sendButton(page).click()

  await expect(page.getByRole("heading", { level: 2, name: "Thank you" })).toBeVisible()
  await expect(page.getByRole("alert")).toHaveCount(0)
})

test("the button shows Sending and is disabled while waiting", async ({ page }) => {
  await fillValid(page)
  await sendButton(page).click()

  await expect(form(page).getByRole("button", { name: "Sending" })).toBeDisabled()
  await expect(nameField(page)).toHaveValue("Ada Lovelace")
  await expect(page.getByRole("heading", { level: 2, name: "Thank you" })).toBeVisible()
})

test("the server rejects a blocked email domain", async ({ page }) => {
  await fillValid(page, { email: "ada@Blocked.TEST" })
  await sendButton(page).click()

  await expect(alertSaying(page, "This email domain is not accepted")).toBeVisible()
  await expect(emailField(page)).toHaveAttribute("aria-invalid", "true")
  await expect(messageField(page)).not.toHaveAttribute("aria-invalid", "true")
  await expect(sendButton(page)).toBeEnabled()
  await expect(emailField(page)).toHaveValue("ada@Blocked.TEST")
  await expect(nameField(page)).toHaveValue("Ada Lovelace")
  await expect(topicField(page).locator("option:checked")).toHaveText("Billing")
  await expect(messageField(page)).toHaveValue("Please send me my latest invoice.")
  await expect(page.getByRole("heading", { level: 2, name: "Thank you" })).toHaveCount(0)
})

test("the server rejects a spam message", async ({ page }) => {
  await fillValid(page, { message: "Get FREE MONEY today" })
  await sendButton(page).click()

  await expect(alertSaying(page, "This message looks like spam")).toBeVisible()
  await expect(messageField(page)).toHaveAttribute("aria-invalid", "true")
  await expect(emailField(page)).not.toHaveAttribute("aria-invalid", "true")
  await expect(page.getByRole("alert")).toHaveCount(1)
  await expect(sendButton(page)).toBeEnabled()
})

test("the server can reject both fields at once", async ({ page }) => {
  await fillValid(page, { email: "bob@spam.test", message: "Please click here for a prize" })
  await sendButton(page).click()

  await expect(alertSaying(page, "This email domain is not accepted")).toBeVisible()
  await expect(alertSaying(page, "This message looks like spam")).toBeVisible()
  await expect(page.getByRole("alert")).toHaveCount(2)
  await expect(emailField(page)).toHaveAttribute("aria-invalid", "true")
  await expect(messageField(page)).toHaveAttribute("aria-invalid", "true")
})

test("a successful send shows a thank-you with REF-1001", async ({ page }) => {
  await fillValid(page, { topic: "Technical support" })
  await sendButton(page).click()

  await expect(page.getByRole("heading", { level: 2, name: "Thank you" })).toBeVisible()
  await expect(page.getByText("Your reference number is REF-1001.")).toBeVisible()
  await expect(form(page)).toHaveCount(0)
  await expect(page.getByRole("button", { name: "Send another message" })).toBeVisible()
})

test("a rejected send does not use up a number, and the next send gets REF-1002", async ({ page }) => {
  await fillValid(page, { email: "ada@spam.test" })
  await sendButton(page).click()
  await expect(alertSaying(page, "This email domain is not accepted")).toBeVisible()

  await emailField(page).fill("ada@example.test")
  await sendButton(page).click()
  await expect(page.getByText("Your reference number is REF-1001.")).toBeVisible()

  await page.getByRole("button", { name: "Send another message" }).click()

  await expect(page.getByRole("heading", { level: 2, name: "Thank you" })).toHaveCount(0)
  await expect(nameField(page)).toHaveValue("")
  await expect(emailField(page)).toHaveValue("")
  await expect(messageField(page)).toHaveValue("")
  await expect(topicField(page).locator("option:checked")).toHaveText("Choose a topic")
  await expect(page.getByRole("alert")).toHaveCount(0)

  await fillValid(page, { name: "Grace Hopper", email: "grace@example.test", topic: "General question" })
  await sendButton(page).click()
  await expect(page.getByText("Your reference number is REF-1002.")).toBeVisible()
})
