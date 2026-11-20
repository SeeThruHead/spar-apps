import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const photos = (page: Page) => page.getByRole("list", { name: "Photos" })

const total = (page: Page) => page.getByRole("status", { name: "Total likes" })

const likes = (page: Page, title: string) => page.getByRole("status", { name: `Likes for ${title}` })

const likeButton = (page: Page, title: string) => page.getByRole("button", { name: `Like ${title}`, exact: true })

const start: [string, string][] = [
  ["Harbor at dawn", "12"],
  ["Mountain lake", "30"],
  ["City lights", "7"],
  ["Desert road", "0"],
  ["Forest path", "19"],
  ["Snowy owl", "41"],
]

// Well under the server's 400 ms, so these checks only pass if the page did not wait for it.
const atOnce = { timeout: 300 }

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Photos" })).toBeVisible()
})

test("shows the six starting photos in order with their counts", async ({ page }) => {
  await expect(total(page)).toHaveText("109")
  await expect(photos(page).getByRole("listitem")).toHaveCount(6)
  await expect(photos(page).getByRole("heading", { level: 2 })).toHaveText(start.map(([title]) => title))

  for (const [index, [title, count]] of start.entries()) {
    const item = photos(page).getByRole("listitem").nth(index)

    await expect(item.getByRole("img", { name: title })).toBeVisible()
    await expect(item.getByRole("status", { name: `Likes for ${title}` })).toHaveText(count)
    await expect(item.getByRole("button", { name: `Like ${title}` })).toHaveAttribute("aria-pressed", "false")
    await expect(item.getByRole("button", { name: `Like ${title}` })).toBeEnabled()
  }
})

test("a like shows at once, before the server answers", async ({ page }) => {
  await likeButton(page, "Harbor at dawn").click()

  await expect(likes(page, "Harbor at dawn")).toHaveText("13", atOnce)
  await expect(total(page)).toHaveText("110", atOnce)
  await expect(likeButton(page, "Harbor at dawn")).toHaveAttribute("aria-pressed", "true", atOnce)
  await expect(likeButton(page, "Harbor at dawn")).toBeDisabled(atOnce)
  await expect(likes(page, "Mountain lake")).toHaveText("30")
})

test("an accepted like stays after the server answers", async ({ page }) => {
  await likeButton(page, "Snowy owl").click()
  await expect(likes(page, "Snowy owl")).toHaveText("42", atOnce)

  await page.waitForTimeout(800)

  await expect(likes(page, "Snowy owl")).toHaveText("42")
  await expect(total(page)).toHaveText("110")
  await expect(likeButton(page, "Snowy owl")).toHaveAttribute("aria-pressed", "true")
  await expect(likeButton(page, "Snowy owl")).toBeDisabled()
})

test("three likes in a row each show at once and are all kept", async ({ page }) => {
  await likeButton(page, "Harbor at dawn").click()
  await likeButton(page, "Mountain lake").click()
  await likeButton(page, "City lights").click()

  await expect(likes(page, "City lights")).toHaveText("8", atOnce)

  await page.waitForTimeout(800)

  await expect(likes(page, "Harbor at dawn")).toHaveText("13")
  await expect(likes(page, "Mountain lake")).toHaveText("31")
  await expect(likes(page, "City lights")).toHaveText("8")
  await expect(likes(page, "Desert road")).toHaveText("0")
  await expect(total(page)).toHaveText("112")
  for (const title of ["Harbor at dawn", "Mountain lake", "City lights"]) {
    await expect(likeButton(page, title)).toHaveAttribute("aria-pressed", "true")
  }
  await expect(likeButton(page, "Desert road")).toHaveAttribute("aria-pressed", "false")
})

test("the fourth like also shows at once", async ({ page }) => {
  await likeButton(page, "Harbor at dawn").click()
  await likeButton(page, "Mountain lake").click()
  await likeButton(page, "City lights").click()
  await likeButton(page, "Forest path").click()

  await expect(likes(page, "Forest path")).toHaveText("20", atOnce)
  await expect(likeButton(page, "Forest path")).toHaveAttribute("aria-pressed", "true", atOnce)
})

test("a liked photo cannot be liked again", async ({ page }) => {
  await likeButton(page, "Desert road").click()
  await expect(likes(page, "Desert road")).toHaveText("1", atOnce)

  await page.waitForTimeout(800)

  await expect(likeButton(page, "Desert road")).toBeDisabled()
  await likeButton(page, "Desert road").click({ force: true })
  await expect(likes(page, "Desert road")).toHaveText("1")
  await expect(total(page)).toHaveText("110")
})
