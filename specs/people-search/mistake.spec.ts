import { expect, test } from "../../kit/src/e2e.ts"

test("the slow answer for the first letter does not replace the results for the whole word", async ({ page }) => {
  await page.goto("/")

  const box = page.getByRole("searchbox", { name: "Search people" })
  const state = page.getByRole("status", { name: "Search state" })
  const results = page.getByRole("list", { name: "Results" }).getByRole("listitem")

  await box.pressSequentially("ada", { delay: 40 })
  await expect(state).toHaveText('2 found for "ada"')
  await expect(results).toHaveText(["Ada Lovelace", "Adam Smith"])
  await page.waitForTimeout(1300)

  await expect(state).toHaveText('2 found for "ada"')
  await expect(results).toHaveText(["Ada Lovelace", "Adam Smith"])
})
