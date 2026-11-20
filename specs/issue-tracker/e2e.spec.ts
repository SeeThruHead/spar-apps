import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const issues = (page: Page) => page.getByRole("list", { name: "Issues" })

const count = (page: Page) => page.getByRole("status", { name: "Issue count" })

const filters = (page: Page) => page.getByRole("form", { name: "Filters" })

const select = (page: Page, name: string) => filters(page).getByRole("combobox", { name })

const breadcrumb = (page: Page) => page.getByRole("navigation", { name: "Breadcrumb" })

const issueState = (page: Page) => page.getByRole("status", { name: "Issue state" })

const alertSaying = (page: Page, text: string) => page.getByRole("alert").filter({ hasText: text }).first()

const title = (page: Page, text: string) => page.getByRole("heading", { level: 2, name: text, exact: true })

const openIssue = async (page: Page, issueTitle: string) => {
  await issues(page).getByRole("link", { name: issueTitle, exact: true }).click()
  await expect(title(page, issueTitle)).toBeVisible()
}

const backToList = async (page: Page) => {
  await breadcrumb(page).getByRole("link", { name: "Issues", exact: true }).click()
  await expect(count(page)).toBeVisible()
}

test("home page shows the app shell and the projects", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Projects" })).toBeVisible()
  await expect(page.getByText("Choose a project.")).toBeVisible()
  await expect(page.getByRole("banner").getByRole("link", { name: "Issue tracker" })).toBeVisible()
  await expect(page.getByRole("banner")).toContainText("Signed in as Ada")
  const nav = page.getByRole("navigation", { name: "Projects" })
  await expect(nav.getByRole("link", { name: "Web app" })).toHaveAttribute("href", /\/p\/web\/issues$/)
  await expect(nav.getByRole("link", { name: "API" })).toHaveAttribute("href", /\/p\/api\/issues$/)
})

test("the default list shows the open issues of a project in id order", async ({ page }) => {
  await page.goto("/p/web/issues")
  await expect(page.getByRole("heading", { level: 1, name: "Web app" })).toBeVisible()
  await expect(count(page)).toHaveText("5 issues")
  const items = issues(page).getByRole("listitem")
  await expect(items).toHaveCount(5)
  await expect(items.nth(0)).toContainText("#1")
  await expect(items.nth(0)).toContainText("Login button does nothing")
  await expect(items.nth(0)).toContainText("Open")
  await expect(items.nth(0)).toContainText("bug")
  await expect(items.nth(0)).toContainText("Ada")
  await expect(items.nth(1)).toContainText("Add dark mode")
  await expect(items.nth(1)).toContainText("Grace")
  await expect(items.nth(2)).toContainText("#4")
  await expect(items.nth(2)).toContainText("Dark mode: pick colours")
  await expect(items.nth(3)).toContainText("Crash on empty search")
  await expect(items.nth(3)).toContainText("Unassigned")
  await expect(items.nth(4)).toContainText("Release checklist")
  await expect(issues(page).getByRole("link", { name: "Add dark mode", exact: true })).toHaveAttribute(
    "href",
    /\/p\/web\/issues\/2$/,
  )
  await expect(select(page, "State")).toHaveValue("open")
  await expect(breadcrumb(page).getByRole("link", { name: "Issues", exact: true })).toBeVisible()
})

test("/p/web replaces the address with the issue list", async ({ page }) => {
  await page.goto("/p/web")
  await expect(page).toHaveURL(/\/p\/web\/issues$/)
  await expect(count(page)).toHaveText("5 issues")
})

test("changing filters writes them to the address in order and reloads the list", async ({ page }) => {
  await page.goto("/p/web/issues")
  await expect(count(page)).toHaveText("5 issues")

  await select(page, "State").selectOption({ label: "All" })
  await expect(page).toHaveURL(/\/p\/web\/issues\?state=all$/)
  await expect(count(page)).toHaveText("8 issues")

  await select(page, "Assignee").selectOption({ label: "Ada" })
  await expect(page).toHaveURL(/\/p\/web\/issues\?state=all&assignee=ada$/)
  await expect(count(page)).toHaveText("4 issues")

  await select(page, "Label").selectOption({ label: "bug" })
  await expect(page).toHaveURL(/\/p\/web\/issues\?state=all&label=bug&assignee=ada$/)
  await expect(count(page)).toHaveText("1 issue")
  await expect(issues(page).getByRole("listitem")).toHaveCount(1)
  await expect(issues(page)).toContainText("Login button does nothing")

  await select(page, "State").selectOption({ label: "Open" })
  await select(page, "Label").selectOption({ label: "Any label" })
  await select(page, "Assignee").selectOption({ label: "Anyone" })
  await expect(page).toHaveURL(/\/p\/web\/issues$/)
  await expect(count(page)).toHaveText("5 issues")
})

test("shows a loading text while the list loads", async ({ page }) => {
  await page.goto("/p/web/issues")
  await expect(count(page)).toHaveText("5 issues")
  await select(page, "State").selectOption({ label: "Closed" })
  await expect(page.getByText("Loading issues…")).toBeVisible()
  await expect(count(page)).toHaveText("3 issues")
  await expect(page.getByText("Loading issues…")).toBeHidden()
  const items = issues(page).getByRole("listitem")
  await expect(items.nth(0)).toContainText("Write setup guide")
  await expect(items.nth(1)).toContainText("Dark mode: toggle in settings")
  await expect(items.nth(2)).toContainText("Release checklist: tag version")
})

test("opening an address with filters sets the selects", async ({ page }) => {
  await page.goto("/p/web/issues?label=bug")
  await expect(count(page)).toHaveText("2 issues")
  await expect(select(page, "Label")).toHaveValue("bug")
  await expect(select(page, "State")).toHaveValue("open")

  await page.goto("/p/web/issues?assignee=none")
  await expect(count(page)).toHaveText("1 issue")
  await expect(select(page, "Assignee")).toHaveValue("none")
  await expect(issues(page)).toContainText("Crash on empty search")

  await page.goto("/p/web/issues?assignee=grace")
  await expect(count(page)).toHaveText("2 issues")
})

test("shows a message when no issue matches", async ({ page }) => {
  await page.goto("/p/web/issues?state=closed&label=bug")
  await expect(count(page)).toHaveText("0 issues")
  await expect(page.getByText("No issues match these filters.")).toBeVisible()
  await expect(issues(page)).toHaveCount(0)
})

test("back from an issue returns to the filtered list", async ({ page }) => {
  await page.goto("/p/web/issues?label=bug")
  await expect(count(page)).toHaveText("2 issues")
  await openIssue(page, "Login button does nothing")
  await expect(page).toHaveURL(/\/p\/web\/issues\/1$/)
  await page.goBack()
  await expect(page).toHaveURL(/\/p\/web\/issues\?label=bug$/)
  await expect(select(page, "Label")).toHaveValue("bug")
  await expect(count(page)).toHaveText("2 issues")
})

test("the shell navigation switches projects", async ({ page }) => {
  await page.goto("/p/web/issues")
  await expect(count(page)).toHaveText("5 issues")
  await page.getByRole("navigation", { name: "Projects" }).getByRole("link", { name: "API" }).click()
  await expect(page).toHaveURL(/\/p\/api\/issues$/)
  await expect(page.getByRole("heading", { level: 1, name: "API" })).toBeVisible()
  await expect(count(page)).toHaveText("2 issues")
  await expect(issues(page).getByRole("listitem").nth(0)).toContainText("Rate limit headers missing")
  await expect(issues(page).getByRole("listitem").nth(1)).toContainText("Document pagination")
  await page.getByRole("banner").getByRole("link", { name: "Issue tracker" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Projects" })).toBeVisible()
})

test("an unknown project shows Project not found", async ({ page }) => {
  await page.goto("/p/nope/issues")
  await expect(page.getByRole("heading", { level: 1, name: "Project not found" })).toBeVisible()
  await expect(page.getByRole("form", { name: "Filters" })).toHaveCount(0)
})

test("an issue page shows the issue, its sub-tasks and comments", async ({ page }) => {
  await page.goto("/p/web/issues/2")
  await expect(page.getByText("Loading issue…")).toBeVisible()
  await expect(title(page, "Add dark mode")).toBeVisible()
  await expect(breadcrumb(page)).toContainText("#2")
  await expect(issueState(page)).toHaveText("Open")
  await expect(page.getByText("Label: feature")).toBeVisible()
  await expect(page.getByText("Assignee: Grace")).toBeVisible()
  await expect(page.getByRole("button", { name: "Close issue" })).toBeEnabled()

  await expect(page.getByRole("heading", { level: 3, name: "Sub-tasks" })).toBeVisible()
  const subtasks = page.getByRole("list", { name: "Sub-tasks" }).getByRole("listitem")
  await expect(subtasks).toHaveCount(2)
  await expect(subtasks.nth(0)).toContainText("Dark mode: pick colours")
  await expect(subtasks.nth(0)).toContainText("Open")
  await expect(subtasks.nth(1)).toContainText("Dark mode: toggle in settings")
  await expect(subtasks.nth(1)).toContainText("Closed")

  await expect(page.getByRole("heading", { level: 3, name: "Comments" })).toBeVisible()
  const comments = page.getByRole("list", { name: "Comments" }).getByRole("listitem")
  await expect(comments).toHaveCount(1)
  await expect(comments.nth(0)).toHaveText("Alan: Should it follow the system setting?")
})

test("an issue with two comments lists them oldest first", async ({ page }) => {
  await page.goto("/p/web/issues/1")
  await expect(title(page, "Login button does nothing")).toBeVisible()
  const comments = page.getByRole("list", { name: "Comments" }).getByRole("listitem")
  await expect(comments).toHaveText(["Grace: I can reproduce this on Firefox.", "Ada: Looking into it."])
  await expect(page.getByText("No sub-tasks.")).toBeVisible()
  await expect(page.getByText("Assignee: Ada")).toBeVisible()
})

test("a sub-task links to its parent and an unassigned issue says so", async ({ page }) => {
  await page.goto("/p/web/issues/6")
  await expect(title(page, "Crash on empty search")).toBeVisible()
  await expect(page.getByText("Assignee: Unassigned")).toBeVisible()
  await expect(page.getByText("No comments yet.")).toBeVisible()

  await page.goto("/p/web/issues/4")
  await expect(title(page, "Dark mode: pick colours")).toBeVisible()
  await page.getByRole("link", { name: "Add dark mode", exact: true }).click()
  await expect(page).toHaveURL(/\/p\/web\/issues\/2$/)
  await expect(title(page, "Add dark mode")).toBeVisible()
})

test("an unknown issue shows Issue not found", async ({ page }) => {
  await page.goto("/p/web/issues/99")
  await expect(title(page, "Issue not found")).toBeVisible()
  await expect(page.getByRole("button", { name: "Close issue" })).toHaveCount(0)
})

test("closing an issue shows at once and the list follows", async ({ page }) => {
  await page.goto("/p/web/issues")
  await expect(count(page)).toHaveText("5 issues")
  await openIssue(page, "Login button does nothing")
  await page.getByRole("button", { name: "Close issue" }).click()

  await expect(issueState(page)).toHaveText("Closed", { timeout: 200 })
  await expect(page.getByRole("button", { name: "Reopen issue" })).toBeDisabled({ timeout: 200 })
  await expect(page.getByRole("button", { name: "Reopen issue" })).toBeEnabled()
  await expect(issueState(page)).toHaveText("Closed")
  await expect(page.getByRole("alert")).toHaveCount(0)

  await backToList(page)
  await expect(count(page)).toHaveText("4 issues")
  await expect(issues(page)).not.toContainText("Login button does nothing")

  await select(page, "State").selectOption({ label: "Closed" })
  await expect(count(page)).toHaveText("4 issues")
  await expect(issues(page).getByRole("listitem").nth(0)).toContainText("Login button does nothing")
})

test("reopening a closed issue", async ({ page }) => {
  await page.goto("/p/web/issues?state=closed")
  await expect(count(page)).toHaveText("3 issues")
  await openIssue(page, "Write setup guide")
  await page.getByRole("button", { name: "Reopen issue" }).click()
  await expect(issueState(page)).toHaveText("Open", { timeout: 200 })
  await expect(page.getByRole("button", { name: "Close issue" })).toBeEnabled()

  await backToList(page)
  await expect(count(page)).toHaveText("6 issues")
  await expect(issues(page)).toContainText("Write setup guide")
})

test("closing an issue with an open sub-task rolls back with a message", async ({ page }) => {
  await page.goto("/p/web/issues")
  await expect(count(page)).toHaveText("5 issues")
  await openIssue(page, "Add dark mode")
  await page.getByRole("button", { name: "Close issue" }).click()

  await expect(issueState(page)).toHaveText("Closed", { timeout: 200 })
  await expect(alertSaying(page, "Could not close #2: it has open sub-tasks.")).toBeVisible()
  await expect(issueState(page)).toHaveText("Open")
  await expect(page.getByRole("button", { name: "Close issue" })).toBeEnabled()

  await backToList(page)
  await expect(count(page)).toHaveText("5 issues")
  await expect(issues(page)).toContainText("Add dark mode")
})

test("closing an issue whose sub-tasks are all closed is accepted", async ({ page }) => {
  await page.goto("/p/web/issues")
  await expect(count(page)).toHaveText("5 issues")
  await openIssue(page, "Release checklist")
  await page.getByRole("button", { name: "Close issue" }).click()
  await expect(page.getByRole("button", { name: "Reopen issue" })).toBeEnabled()
  await expect(issueState(page)).toHaveText("Closed")
  await expect(page.getByRole("alert")).toHaveCount(0)
})

test("after its open sub-task is closed, the parent can be closed", async ({ page }) => {
  await page.goto("/p/web/issues")
  await expect(count(page)).toHaveText("5 issues")
  await openIssue(page, "Add dark mode")

  await page.getByRole("list", { name: "Sub-tasks" }).getByRole("link", { name: "Dark mode: pick colours", exact: true }).click()
  await expect(title(page, "Dark mode: pick colours")).toBeVisible()
  await page.getByRole("button", { name: "Close issue" }).click()
  await expect(page.getByRole("button", { name: "Reopen issue" })).toBeEnabled()
  await expect(issueState(page)).toHaveText("Closed")

  await page.getByRole("link", { name: "Add dark mode", exact: true }).click()
  await expect(title(page, "Add dark mode")).toBeVisible()
  const subtasks = page.getByRole("list", { name: "Sub-tasks" }).getByRole("listitem")
  await expect(subtasks.nth(0)).toContainText("Closed")
  await page.getByRole("button", { name: "Close issue" }).click()
  await expect(page.getByRole("button", { name: "Reopen issue" })).toBeEnabled()
  await expect(issueState(page)).toHaveText("Closed")
  await expect(page.getByRole("alert")).toHaveCount(0)
})

test("an empty comment is refused", async ({ page }) => {
  await page.goto("/p/web/issues/3")
  await expect(title(page, "Write setup guide")).toBeVisible()
  const form = page.getByRole("form", { name: "Add comment" })
  await form.getByRole("textbox", { name: "Comment" }).fill("   ")
  await form.getByRole("button", { name: "Post comment" }).click()
  await expect(alertSaying(page, "Comment cannot be empty")).toBeVisible()
  await expect(page.getByText("No comments yet.")).toBeVisible()
})

test("posting a comment adds it as Ada and empties the field", async ({ page }) => {
  await page.goto("/p/web/issues/1")
  await expect(title(page, "Login button does nothing")).toBeVisible()
  const form = page.getByRole("form", { name: "Add comment" })
  await form.getByRole("textbox", { name: "Comment" }).fill("Fixed in the next build.")
  await form.getByRole("button", { name: "Post comment" }).click()
  await expect(form.getByRole("button", { name: "Post comment" })).toBeDisabled({ timeout: 200 })

  const comments = page.getByRole("list", { name: "Comments" }).getByRole("listitem")
  await expect(comments).toHaveCount(3)
  await expect(comments.nth(2)).toHaveText("Ada: Fixed in the next build.")
  await expect(form.getByRole("textbox", { name: "Comment" })).toHaveValue("")
  await expect(form.getByRole("button", { name: "Post comment" })).toBeEnabled()
})

test("a first comment replaces No comments yet and is kept by the server", async ({ page }) => {
  await page.goto("/p/web/issues?state=closed")
  await expect(count(page)).toHaveText("3 issues")
  await openIssue(page, "Write setup guide")
  await expect(page.getByText("No comments yet.")).toBeVisible()
  const form = page.getByRole("form", { name: "Add comment" })
  await form.getByRole("textbox", { name: "Comment" }).fill("Done.")
  await form.getByRole("button", { name: "Post comment" }).click()
  await expect(page.getByRole("list", { name: "Comments" }).getByRole("listitem")).toHaveText(["Ada: Done."])
  await expect(page.getByText("No comments yet.")).toBeHidden()

  await page.goBack()
  await expect(count(page)).toHaveText("3 issues")
  await openIssue(page, "Write setup guide")
  await expect(page.getByRole("list", { name: "Comments" }).getByRole("listitem")).toHaveText(["Ada: Done."])
})
