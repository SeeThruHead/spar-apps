import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const nav = (page: Page) => page.getByRole("navigation", { name: "Main" })

const calls = (page: Page) => page.getByRole("contentinfo").getByRole("status", { name: "Server calls" })

const builds = (page: Page) => page.getByRole("table", { name: "Builds" })

const running = (page: Page) => page.getByRole("status", { name: "Running builds" })

const buildRow = (page: Page, build: string) => builds(page).getByRole("row").filter({ hasText: build })

const callCount = async (page: Page) => Number((await calls(page).textContent())?.trim())

test("the About page shows its text, marks its link and makes no calls", async ({ page }) => {
  await page.goto("/about")

  await expect(page.getByRole("heading", { level: 1, name: "About" })).toBeVisible()
  await expect(page.getByText("This site shows the status of running builds.")).toBeVisible()
  await expect(nav(page).getByRole("link", { name: "About" })).toHaveAttribute("aria-current", "page")
  await expect(nav(page).getByRole("link", { name: "Builds" })).not.toHaveAttribute("aria-current", /.*/)
  await expect(calls(page)).toHaveText("0")
  await expect(builds(page)).toHaveCount(0)
})

test("the Builds page loads, then lists the three running builds", async ({ page }) => {
  await page.goto("/about")
  await expect(calls(page)).toHaveText("0")

  await nav(page).getByRole("link", { name: "Builds" }).click()

  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole("heading", { level: 1, name: "Builds" })).toBeVisible()
  await expect(page.getByText("Loading builds…")).toBeVisible()
  await expect(calls(page)).toHaveText("1")

  await expect(builds(page)).toBeVisible()
  await expect(page.getByText("Loading builds…")).toBeHidden()
  await expect(nav(page).getByRole("link", { name: "Builds" })).toHaveAttribute("aria-current", "page")
  await expect(nav(page).getByRole("link", { name: "About" })).not.toHaveAttribute("aria-current", /.*/)
  await expect(builds(page).getByRole("columnheader")).toHaveText(["Build", "Project", "Status"])
  await expect(builds(page).getByRole("row")).toHaveCount(4)
  await expect(builds(page).getByRole("row").nth(1)).toContainText("#101")
  await expect(builds(page).getByRole("row").nth(1)).toContainText("web-frontend")
  await expect(builds(page).getByRole("row").nth(1)).toContainText("Running")
  await expect(builds(page).getByRole("row").nth(2)).toContainText("#102")
  await expect(builds(page).getByRole("row").nth(2)).toContainText("api-server")
  await expect(builds(page).getByRole("row").nth(2)).toContainText("Running")
  await expect(builds(page).getByRole("row").nth(3)).toContainText("#103")
  await expect(builds(page).getByRole("row").nth(3)).toContainText("docs-site")
  await expect(builds(page).getByRole("row").nth(3)).toContainText("Running")
  await expect(running(page)).toHaveText("3")
})

test("the Builds page keeps checking and shows each new answer", async ({ page }) => {
  await page.goto("/")

  await expect(running(page)).toHaveText("3")
  await expect(calls(page)).toHaveText("2", { timeout: 5000 })
  await expect(calls(page)).toHaveText("3", { timeout: 5000 })

  await expect(buildRow(page, "#101")).toContainText("Passed", { timeout: 5000 })
  await expect(buildRow(page, "#102")).toContainText("Running")
  await expect(running(page)).toHaveText("2")

  await expect(buildRow(page, "#102")).toContainText("Failed", { timeout: 8000 })
  await expect(buildRow(page, "#101")).toContainText("Passed")
  await expect(buildRow(page, "#103")).toContainText("Running")
  await expect(running(page)).toHaveText("1")
  await expect(builds(page).getByRole("row")).toHaveCount(4)
})

test("going to About and back to Builds loads again and the server count carries on", async ({ page }) => {
  await page.goto("/")
  await expect(running(page)).toHaveText("2", { timeout: 8000 })
  const before = await callCount(page)
  expect(before).toBeGreaterThanOrEqual(3)

  await nav(page).getByRole("link", { name: "About" }).click()
  await expect(page).toHaveURL(/\/about$/)
  await expect(page.getByRole("heading", { level: 1, name: "About" })).toBeVisible()
  await expect(builds(page)).toHaveCount(0)

  await nav(page).getByRole("link", { name: "Builds" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Builds" })).toBeVisible()
  await expect(page.getByText("Loading builds…")).toBeVisible()

  await expect(builds(page)).toBeVisible()
  await expect(buildRow(page, "#101")).toContainText("Passed")
  await expect.poll(() => callCount(page)).toBeGreaterThan(before)
})
