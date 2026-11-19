import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const feed = (page: Page) => page.getByRole("list", { name: "Articles" })

const titles = [
  "Typed routes",
  "Queries without waterfalls",
  "A store is a state machine",
  "Forms that validate",
  "One trace per click",
  "Server rendering",
  "The outbox",
  "Keyed lists",
]

test("shows the eight articles in the server's order with their authors", async ({ page }) => {
  await page.goto("/")

  await expect(page.getByRole("heading", { level: 1, name: "Articles" })).toBeVisible()
  await expect(feed(page).getByRole("article")).toHaveCount(8)
  await expect(feed(page).getByRole("heading", { level: 2 })).toHaveText(titles)
  await expect(page.getByRole("article", { name: "Typed routes" })).toContainText("By Ada Lovelace")
  await expect(page.getByRole("article", { name: "Forms that validate" })).toContainText("By Alan Turing")
  await expect(page.getByRole("article", { name: "Keyed lists" })).toContainText("By Grace Hopper")
})

test("says it is loading before the list is there", async ({ page }) => {
  await page.goto("/", { waitUntil: "commit" })

  await expect(page.getByRole("status").filter({ hasText: "Loading articles" })).toBeVisible()
  await expect(feed(page).getByRole("article")).toHaveCount(8)
  await expect(page.getByRole("status").filter({ hasText: "Loading articles" })).toHaveCount(0)
})

test("counts the server's calls and Reload asks again", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("article", { name: "Keyed lists" })).toContainText("By Grace Hopper")

  const before = Number(await page.getByRole("status", { name: "Server calls" }).textContent())

  expect(before).toBeGreaterThanOrEqual(4)
  await page.getByRole("button", { name: "Reload" }).click()
  await expect
    .poll(async () => Number(await page.getByRole("status", { name: "Server calls" }).textContent()))
    .toBeGreaterThan(before)
  await expect(feed(page).getByRole("article")).toHaveCount(8)
  await expect(page.getByRole("article", { name: "The outbox" })).toContainText("By Alan Turing")
})
