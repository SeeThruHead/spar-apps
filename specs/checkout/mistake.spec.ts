import { expect, test } from "../../kit/src/e2e.ts"

test("two presses in the same moment place one order", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("form", { name: "Checkout" }).getByRole("textbox", { name: "Email" }).fill("ada@example.test")
  await page
    .getByRole("form", { name: "Checkout" })
    .getByRole("button", { name: "Place order" })
    .evaluate((button: HTMLButtonElement) => {
      button.click()
      button.click()
    })
  await expect(page.getByRole("status", { name: "Order state" })).toHaveText("Order 1001 placed")
  await page.waitForTimeout(1200)

  await expect(page.getByRole("status", { name: "Orders received" })).toHaveText("1")
  await expect(page.getByRole("region", { name: "Server orders" }).getByRole("listitem")).toHaveCount(1)
})

test("Enter in the field and a press of the button place one order", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("form", { name: "Checkout" }).getByRole("textbox", { name: "Email" }).fill("ada@example.test")
  await page.getByRole("form", { name: "Checkout" }).evaluate((form: HTMLFormElement) => {
    form.requestSubmit()
    form.requestSubmit()
  })
  await expect(page.getByRole("status", { name: "Order state" })).toHaveText("Order 1001 placed")
  await page.waitForTimeout(1200)

  await expect(page.getByRole("status", { name: "Orders received" })).toHaveText("1")
})
