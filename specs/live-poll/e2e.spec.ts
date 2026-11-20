import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const OPTIONS = ["Rust", "Go", "Elixir", "Zig"]

const yourVote = (page: Page) => page.getByRole("status", { name: "Your vote" })

const total = (page: Page) => page.getByRole("status", { name: "Total votes" })

const results = (page: Page) => page.getByRole("list", { name: "Results" })

const voteButton = (page: Page, option: string) => page.getByRole("button", { name: `Vote for ${option}` })

const refusal = (page: Page) =>
  page.getByRole("alert").filter({ hasText: "You have already voted. Only your first vote counts." })

const expectResults = async (page: Page, texts: Array<string>, percents: Array<number>) => {
  await expect(results(page).getByRole("listitem")).toHaveText(texts)
  for (const [i, option] of OPTIONS.entries()) {
    await expect(results(page).getByRole("meter", { name: option, exact: true })).toHaveAttribute(
      "aria-valuenow",
      String(percents[i])
    )
  }
}

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Live poll" })).toBeVisible()
})

test("shows the question, the vote buttons and the not-voted state", async ({ page }) => {
  await expect(
    page.getByRole("heading", { level: 2, name: "Which language should the team learn next?" })
  ).toBeVisible()
  await expect(page.getByRole("heading", { level: 2, name: "Results" })).toBeVisible()
  for (const option of OPTIONS) {
    await expect(voteButton(page, option)).toBeEnabled()
  }
  await expect(yourVote(page)).toHaveText("You have not voted yet.")
  await expect(page.getByRole("alert").filter({ hasText: "already voted" })).toHaveCount(0)
})

test("the first stream message shows the starting results with percentages adding to 100", async ({ page }) => {
  await expect(total(page)).toHaveText("21 votes")
  await expectResults(
    page,
    ["Rust: 9 votes, 43%", "Go: 6 votes, 29%", "Elixir: 4 votes, 19%", "Zig: 2 votes, 9%"],
    [43, 29, 19, 9]
  )
  for (const option of OPTIONS) {
    const meter = results(page).getByRole("meter", { name: option, exact: true })
    await expect(meter).toHaveAttribute("aria-valuemin", "0")
    await expect(meter).toHaveAttribute("aria-valuemax", "100")
  }
})

test("voting disables the buttons while sending, then shows the vote", async ({ page }) => {
  await expect(total(page)).toHaveText("21 votes")
  await voteButton(page, "Rust").click()

  await expect(yourVote(page)).toHaveText("Sending your vote…")
  for (const option of OPTIONS) {
    await expect(voteButton(page, option)).toBeDisabled()
  }

  await expect(yourVote(page)).toHaveText("You voted for Rust.")
  for (const option of OPTIONS) {
    await expect(voteButton(page, option)).toBeEnabled()
  }
})

test("an accepted vote for Rust reaches the chart through the stream", async ({ page }) => {
  await expect(total(page)).toHaveText("21 votes")
  await voteButton(page, "Rust").click()
  await expect(yourVote(page)).toHaveText("You voted for Rust.")

  await expect(total(page)).toHaveText("22 votes")
  await expectResults(
    page,
    ["Rust: 10 votes, 46%", "Go: 6 votes, 27%", "Elixir: 4 votes, 18%", "Zig: 2 votes, 9%"],
    [46, 27, 18, 9]
  )
})

test("an accepted vote for Zig reaches the chart through the stream", async ({ page }) => {
  await voteButton(page, "Zig").click()
  await expect(yourVote(page)).toHaveText("You voted for Zig.")

  await expect(total(page)).toHaveText("22 votes")
  await expectResults(
    page,
    ["Rust: 9 votes, 41%", "Go: 6 votes, 27%", "Elixir: 4 votes, 18%", "Zig: 3 votes, 14%"],
    [41, 27, 18, 14]
  )
})

test("a second vote is refused, shown, and changes nothing", async ({ page }) => {
  await voteButton(page, "Elixir").click()
  await expect(yourVote(page)).toHaveText("You voted for Elixir.")
  await expect(total(page)).toHaveText("22 votes")

  await voteButton(page, "Go").click()
  await expect(refusal(page)).toBeVisible()
  await expect(yourVote(page)).toHaveText("You voted for Elixir.")

  await page.waitForTimeout(2500)
  await expect(total(page)).toHaveText("22 votes")
  await expectResults(
    page,
    ["Rust: 9 votes, 41%", "Go: 6 votes, 27%", "Elixir: 5 votes, 23%", "Zig: 2 votes, 9%"],
    [41, 27, 23, 9]
  )

  await voteButton(page, "Zig").click()
  await expect(refusal(page)).toBeHidden()
  await expect(refusal(page)).toBeVisible()
  await expect(yourVote(page)).toHaveText("You voted for Elixir.")
})

test("the vote and the server's counts survive a reload", async ({ page }) => {
  await voteButton(page, "Go").click()
  await expect(yourVote(page)).toHaveText("You voted for Go.")

  await page.reload()
  await expect(yourVote(page)).toHaveText("You voted for Go.")
  await expect(total(page)).toHaveText("22 votes")
  await expectResults(
    page,
    ["Rust: 9 votes, 41%", "Go: 7 votes, 32%", "Elixir: 4 votes, 18%", "Zig: 2 votes, 9%"],
    [41, 32, 18, 9]
  )

  await voteButton(page, "Rust").click()
  await expect(refusal(page)).toBeVisible()
  await expect(yourVote(page)).toHaveText("You voted for Go.")
  await page.waitForTimeout(2500)
  await expect(total(page)).toHaveText("22 votes")
  await expect(results(page).getByRole("listitem").first()).toHaveText("Rust: 9 votes, 41%")
})
