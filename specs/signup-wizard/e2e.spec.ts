import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const step = (page: Page) => page.getByRole("status", { name: "Step" })

const account = (page: Page) => page.getByRole("form", { name: "Account" })

const plan = (page: Page) => page.getByRole("form", { name: "Plan" })

const review = (page: Page) => page.getByRole("region", { name: "Review" })

const alertSaying = (page: Page, text: string) => page.getByRole("alert").filter({ hasText: text }).first()

const fillAccount = async (page: Page, username: string, email: string) => {
  await account(page).getByRole("textbox", { name: "Username" }).fill(username)
  await account(page).getByRole("textbox", { name: "Email" }).fill(email)
  await account(page).getByRole("button", { name: "Continue" }).click()
}

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Create your account" })).toBeVisible()
})

test("starts on step 1", async ({ page }) => {
  await expect(step(page)).toHaveText("Step 1 of 3")
  await expect(account(page)).toBeVisible()
})

test("refuses a bad username and a bad email without asking the server", async ({ page }) => {
  await fillAccount(page, "No", "nobody")

  await expect(alertSaying(page, "Username must be 3 to 12 lower-case letters or digits")).toBeVisible()
  await expect(alertSaying(page, "Email must contain @")).toBeVisible()
  await expect(step(page)).toHaveText("Step 1 of 3")
})

test("says a taken username is taken and stays on step 1", async ({ page }) => {
  await fillAccount(page, "admin", "admin@example.test")

  await expect(page.getByRole("status", { name: "Checking" })).toHaveText("Checking username")
  await expect(alertSaying(page, "admin is taken")).toBeVisible()
  await expect(step(page)).toHaveText("Step 1 of 3")
})

test("needs a plan before the review", async ({ page }) => {
  await fillAccount(page, "ada", "ada@example.test")
  await expect(step(page)).toHaveText("Step 2 of 3")
  await expect(plan(page).getByRole("radiogroup", { name: "Plan" }).getByRole("radio")).toHaveCount(3)
  await plan(page).getByRole("button", { name: "Continue" }).click()

  await expect(alertSaying(page, "Choose a plan")).toBeVisible()
  await expect(step(page)).toHaveText("Step 2 of 3")
})

test("goes through all three steps and creates the account", async ({ page }) => {
  await fillAccount(page, "ada", "ada@example.test")
  await expect(step(page)).toHaveText("Step 2 of 3")
  await plan(page).getByRole("radio", { name: "Team" }).check()
  await plan(page).getByRole("button", { name: "Continue" }).click()

  await expect(step(page)).toHaveText("Step 3 of 3")
  await expect(review(page).getByRole("term")).toHaveText(["Username", "Email", "Plan"])
  await expect(review(page).getByRole("definition")).toHaveText(["ada", "ada@example.test", "Team"])

  await review(page).getByRole("button", { name: "Create account" }).click()
  await expect(page.getByRole("status", { name: "Creating" })).toHaveText("Creating your account")
  await expect(page.getByRole("heading", { level: 2, name: "Welcome, ada" })).toBeVisible()
  await expect(page.getByText("Account acct-1")).toBeVisible()
  await expect(review(page)).toHaveCount(0)
})

test("Back keeps what was entered", async ({ page }) => {
  await fillAccount(page, "grace", "grace@example.test")
  await plan(page).getByRole("radio", { name: "Business" }).check()
  await plan(page).getByRole("button", { name: "Continue" }).click()
  await review(page).getByRole("button", { name: "Back" }).click()

  await expect(step(page)).toHaveText("Step 2 of 3")
  await expect(plan(page).getByRole("radio", { name: "Business" })).toBeChecked()

  await plan(page).getByRole("button", { name: "Back" }).click()
  await expect(step(page)).toHaveText("Step 1 of 3")
  await expect(account(page).getByRole("textbox", { name: "Username" })).toHaveValue("grace")
  await expect(account(page).getByRole("textbox", { name: "Email" })).toHaveValue("grace@example.test")
})

test("a username changed after going back is checked again", async ({ page }) => {
  await fillAccount(page, "grace", "grace@example.test")
  await expect(step(page)).toHaveText("Step 2 of 3")
  await plan(page).getByRole("button", { name: "Back" }).click()
  await fillAccount(page, "root", "grace@example.test")

  await expect(alertSaying(page, "root is taken")).toBeVisible()
  await expect(step(page)).toHaveText("Step 1 of 3")
})
