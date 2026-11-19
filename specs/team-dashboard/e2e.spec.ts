import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const region = (page: Page, name: string) => page.getByRole("region", { name, exact: true })

const state = (page: Page) => page.getByRole("status", { name: "Dashboard state" })

test("shows the five panels once their data is in", async ({ page }) => {
  await page.goto("/")

  await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible()
  await expect(region(page, "Profile")).toContainText("Signed in as Ada Lovelace")
  await expect(region(page, "Team")).toContainText("Core team, 7 members")
  await expect(region(page, "Notifications")).toContainText("4 unread")
  await expect(region(page, "Billing")).toContainText("Team plan, renews 1 March")
  await expect(region(page, "Activity").getByRole("listitem")).toHaveText([
    "Deployed api",
    "Merged the router",
    "Closed 3 tickets",
  ])
  await expect(state(page)).toHaveText("Dashboard ready")
})

test("says it is loading until everything is in", async ({ page }) => {
  await page.goto("/", { waitUntil: "commit" })

  await expect(state(page)).toHaveText("Loading dashboard")
  await expect(page.getByRole("status").filter({ hasText: /^Loading$/ }).first()).toBeVisible()
  await expect(state(page)).toHaveText("Dashboard ready")
  await expect(page.getByRole("status").filter({ hasText: /^Loading$/ })).toHaveCount(0)
})

test("Refresh loads everything again", async ({ page }) => {
  await page.goto("/")
  await expect(state(page)).toHaveText("Dashboard ready")
  await page.getByRole("button", { name: "Refresh" }).click()

  await expect(state(page)).toHaveText("Loading dashboard")
  await expect(state(page)).toHaveText("Dashboard ready")
  await expect(region(page, "Team")).toContainText("Core team, 7 members")
})
