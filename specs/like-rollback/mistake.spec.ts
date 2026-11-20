import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const total = (page: Page) => page.getByRole("status", { name: "Total likes" })

const likes = (page: Page, title: string) => page.getByRole("status", { name: `Likes for ${title}` })

const likeButton = (page: Page, title: string) => page.getByRole("button", { name: `Like ${title}`, exact: true })

const failureMessage = (page: Page) =>
  page
    .getByRole("alert")
    .or(page.getByRole("status"))
    .filter({ hasText: /fail|could ?n[o']t|not saved|try again|error|refused|went wrong/i })
    .first()

// Calls 1-3 are accepted; call 4 (Desert road) is refused by the server.
const likeFourInARow = async (page: Page) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Photos" })).toBeVisible()
  for (const title of ["Harbor at dawn", "Mountain lake", "City lights", "Desert road"]) {
    await likeButton(page, title).click()
  }
  await expect(likes(page, "Desert road")).toHaveText("1", { timeout: 300 })
}

test("a refused like is taken back and the user is told it failed", async ({ page }) => {
  await likeFourInARow(page)

  await expect(likes(page, "Desert road")).toHaveText("0", { timeout: 2000 })
  await expect(likeButton(page, "Desert road")).toHaveAttribute("aria-pressed", "false")
  await expect(likeButton(page, "Desert road")).toBeEnabled()
  await expect(failureMessage(page)).toBeVisible()

  // The accepted likes are untouched; the shown counts match the server's.
  await expect(likes(page, "Harbor at dawn")).toHaveText("13")
  await expect(likes(page, "Mountain lake")).toHaveText("31")
  await expect(likes(page, "City lights")).toHaveText("8")
  await expect(total(page)).toHaveText("112")
})

test("after a refusal the photo can be liked again and that like is kept", async ({ page }) => {
  await likeFourInARow(page)
  await expect(likeButton(page, "Desert road")).toBeEnabled({ timeout: 2000 })

  await likeButton(page, "Desert road").click()
  await expect(likes(page, "Desert road")).toHaveText("1", { timeout: 300 })

  await page.waitForTimeout(800)

  await expect(likes(page, "Desert road")).toHaveText("1")
  await expect(likeButton(page, "Desert road")).toHaveAttribute("aria-pressed", "true")
  await expect(total(page)).toHaveText("113")
})
