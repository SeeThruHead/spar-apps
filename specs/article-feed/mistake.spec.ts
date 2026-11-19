import { expect, test } from "../../kit/src/e2e.ts"

test("eight cards with three authors cost four calls, not nine", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("article", { name: "Keyed lists" })).toContainText("By Grace Hopper")
  await expect(page.getByRole("article", { name: "The outbox" })).toContainText("By Alan Turing")
  await page.waitForTimeout(600)

  await expect(page.getByRole("status", { name: "Server calls" })).toHaveText("4")
})
