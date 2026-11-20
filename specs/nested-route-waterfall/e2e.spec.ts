import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const spaces = (page: Page) => page.getByRole("navigation", { name: "Spaces" })

const sidebar = (page: Page) => page.getByRole("navigation", { name: "Space pages" })

const pageArea = (page: Page) => page.getByRole("region", { name: "Page" })

const loadingSpace = (page: Page) => page.getByRole("status").filter({ hasText: "Loading space…" })

const loadingPage = (page: Page) => page.getByRole("status").filter({ hasText: "Loading page…" })

test("home screen shows the title, the spaces and a prompt", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Team wiki" })).toBeVisible()
  await expect(spaces(page).getByRole("link")).toHaveText(["Engineering", "Design"])
  await expect(spaces(page).getByRole("link", { name: "Engineering" })).toHaveAttribute("href", /\/space\/eng$/)
  await expect(spaces(page).getByRole("link", { name: "Design" })).toHaveAttribute("href", /\/space\/design$/)
  await expect(page.getByText("Pick a space.")).toBeVisible()
})

test("a space address shows loading, then the sidebar and the page prompt", async ({ page }) => {
  await page.goto("/space/eng")
  await expect(page.getByRole("heading", { level: 1, name: "Team wiki" })).toBeVisible()
  await expect(loadingSpace(page)).toBeVisible()
  await expect(sidebar(page)).toHaveCount(0)

  await expect(sidebar(page).getByRole("heading", { level: 2, name: "Engineering" })).toBeVisible()
  await expect(loadingSpace(page)).toHaveCount(0)
  await expect(sidebar(page).getByRole("link")).toHaveText(["Onboarding", "Deploying", "On-call rota"])
  await expect(sidebar(page).getByRole("link", { name: "Deploying" })).toHaveAttribute("href", /\/space\/eng\/page\/deploys$/)
  await expect(pageArea(page)).toContainText("Pick a page from the sidebar.")
  await expect(sidebar(page).locator("[aria-current]")).toHaveCount(0)
})

test("opening a page address directly shows the space and the page", async ({ page }) => {
  await page.goto("/space/design/page/icons")

  await expect(sidebar(page).getByRole("heading", { level: 2, name: "Design" })).toBeVisible()
  await expect(sidebar(page).getByRole("link")).toHaveText(["Brand colours", "Icon set"])
  await expect(pageArea(page).getByRole("heading", { level: 2, name: "Icon set" })).toBeVisible()
  await expect(pageArea(page)).toContainText("All icons are drawn on a 24 pixel grid.")
  await expect(loadingPage(page)).toHaveCount(0)
  await expect(sidebar(page).getByRole("link", { name: "Icon set" })).toHaveAttribute("aria-current", "page")
  await expect(sidebar(page).getByRole("link", { name: "Brand colours" })).not.toHaveAttribute("aria-current")
})

test("clicking a sidebar link keeps the space and loads only the page", async ({ page }) => {
  await page.goto("/space/eng/page/onboarding")
  await expect(pageArea(page)).toContainText("Start by reading the setup guide and asking for repository access.")

  await sidebar(page).getByRole("link", { name: "Deploying" }).click()

  await expect(page).toHaveURL(/\/space\/eng\/page\/deploys$/)
  await expect(loadingPage(page)).toBeVisible()
  await expect(sidebar(page)).toBeVisible()
  await expect(loadingSpace(page)).toHaveCount(0)

  await expect(pageArea(page).getByRole("heading", { level: 2, name: "Deploying" })).toBeVisible()
  await expect(pageArea(page)).toContainText("Deploys go out every Tuesday and Thursday after the checks pass.")
  await expect(pageArea(page)).not.toContainText("Start by reading the setup guide")
  await expect(loadingPage(page)).toHaveCount(0)
  await expect(sidebar(page).getByRole("link", { name: "Deploying" })).toHaveAttribute("aria-current", "page")
  await expect(sidebar(page).locator("[aria-current]")).toHaveCount(1)
})

test("an earlier answer is ignored once the address has changed", async ({ page }) => {
  await page.goto("/space/eng/page/onboarding")
  await expect(pageArea(page)).toContainText("Start by reading the setup guide")

  await sidebar(page).getByRole("link", { name: "Deploying" }).click()
  await sidebar(page).getByRole("link", { name: "On-call rota" }).click()

  await expect(pageArea(page)).toContainText("Each engineer is on call for one week in turn.")
  await page.waitForTimeout(600)
  await expect(pageArea(page).getByRole("heading", { level: 2, name: "On-call rota" })).toBeVisible()
  await expect(pageArea(page)).not.toContainText("Deploys go out")
  await expect(page).toHaveURL(/\/space\/eng\/page\/oncall$/)
})

test("switching space through the Spaces navigation loads the other space", async ({ page }) => {
  await page.goto("/space/eng/page/deploys")
  await expect(pageArea(page)).toContainText("Deploys go out")

  await spaces(page).getByRole("link", { name: "Design" }).click()

  await expect(page).toHaveURL(/\/space\/design$/)
  await expect(loadingSpace(page)).toBeVisible()
  await expect(sidebar(page).getByRole("heading", { level: 2, name: "Design" })).toBeVisible()
  await expect(sidebar(page).getByRole("link")).toHaveText(["Brand colours", "Icon set"])
  await expect(pageArea(page)).toContainText("Pick a page from the sidebar.")
})

test("an unknown page shows Page not found inside the space", async ({ page }) => {
  await page.goto("/space/eng/page/nope")
  await expect(sidebar(page).getByRole("heading", { level: 2, name: "Engineering" })).toBeVisible()
  await expect(pageArea(page)).toContainText("Page not found")
  await expect(pageArea(page).getByRole("heading", { level: 2 })).toHaveCount(0)
})

test("an unknown space shows Space not found and no sidebar", async ({ page }) => {
  await page.goto("/space/nope/page/onboarding")
  await expect(page.getByText("Space not found")).toBeVisible()
  await expect(sidebar(page)).toHaveCount(0)
  await expect(pageArea(page)).toHaveCount(0)
  await expect(loadingSpace(page)).toHaveCount(0)
  await expect(page.getByRole("heading", { level: 1, name: "Team wiki" })).toBeVisible()
})

test("back and forward move between visited pages", async ({ page }) => {
  await page.goto("/space/design/page/brand")
  await expect(pageArea(page)).toContainText("Our primary colour is deep teal; use it sparingly.")

  await sidebar(page).getByRole("link", { name: "Icon set" }).click()
  await expect(pageArea(page)).toContainText("All icons are drawn on a 24 pixel grid.")

  await page.goBack()
  await expect(page).toHaveURL(/\/space\/design\/page\/brand$/)
  await expect(pageArea(page).getByRole("heading", { level: 2, name: "Brand colours" })).toBeVisible()
  await expect(pageArea(page)).toContainText("Our primary colour is deep teal")

  await page.goForward()
  await expect(page).toHaveURL(/\/space\/design\/page\/icons$/)
  await expect(pageArea(page)).toContainText("All icons are drawn on a 24 pixel grid.")
})
