import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

test.use({ viewport: { width: 1280, height: 720 } })

const count = (page: Page) => page.getByRole("status", { name: "Loaded posts" })

const posts = (page: Page) => page.getByRole("list", { name: "Posts" })

const items = (page: Page) => posts(page).getByRole("listitem")

const loadMore = (page: Page) => page.getByRole("button", { name: "Load more" })

const scrollY = (page: Page) => page.evaluate(() => window.scrollY)

const scrollToBottom = (page: Page) =>
  page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Feed" })).toBeVisible()
  await expect(count(page)).toHaveText("20 posts loaded")
})

test("opens with the first 20 posts in order", async ({ page }) => {
  await expect(items(page)).toHaveCount(20)
  await expect(items(page).first().getByRole("link", { name: "Post 1", exact: true })).toBeVisible()
  await expect(items(page).first()).toContainText("This is the body of post 1.")
  await expect(items(page).nth(6).getByRole("link", { name: "Post 7", exact: true })).toBeVisible()
  await expect(items(page).nth(19).getByRole("link", { name: "Post 20", exact: true })).toBeAttached()
  await expect(items(page).nth(19)).toContainText("This is the body of post 20.")
  await expect(loadMore(page)).toBeEnabled()
  await expect(page.getByText("No more posts")).toHaveCount(0)
})

test("does not load more on its own while the end is out of view", async ({ page }) => {
  await page.waitForTimeout(700)
  await expect(count(page)).toHaveText("20 posts loaded")
  await expect(items(page)).toHaveCount(20)
})

test("Load more fetches the next 20 posts, disabled while loading", async ({ page }) => {
  await loadMore(page).click()
  await expect(loadMore(page)).toBeDisabled()
  await expect(page.getByText("Loading posts…")).toBeVisible()

  await expect(count(page)).toHaveText("40 posts loaded")
  await expect(items(page)).toHaveCount(40)
  await expect(items(page).nth(20).getByRole("link", { name: "Post 21", exact: true })).toBeAttached()
  await expect(items(page).nth(39).getByRole("link", { name: "Post 40", exact: true })).toBeAttached()
  await expect(items(page).nth(39)).toContainText("This is the body of post 40.")
  await expect(loadMore(page)).toBeEnabled()
  await expect(page.getByText("Loading posts…")).toHaveCount(0)
})

test("scrolling to the end loads exactly one more page each time", async ({ page }) => {
  await scrollToBottom(page)
  await expect(count(page)).toHaveText("40 posts loaded")

  await page.waitForTimeout(700)
  await expect(count(page)).toHaveText("40 posts loaded")

  await scrollToBottom(page)
  await expect(count(page)).toHaveText("60 posts loaded")
  await expect(items(page)).toHaveCount(60)
  await expect(items(page).nth(59).getByRole("link", { name: "Post 60", exact: true })).toBeAttached()
})

test("after 25 pages it shows No more posts and no button", async ({ page }) => {
  test.setTimeout(60_000)

  for (let pageNumber = 2; pageNumber <= 25; pageNumber++) {
    await loadMore(page).click()
    await expect(count(page)).toHaveText(`${pageNumber * 20} posts loaded`)
  }

  await expect(page.getByText("No more posts")).toBeVisible()
  await expect(loadMore(page)).toHaveCount(0)
  await expect(items(page)).toHaveCount(500)
  await expect(items(page).last().getByRole("link", { name: "Post 500", exact: true })).toBeVisible()
  await expect(items(page).last()).toContainText("This is the body of post 500.")

  await scrollToBottom(page)
  await page.waitForTimeout(500)
  await expect(count(page)).toHaveText("500 posts loaded")
})

test("a post link opens the post's page", async ({ page }) => {
  await page.getByRole("link", { name: "Post 7", exact: true }).click()

  await expect(page).toHaveURL(/\/posts\/7$/)
  await expect(page.getByRole("heading", { level: 1, name: "Post 7" })).toBeVisible()
  await expect(page.getByText("This is the body of post 7.")).toBeVisible()
  await expect(page.getByRole("link", { name: "Back to feed" })).toBeVisible()
})

test("opening a post's address directly loads it after a moment", async ({ page }) => {
  await page.goto("/posts/321")

  await expect(page.getByRole("heading", { level: 1, name: "Post 321" })).toBeVisible()
  await expect(page.getByText("This is the body of post 321.")).toBeVisible()
  await expect(page.getByText("Loading post…")).toHaveCount(0)

  await page.getByRole("link", { name: "Back to feed" }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(count(page)).toHaveText("20 posts loaded")
})

test("an unknown post shows Post not found", async ({ page }) => {
  await page.goto("/posts/999")

  await expect(page.getByRole("heading", { level: 1, name: "Post not found" })).toBeVisible()
  await expect(page.getByRole("link", { name: "Back to feed" })).toBeVisible()
})

for (const way of ["browser back", "Back to feed link"] as const) {
  test(`returning with the ${way} keeps the loaded pages and the scroll position`, async ({ page }) => {
    await loadMore(page).click()
    await expect(count(page)).toHaveText("40 posts loaded")

    const link = page.getByRole("link", { name: "Post 25", exact: true })

    await link.scrollIntoViewIfNeeded()
    await page.waitForTimeout(400)
    await expect(count(page)).toHaveText("40 posts loaded")

    const before = await scrollY(page)

    expect(before).toBeGreaterThan(0)

    await link.click()
    await expect(page.getByRole("heading", { level: 1, name: "Post 25" })).toBeVisible()

    if (way === "browser back") {
      await page.goBack()
    } else {
      await page.getByRole("link", { name: "Back to feed" }).click()
    }

    await expect(page.getByRole("heading", { level: 1, name: "Feed" })).toBeVisible()
    await expect(count(page)).toHaveText("40 posts loaded", { timeout: 200 })
    await expect(items(page)).toHaveCount(40)
    await expect.poll(async () => Math.abs((await scrollY(page)) - before)).toBeLessThanOrEqual(2)

    await page.waitForTimeout(500)
    await expect(count(page)).toHaveText("40 posts loaded")

    await loadMore(page).click()
    await expect(count(page)).toHaveText("60 posts loaded")
    await expect(items(page).nth(40).getByRole("link", { name: "Post 41", exact: true })).toBeAttached()
  })
}

test("reloading the feed starts again from the first page", async ({ page }) => {
  await loadMore(page).click()
  await expect(count(page)).toHaveText("40 posts loaded")

  await page.reload()

  await expect(count(page)).toHaveText("20 posts loaded")
  await expect(items(page)).toHaveCount(20)
})
