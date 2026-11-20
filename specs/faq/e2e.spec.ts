import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const groups = ["Orders", "Shipping", "Returns", "Payments", "Account"]

const questions: Record<string, string[]> = {
  Orders: [
    "How do I place an order?",
    "Can I change my order after paying?",
    "How do I cancel an order?",
    "Where can I see my past orders?",
  ],
  Shipping: [
    "How much does shipping cost?",
    "How long does delivery take?",
    "Do you ship abroad?",
    "How do I track my parcel?",
  ],
  Returns: [
    "How many days do I have to return an item?",
    "Are returns free?",
    "When will I get my refund?",
    "What if my item arrived damaged?",
  ],
  Payments: [
    "Which payment methods do you accept?",
    "Can I get an invoice?",
    "Why was my card declined?",
    "Which currencies can I pay in?",
  ],
  Account: [
    "Do I need an account to order?",
    "How do I reset my password?",
    "How do I change my email address?",
    "How do I delete my account?",
  ],
}

const group = (page: Page, name: string) => page.getByRole("region", { name, exact: true })

const question = (page: Page, name: string) => page.getByRole("button", { name, exact: true })

const panel = (page: Page, name: string) => page.getByRole("region", { name, exact: true })

const count = (page: Page) => page.getByRole("status", { name: "Match count" })

const search = (page: Page) => page.getByRole("searchbox", { name: "Search questions" })

const noMatch = (page: Page) => page.getByText("No questions match your search.")

test.describe("from the plain address", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/")
    await expect(page.getByRole("heading", { level: 1, name: "Frequently asked questions" })).toBeVisible()
  })

  test("shows twenty closed questions in five groups, in order", async ({ page }) => {
    await expect(search(page)).toHaveValue("")
    await expect(count(page)).toHaveText("Showing 20 of 20 questions")
    await expect(noMatch(page)).toBeHidden()

    for (const name of groups) {
      await expect(group(page, name)).toBeVisible()
      await expect(group(page, name).getByRole("heading", { level: 2 })).toHaveText(name)
      await expect(group(page, name).getByRole("heading", { level: 3 })).toHaveText(questions[name])
      await expect(group(page, name).getByRole("button")).toHaveCount(4)
      for (const q of questions[name]) {
        await expect(question(page, q)).toHaveAttribute("aria-expanded", "false")
        await expect(panel(page, q)).toBeHidden()
      }
    }
  })

  test("opens an item to show its answer and link, and closes it again", async ({ page }) => {
    await question(page, "How do I place an order?").click()

    await expect(question(page, "How do I place an order?")).toHaveAttribute("aria-expanded", "true")
    await expect(panel(page, "How do I place an order?")).toBeVisible()
    await expect(panel(page, "How do I place an order?")).toContainText(
      "Add items to your basket, open the basket and choose Checkout.",
    )
    await expect(
      panel(page, "How do I place an order?").getByRole("link", { name: "Link to this question" }),
    ).toHaveAttribute("href", /\?q=orders-place$/)

    await question(page, "How do I place an order?").click()

    await expect(question(page, "How do I place an order?")).toHaveAttribute("aria-expanded", "false")
    await expect(panel(page, "How do I place an order?")).toBeHidden()
  })

  test("keeps one open item per group but leaves other groups alone", async ({ page }) => {
    await question(page, "How do I place an order?").click()
    await question(page, "How much does shipping cost?").click()

    await expect(question(page, "How do I place an order?")).toHaveAttribute("aria-expanded", "true")
    await expect(question(page, "How much does shipping cost?")).toHaveAttribute("aria-expanded", "true")
    await expect(panel(page, "How much does shipping cost?")).toContainText(
      "Shipping is free over €50; below that it costs €4.95.",
    )

    await question(page, "Can I change my order after paying?").click()

    await expect(question(page, "Can I change my order after paying?")).toHaveAttribute("aria-expanded", "true")
    await expect(question(page, "How do I place an order?")).toHaveAttribute("aria-expanded", "false")
    await expect(panel(page, "How do I place an order?")).toBeHidden()
    await expect(panel(page, "Can I change my order after paying?")).toContainText(
      "Yes, within one hour of paying, from the order page.",
    )
    await expect(question(page, "How much does shipping cost?")).toHaveAttribute("aria-expanded", "true")
  })

  test("clicking items does not change the address", async ({ page }) => {
    await question(page, "Are returns free?").click()
    await expect(question(page, "Are returns free?")).toHaveAttribute("aria-expanded", "true")
    expect(new URL(page.url()).search).toBe("")
  })

  test("following a question's link puts its ID in the address and keeps it open", async ({ page }) => {
    await question(page, "Are returns free?").click()
    await panel(page, "Are returns free?").getByRole("link", { name: "Link to this question" }).click()

    await expect(page).toHaveURL(/\?q=returns-free$/)
    await expect(question(page, "Are returns free?")).toHaveAttribute("aria-expanded", "true")
    await expect(panel(page, "Are returns free?")).toContainText("Yes, returns are free with the label in your parcel.")
  })

  test("filters by question text, ignoring case, and counts matches", async ({ page }) => {
    await search(page).fill("order")

    await expect(count(page)).toHaveText("Showing 5 of 20 questions")
    await expect(group(page, "Orders")).toBeVisible()
    await expect(group(page, "Orders").getByRole("button")).toHaveCount(4)
    await expect(group(page, "Account")).toBeVisible()
    await expect(group(page, "Account").getByRole("button")).toHaveCount(1)
    await expect(question(page, "Do I need an account to order?")).toBeVisible()
    await expect(group(page, "Shipping")).toBeHidden()
    await expect(group(page, "Returns")).toBeHidden()
    await expect(group(page, "Payments")).toBeHidden()
    await expect(page.getByRole("heading", { level: 2, name: "Shipping" })).toBeHidden()
    await expect(question(page, "How do I reset my password?")).toBeHidden()
    await expect(noMatch(page)).toBeHidden()

    await search(page).fill("HOW DO I")

    await expect(count(page)).toHaveText("Showing 6 of 20 questions")
    await expect(group(page, "Orders").getByRole("button")).toHaveCount(2)
    await expect(group(page, "Shipping").getByRole("button")).toHaveCount(1)
    await expect(group(page, "Account").getByRole("button")).toHaveCount(3)
    await expect(group(page, "Returns")).toBeHidden()
    await expect(group(page, "Payments")).toBeHidden()
    await expect(question(page, "How many days do I have to return an item?")).toBeHidden()
  })

  test("marks every occurrence in its original case", async ({ page }) => {
    await search(page).fill("how do i")

    const marks = question(page, "How do I place an order?").locator("mark")
    await expect(marks).toHaveCount(1)
    await expect(marks).toHaveText("How do I")

    await search(page).fill("re")

    const reMarks = question(page, "Are returns free?").locator("mark")
    await expect(reMarks).toHaveCount(3)
    await expect(reMarks).toHaveText(["re", "re", "re"])

    await search(page).fill("order")

    await expect(group(page, "Orders").locator("mark")).toHaveCount(4)
    await expect(group(page, "Account").locator("mark")).toHaveCount(1)
    await expect(question(page, "Where can I see my past orders?").locator("mark")).toHaveText("order")
  })

  test("trims the search text", async ({ page }) => {
    await search(page).fill("  refund  ")

    await expect(count(page)).toHaveText("Showing 1 of 20 questions")
    await expect(question(page, "When will I get my refund?")).toBeVisible()
    await expect(question(page, "When will I get my refund?").locator("mark")).toHaveText("refund")
    await expect(group(page, "Returns").getByRole("button")).toHaveCount(1)
  })

  test("does not search answers and says when nothing matches", async ({ page }) => {
    await search(page).fill("warehouse")

    await expect(count(page)).toHaveText("Showing 0 of 20 questions")
    await expect(noMatch(page)).toBeVisible()
    for (const name of groups) await expect(group(page, name)).toBeHidden()

    await search(page).fill("zebra")
    await expect(count(page)).toHaveText("Showing 0 of 20 questions")
    await expect(noMatch(page)).toBeVisible()
  })

  test("clearing the search shows everything without marks", async ({ page }) => {
    await search(page).fill("order")
    await expect(count(page)).toHaveText("Showing 5 of 20 questions")

    await search(page).fill("   ")

    await expect(count(page)).toHaveText("Showing 20 of 20 questions")
    await expect(page.locator("mark")).toHaveCount(0)
    for (const name of groups) await expect(group(page, name).getByRole("button")).toHaveCount(4)
    await expect(noMatch(page)).toBeHidden()

    await search(page).fill("")
    await expect(count(page)).toHaveText("Showing 20 of 20 questions")
  })

  test("searching keeps items open, even while hidden", async ({ page }) => {
    await question(page, "How do I cancel an order?").click()
    await search(page).fill("cancel")

    await expect(count(page)).toHaveText("Showing 1 of 20 questions")
    await expect(question(page, "How do I cancel an order?")).toHaveAttribute("aria-expanded", "true")
    await expect(panel(page, "How do I cancel an order?")).toBeVisible()

    await search(page).fill("refund")
    await expect(question(page, "How do I cancel an order?")).toBeHidden()

    await search(page).fill("")
    await expect(question(page, "How do I cancel an order?")).toHaveAttribute("aria-expanded", "true")
    await expect(panel(page, "How do I cancel an order?")).toContainText(
      "Open the order page and choose Cancel order. Orders that have shipped cannot be cancelled.",
    )
  })

  test("the search text is not put in the address", async ({ page }) => {
    await search(page).fill("refund")
    await expect(count(page)).toHaveText("Showing 1 of 20 questions")
    expect(new URL(page.url()).search).toBe("")
  })
})

test("a link opens its question, alone, and scrolls it into view", async ({ page }) => {
  await page.goto("/?q=account-delete")

  await expect(question(page, "How do I delete my account?")).toHaveAttribute("aria-expanded", "true")
  await expect(panel(page, "How do I delete my account?")).toContainText(
    "Write to support and we delete your account within 30 days.",
  )
  await expect(panel(page, "How do I delete my account?")).toBeInViewport()
  await expect(page.getByRole("button", { expanded: true })).toHaveCount(1)
  await expect(count(page)).toHaveText("Showing 20 of 20 questions")
})

test("a link to a question in the middle opens only that one", async ({ page }) => {
  await page.goto("/?q=returns-damaged")

  await expect(question(page, "What if my item arrived damaged?")).toHaveAttribute("aria-expanded", "true")
  await expect(panel(page, "What if my item arrived damaged?")).toContainText(
    "Send us a photo within 7 days and we send a replacement at no cost.",
  )
  await expect(question(page, "Are returns free?")).toHaveAttribute("aria-expanded", "false")
  await expect(page.getByRole("button", { expanded: true })).toHaveCount(1)
})

test("an unknown ID opens nothing and the page still works", async ({ page }) => {
  await page.goto("/?q=no-such-question")

  await expect(page.getByRole("heading", { level: 1, name: "Frequently asked questions" })).toBeVisible()
  await expect(count(page)).toHaveText("Showing 20 of 20 questions")
  await expect(page.getByRole("button", { expanded: true })).toHaveCount(0)

  await question(page, "Why was my card declined?").click()
  await expect(panel(page, "Why was my card declined?")).toContainText(
    "Your bank declined the payment. Try another card or contact your bank.",
  )
})
