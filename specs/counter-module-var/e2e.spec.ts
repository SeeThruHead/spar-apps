import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const count = (page: Page, name: string) => page.getByRole("status", { name: `${name} count` })

const total = (page: Page) => page.getByRole("status", { name: "Total" })

const history = (page: Page) => page.getByRole("list", { name: "History" }).getByRole("listitem")

const increase = (page: Page, name: string) => page.getByRole("button", { name: `Increase ${name}` }).click()

const decrease = (page: Page, name: string) => page.getByRole("button", { name: `Decrease ${name}` }).click()

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Counters" })).toBeVisible()
})

test("shows the three starting counters, the total and an empty history", async ({ page }) => {
  await expect(count(page, "Apples")).toHaveText("2")
  await expect(count(page, "Pears")).toHaveText("0")
  await expect(count(page, "Plums")).toHaveText("5")
  await expect(total(page)).toHaveText("7")
  await expect(page.getByRole("heading", { level: 2, name: "History" })).toBeVisible()
  await expect(history(page)).toHaveCount(0)
  await expect(page.getByText("No changes yet")).toBeVisible()
  await expect(page.getByRole("button", { name: "Reset all" })).toBeVisible()
})

test("each counter sits in a group named after it with its two buttons", async ({ page }) => {
  for (const name of ["Apples", "Pears", "Plums"]) {
    const group = page.getByRole("group", { name })

    await expect(group).toBeVisible()
    await expect(group.getByRole("button", { name: `Increase ${name}` })).toHaveText("+")
    await expect(group.getByRole("button", { name: `Decrease ${name}` })).toHaveText("−")
    await expect(group.getByRole("status", { name: `${name} count` })).toBeVisible()
  }
})

test("Increase adds one, updates the total and logs the change", async ({ page }) => {
  await increase(page, "Apples")

  await expect(count(page, "Apples")).toHaveText("3")
  await expect(total(page)).toHaveText("8")
  await expect(history(page)).toHaveText(["Apples +1 (now 3)"])
  await expect(page.getByText("No changes yet")).toBeHidden()
})

test("Decrease subtracts one and may go below zero", async ({ page }) => {
  await decrease(page, "Pears")
  await decrease(page, "Pears")

  await expect(count(page, "Pears")).toHaveText("-2")
  await expect(total(page)).toHaveText("5")
  await expect(history(page)).toHaveText(["Pears -1 (now -2)", "Pears -1 (now -1)"])
})

test("history lists the newest change first across counters", async ({ page }) => {
  await increase(page, "Plums")
  await decrease(page, "Apples")
  await increase(page, "Pears")

  await expect(count(page, "Apples")).toHaveText("1")
  await expect(count(page, "Pears")).toHaveText("1")
  await expect(count(page, "Plums")).toHaveText("6")
  await expect(total(page)).toHaveText("8")
  await expect(history(page)).toHaveText(["Pears +1 (now 1)", "Apples -1 (now 1)", "Plums +1 (now 6)"])
})

test("history keeps only the 20 most recent entries", async ({ page }) => {
  for (let i = 0; i < 21; i++) await increase(page, "Apples")

  await expect(count(page, "Apples")).toHaveText("23")
  await expect(total(page)).toHaveText("28")
  await expect(history(page)).toHaveCount(20)
  await expect(history(page).first()).toHaveText("Apples +1 (now 23)")
  await expect(history(page).last()).toHaveText("Apples +1 (now 4)")
})

test("Reset all puts every counter to zero and logs it", async ({ page }) => {
  await increase(page, "Apples")
  await decrease(page, "Plums")
  await page.getByRole("button", { name: "Reset all" }).click()

  await expect(count(page, "Apples")).toHaveText("0")
  await expect(count(page, "Pears")).toHaveText("0")
  await expect(count(page, "Plums")).toHaveText("0")
  await expect(history(page)).toHaveText(["Reset all", "Plums -1 (now 4)", "Apples +1 (now 3)"])

  await increase(page, "Pears")

  await expect(count(page, "Pears")).toHaveText("1")
  await expect(history(page).first()).toHaveText("Pears +1 (now 1)")
  await expect(history(page)).toHaveCount(4)
})

test("Reset all is logged every time, even when everything is already zero", async ({ page }) => {
  await page.getByRole("button", { name: "Reset all" }).click()
  await page.getByRole("button", { name: "Reset all" }).click()

  await expect(count(page, "Apples")).toHaveText("0")
  await expect(count(page, "Plums")).toHaveText("0")
  await expect(history(page)).toHaveText(["Reset all", "Reset all"])
})
