import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const region = (page: Page, name: string) => page.getByRole("region", { name, exact: true })

const documentAddress = (doc: string) => `/c/acme/d/eng/t/core/m/ada/doc/${doc}`

const sinceStart = (page: Page) => page.evaluate(() => performance.now())

test("home links to the company", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Handbook" })).toBeVisible()
  await page.getByRole("link", { name: "Acme", exact: true }).click()

  await expect(region(page, "Company").getByRole("heading", { name: "Acme" })).toBeVisible()
  expect(new URL(page.url()).pathname).toBe("/c/acme")
})

test("walks down all five levels by links", async ({ page }) => {
  await page.goto("/c/acme")
  await region(page, "Company").getByRole("link", { name: "Engineering", exact: true }).click()
  await expect(region(page, "Department").getByRole("heading", { name: "Eng" })).toBeVisible()
  await region(page, "Department").getByRole("link", { name: "Core team", exact: true }).click()
  await expect(region(page, "Team").getByRole("heading", { name: "Core" })).toBeVisible()
  await region(page, "Team").getByRole("link", { name: "Ada", exact: true }).click()
  await expect(region(page, "Member").getByRole("heading", { name: "Ada" })).toBeVisible()
  await region(page, "Member").getByRole("link", { name: "Onboarding", exact: true }).click()

  await expect(region(page, "Document").getByRole("heading", { name: "Onboarding" })).toBeVisible()
  await expect(region(page, "Document")).toContainText("Written by Grace Hopper")
  expect(new URL(page.url()).pathname).toBe(documentAddress("onboarding"))
})

test("a document address opened directly shows five nested regions and the author", async ({ page }) => {
  await page.goto(documentAddress("budget"))

  await expect(region(page, "Company").getByRole("heading", { name: "Acme" })).toBeVisible()
  await expect(region(page, "Department").getByRole("heading", { name: "Eng" })).toBeVisible()
  await expect(region(page, "Team").getByRole("heading", { name: "Core" })).toBeVisible()
  await expect(region(page, "Member").getByRole("heading", { name: "Ada" })).toBeVisible()
  await expect(region(page, "Document").getByRole("heading", { name: "Budget" })).toBeVisible()
  await expect(region(page, "Document")).toContainText("Written by Ada Lovelace")
  await expect(region(page, "Company").getByRole("region", { name: "Document", exact: true })).toBeVisible()
})

test("the five levels load together, and the author one round trip later", async ({ page }) => {
  await page.goto(documentAddress("budget"), { waitUntil: "commit" })
  await expect(region(page, "Company").getByRole("heading", { name: "Acme" })).toBeVisible()
  await expect(region(page, "Member").getByRole("heading", { name: "Ada" })).toBeVisible()
  await expect(region(page, "Document").getByRole("heading", { name: "Budget" })).toBeVisible()

  expect(await sinceStart(page)).toBeLessThan(900)

  await expect(region(page, "Document")).toContainText("Written by Ada Lovelace")
  expect(await sinceStart(page)).toBeLessThan(1300)
})

test("another document in the same member keeps the outer regions as they are", async ({ page }) => {
  await page.goto(documentAddress("onboarding"))
  await expect(region(page, "Document")).toContainText("Written by Grace Hopper")
  await region(page, "Member").getByRole("link", { name: "Travel", exact: true }).click()

  expect(await page.getByRole("status").filter({ hasText: /^Loading$/ }).count()).toBeLessThanOrEqual(1)
  await expect(region(page, "Company").getByRole("heading", { name: "Acme" })).toBeVisible()
  await expect(region(page, "Member").getByRole("heading", { name: "Ada" })).toBeVisible()
  await expect(region(page, "Document").getByRole("heading", { name: "Travel" })).toBeVisible()
})

test("breadcrumbs list a link for each level of the address", async ({ page }) => {
  await page.goto("/c/acme/d/eng/t/core")

  await expect(page.getByRole("navigation", { name: "Breadcrumbs" }).getByRole("link")).toHaveText(["acme", "eng", "core"])
  await page.getByRole("navigation", { name: "Breadcrumbs" }).getByRole("link", { name: "acme", exact: true }).click()
  await expect(region(page, "Department")).toHaveCount(0)
  expect(new URL(page.url()).pathname).toBe("/c/acme")
})

test("an unknown address says Not found", async ({ page }) => {
  await page.goto("/nowhere/at/all")

  await expect(page.getByRole("heading", { level: 1, name: "Not found" })).toBeVisible()
})
