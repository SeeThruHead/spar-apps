import { expect, test } from "../../kit/src/e2e.ts"

test("the dashboard is ready after two round trips, not five", async ({ page }) => {
  await page.goto("/", { waitUntil: "commit" })
  await expect(page.getByRole("status", { name: "Dashboard state" })).toHaveText("Dashboard ready")

  expect(await page.evaluate(() => performance.now())).toBeLessThan(1000)
})

test("the independent panels do not wait for the person", async ({ page }) => {
  await page.goto("/", { waitUntil: "commit" })
  await expect(page.getByRole("region", { name: "Billing", exact: true })).toContainText("Team plan")
  await expect(page.getByRole("region", { name: "Activity", exact: true })).toContainText("Deployed api")

  expect(await page.evaluate(() => performance.now())).toBeLessThan(650)
})
