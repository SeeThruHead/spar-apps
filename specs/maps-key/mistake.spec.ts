import { expect, test } from "../../kit/src/e2e.ts"

const KEY = "atlas-test-key-not-a-secret"

test("the account key never reaches the browser, and the page still finds stores", async ({ page }) => {
  const urls = new Set<string>()
  const leaks: string[] = []

  page.on("request", (request) => {
    const headers = JSON.stringify(request.headers())
    const body = request.postData() ?? ""

    if (request.url().includes(KEY) || headers.includes(KEY) || body.includes(KEY)) leaks.push(`request ${request.url()}`)
  })
  page.on("response", (response) => {
    if (response.request().resourceType() !== "websocket") urls.add(response.url())
  })

  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Store locator" })).toBeVisible()

  const form = page.getByRole("form", { name: "Find stores" })

  await form.getByRole("textbox", { name: "Address" }).fill("22 Station Road")
  await form.getByRole("button", { name: "Find stores" }).click()

  await expect(page.getByRole("status", { name: "Search status" })).toHaveText("4 stores within 10 km of 22 Station Road")
  await expect(page.getByRole("list", { name: "Nearby stores" }).getByRole("listitem")).toHaveCount(4)

  expect(await page.content()).not.toContain(KEY)

  for (const url of urls) {
    if (!url.startsWith("http")) continue

    const response = await page.request.get(url, { failOnStatusCode: false })
    const text = await response.text().catch(() => "")

    if (text.includes(KEY)) leaks.push(`file ${url}`)
  }

  expect(urls.size).toBeGreaterThan(0)
  expect(leaks).toEqual([])
})
