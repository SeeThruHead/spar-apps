import { expect, test } from "../../kit/src/e2e.ts"

test("what is typed while a save is running is kept, and saved too", async ({ page }) => {
  await page.goto("/")

  const note = page.getByRole("textbox", { name: "Note text" })
  const saveState = page.getByRole("status", { name: "Save state" })

  await note.pressSequentially("Hello", { delay: 20 })
  await expect(saveState).toHaveText("Saving")
  await page.waitForTimeout(250)
  await note.pressSequentially(" world", { delay: 20 })
  await page.waitForTimeout(2500)

  await expect(note).toHaveValue("Hello world")
  await expect(page.getByRole("region", { name: "Server copy" }).getByRole("paragraph").filter({ hasText: "Hello world" }).first()).toHaveText("Hello world")
  await expect(saveState).toHaveText("Saved, version 2")
})
