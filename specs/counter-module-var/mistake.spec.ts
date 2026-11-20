import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const names = ["Apples", "Pears", "Plums"]

const total = (page: Page) => page.getByRole("status", { name: "Total" })

const sumOfCounters = async (page: Page) => {
  let sum = 0
  for (const name of names) sum += Number((await page.getByRole("status", { name: `${name} count` }).innerText()).trim())
  return sum
}

const expectTotalMatchesCounters = async (page: Page) => {
  await expect(async () => {
    expect(Number((await total(page).innerText()).trim())).toBe(await sumOfCounters(page))
  }).toPass()
}

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Counters" })).toBeVisible()
})

test("the total shown is the sum of the counters after every change, including Reset all", async ({ page }) => {
  await expectTotalMatchesCounters(page)

  const steps = ["Increase Apples", "Decrease Plums", "Decrease Plums", "Increase Pears", "Reset all", "Increase Plums", "Decrease Apples", "Reset all"]

  for (const step of steps) {
    await page.getByRole("button", { name: step, exact: true }).click()
    await expectTotalMatchesCounters(page)
  }
})

test("after Reset all the total is 0 and counts on from there", async ({ page }) => {
  await increase(page, "Apples")
  await increase(page, "Plums")
  await page.getByRole("button", { name: "Reset all" }).click()

  await expect(total(page)).toHaveText("0")

  await increase(page, "Pears")

  await expect(total(page)).toHaveText("1")
})

function increase(page: Page, name: string) {
  return page.getByRole("button", { name: `Increase ${name}` }).click()
}
