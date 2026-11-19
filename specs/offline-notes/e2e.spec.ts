import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const notes = (page: Page) => page.getByRole("list", { name: "Notes", exact: true })

const waiting = (page: Page) => page.getByRole("status", { name: "Waiting to send" })

const serverCopy = (page: Page) => page.getByRole("region", { name: "Server copy" })

const onServer = (page: Page) => serverCopy(page).getByRole("status", { name: "Notes on server" })

const serverCalls = (page: Page) => serverCopy(page).getByRole("status", { name: "Server calls" })

const serverNotes = (page: Page) => serverCopy(page).getByRole("list", { name: "Server notes" }).getByRole("listitem")

const newForm = (page: Page) => page.getByRole("form", { name: "New note" })

const editForm = (page: Page) => page.getByRole("form", { name: "Edit note" })

const goOffline = async (page: Page) => {
  await page.getByRole("button", { name: "Go offline", exact: true }).click()
  await expect(page.getByRole("button", { name: "Go online", exact: true })).toBeVisible()
}

const goOnline = async (page: Page) => {
  await page.getByRole("button", { name: "Go online", exact: true }).click()
  await expect(page.getByRole("button", { name: "Go offline", exact: true })).toBeVisible()
}

const addNote = async (page: Page, title: string, body: string) => {
  await newForm(page).getByRole("textbox", { name: "Title" }).fill(title)
  await newForm(page).getByRole("textbox", { name: "Body" }).fill(body)
  await newForm(page).getByRole("button", { name: "Add note" }).click()
}

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Notes", exact: true })).toBeVisible()
})

test("shows the starting notes on the device and on the server", async ({ page }) => {
  await expect(notes(page).getByRole("link")).toHaveText(["Shopping", "Ideas"])
  await expect(notes(page).getByRole("link", { name: "Shopping" })).toHaveAttribute("href", "/notes/n1")
  await expect(notes(page).getByRole("link", { name: "Ideas" })).toHaveAttribute("href", "/notes/n2")
  await expect(waiting(page)).toHaveText("0")
  await expect(onServer(page)).toHaveText("2")
  await expect(serverCalls(page)).toHaveText("0")
  await expect(serverNotes(page)).toHaveText(["Shopping: Milk, eggs, bread", "Ideas: Write a short story"])
  await expect(page.getByRole("button", { name: "Go offline", exact: true })).toBeVisible()
})

test("refuses a note without a title", async ({ page }) => {
  await addNote(page, "   ", "No title here")

  await expect(page.getByRole("alert").filter({ hasText: "Title is required" }).first()).toBeVisible()
  await expect(notes(page).getByRole("listitem")).toHaveCount(2)
  await expect(waiting(page)).toHaveText("0")
})

test("adds a note while online and it reaches the server once", async ({ page }) => {
  await addNote(page, "Groceries", "Apples")

  await expect(notes(page).getByRole("link")).toHaveText(["Shopping", "Ideas", "Groceries"])
  await expect(notes(page).getByRole("link", { name: "Groceries" })).toHaveAttribute("href", "/notes/n3")
  await expect(newForm(page).getByRole("textbox", { name: "Title" })).toHaveValue("")
  await expect(newForm(page).getByRole("textbox", { name: "Body" })).toHaveValue("")

  await expect(waiting(page)).toHaveText("0")
  await expect(onServer(page)).toHaveText("3")
  await expect(serverCalls(page)).toHaveText("1")
  await expect(serverNotes(page).nth(2)).toHaveText("Groceries: Apples")
})

test("a note added offline survives a reload and is sent once when online", async ({ page }) => {
  await goOffline(page)
  await addNote(page, "Call mum", "Sunday")

  await expect(notes(page).getByRole("link", { name: "Call mum" })).toBeVisible()
  await expect(waiting(page)).toHaveText("1")
  await expect(onServer(page)).toHaveText("2")

  await page.reload()

  await expect(notes(page).getByRole("link")).toHaveText(["Shopping", "Ideas", "Call mum"])
  await expect(waiting(page)).toHaveText("1")
  await expect(page.getByRole("button", { name: "Go online", exact: true })).toBeVisible()
  await expect(onServer(page)).toHaveText("2")
  await expect(serverCalls(page)).toHaveText("0")

  await goOnline(page)

  await expect(waiting(page)).toHaveText("0")
  await expect(onServer(page)).toHaveText("3")
  await expect(serverCalls(page)).toHaveText("1")
  await expect(serverNotes(page)).toHaveText([
    "Shopping: Milk, eggs, bread",
    "Ideas: Write a short story",
    "Call mum: Sunday",
  ])

  await page.waitForTimeout(1500)
  await expect(serverCalls(page)).toHaveText("1")
  await expect(onServer(page)).toHaveText("3")
})

test("failed calls while offline are retried but not counted", async ({ page }) => {
  await goOffline(page)
  await addNote(page, "Retry me", "Please")

  await page.waitForTimeout(2500)
  await expect(waiting(page)).toHaveText("1")
  await expect(serverCalls(page)).toHaveText("0")
  await expect(onServer(page)).toHaveText("2")

  await goOnline(page)

  await expect(waiting(page)).toHaveText("0")
  await expect(serverCalls(page)).toHaveText("1")
  await expect(onServer(page)).toHaveText("3")
})

test("two edits made offline reach the server in order, ending with the last text", async ({ page }) => {
  await goOffline(page)
  await notes(page).getByRole("link", { name: "Shopping" }).click()

  await expect(page).toHaveURL(/\/notes\/n1$/)
  await expect(page.getByRole("heading", { level: 1, name: "Shopping" })).toBeVisible()
  await expect(editForm(page).getByRole("textbox", { name: "Title" })).toHaveValue("Shopping")
  await expect(editForm(page).getByRole("textbox", { name: "Body" })).toHaveValue("Milk, eggs, bread")

  await editForm(page).getByRole("textbox", { name: "Body" }).fill("Milk")
  await editForm(page).getByRole("button", { name: "Save" }).click()
  await expect(waiting(page)).toHaveText("1")

  await editForm(page).getByRole("textbox", { name: "Body" }).fill("Milk, cheese")
  await editForm(page).getByRole("button", { name: "Save" }).click()
  await expect(waiting(page)).toHaveText("2")
  await expect(serverNotes(page).nth(0)).toHaveText("Shopping: Milk, eggs, bread")

  await goOnline(page)

  await expect(waiting(page)).toHaveText("0")
  await expect(serverCalls(page)).toHaveText("2")
  await expect(onServer(page)).toHaveText("2")
  await expect(serverNotes(page)).toHaveText(["Shopping: Milk, cheese", "Ideas: Write a short story"])
})

test("a reload while changes are waiting loses nothing and doubles nothing", async ({ page }) => {
  await goOffline(page)
  await addNote(page, "Call mum", "Sunday")
  await notes(page).getByRole("link", { name: "Ideas" }).click()
  await editForm(page).getByRole("textbox", { name: "Body" }).fill("Write a poem")
  await editForm(page).getByRole("button", { name: "Save" }).click()
  await expect(waiting(page)).toHaveText("2")

  await page.reload()

  await expect(editForm(page).getByRole("textbox", { name: "Body" })).toHaveValue("Write a poem")
  await expect(waiting(page)).toHaveText("2")
  await expect(onServer(page)).toHaveText("2")

  await page.getByRole("link", { name: "Back to notes" }).click()
  await expect(notes(page).getByRole("link")).toHaveText(["Shopping", "Ideas", "Call mum"])

  await goOnline(page)
  await page.reload()

  await expect(waiting(page)).toHaveText("0")
  await expect(onServer(page)).toHaveText("3")
  await expect(serverNotes(page)).toHaveText([
    "Shopping: Milk, eggs, bread",
    "Ideas: Write a poem",
    "Call mum: Sunday",
  ])
  await expect(notes(page).getByRole("link")).toHaveText(["Shopping", "Ideas", "Call mum"])
  await expect(page.getByRole("button", { name: "Go offline", exact: true })).toBeVisible()
})

test("editing changes the heading, and an empty title is refused", async ({ page }) => {
  await goOffline(page)
  await notes(page).getByRole("link", { name: "Ideas" }).click()

  await editForm(page).getByRole("textbox", { name: "Title" }).fill("")
  await editForm(page).getByRole("button", { name: "Save" }).click()
  await expect(page.getByRole("alert").filter({ hasText: "Title is required" }).first()).toBeVisible()
  await expect(waiting(page)).toHaveText("0")

  await editForm(page).getByRole("textbox", { name: "Title" }).fill("Big ideas")
  await editForm(page).getByRole("button", { name: "Save" }).click()

  await expect(page.getByRole("heading", { level: 1, name: "Big ideas" })).toBeVisible()
  await expect(page).toHaveURL(/\/notes\/n2$/)
  await expect(waiting(page)).toHaveText("1")

  await page.getByRole("link", { name: "Back to notes" }).click()
  await expect(notes(page).getByRole("link")).toHaveText(["Shopping", "Big ideas"])
})

test("saving without any difference records no change", async ({ page }) => {
  await goOffline(page)
  await notes(page).getByRole("link", { name: "Shopping" }).click()
  await editForm(page).getByRole("button", { name: "Save" }).click()

  await expect(page.getByRole("heading", { level: 1, name: "Shopping" })).toBeVisible()
  await expect(waiting(page)).toHaveText("0")
})

test("deleting a note removes it on the device and then on the server", async ({ page }) => {
  await notes(page).getByRole("link", { name: "Ideas" }).click()
  await editForm(page).getByRole("button", { name: "Delete note" }).click()

  await expect(page.getByRole("heading", { level: 1, name: "Notes", exact: true })).toBeVisible()
  await expect(notes(page).getByRole("link")).toHaveText(["Shopping"])

  await expect(waiting(page)).toHaveText("0")
  await expect(onServer(page)).toHaveText("1")
  await expect(serverCalls(page)).toHaveText("1")
  await expect(serverNotes(page)).toHaveText(["Shopping: Milk, eggs, bread"])

  await page.reload()
  await expect(notes(page).getByRole("link")).toHaveText(["Shopping"])
})

test("ids are not reused after a delete", async ({ page }) => {
  await goOffline(page)
  await addNote(page, "First", "")
  await expect(notes(page).getByRole("link", { name: "First" })).toHaveAttribute("href", "/notes/n3")

  await notes(page).getByRole("link", { name: "First" }).click()
  await editForm(page).getByRole("button", { name: "Delete note" }).click()
  await expect(notes(page).getByRole("link")).toHaveText(["Shopping", "Ideas"])

  await page.reload()
  await addNote(page, "Second", "")
  await expect(notes(page).getByRole("link", { name: "Second" })).toHaveAttribute("href", "/notes/n4")
  await expect(waiting(page)).toHaveText("3")
})

test("a note page opened directly shows the note, and an unknown id shows not found", async ({ page }) => {
  await page.goto("/notes/n2")
  await expect(page.getByRole("heading", { level: 1, name: "Ideas" })).toBeVisible()
  await expect(editForm(page).getByRole("textbox", { name: "Body" })).toHaveValue("Write a short story")

  await page.goto("/notes/n99")
  await expect(page.getByRole("heading", { level: 1, name: "Note not found" })).toBeVisible()
  await page.getByRole("link", { name: "Back to notes" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Notes", exact: true })).toBeVisible()
})
