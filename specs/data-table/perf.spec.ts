import { expect, test } from "@playwright/test"

const median = (values: ReadonlyArray<number>): number =>
  values.toSorted((left, right) => left - right)[Math.floor(values.length / 2)] ?? 0

test("time to show the next page of rows, beyond the server's 150 ms", async ({ page }, info) => {
  await page.goto("/")

  const rows = page.getByRole("table", { name: "Orders" }).getByRole("row").filter({ hasText: /Customer \d{3}/ })
  const current = page.getByRole("status", { name: "Current page" })

  await expect(rows).toHaveCount(20)

  const timings = await [2, 3, 4, 5, 6].reduce<Promise<ReadonlyArray<number>>>(async (soFar, number) => {
    const before = await soFar
    const took = await page.evaluate(async (wanted) => {
      const started = performance.now()
      const button = Array.from(document.querySelectorAll("button")).find((one) => one.textContent?.trim() === "Next page")
      const label = `Customer ${String((wanted - 1) * 20 + 1).padStart(3, "0")}`

      button?.click()

      return new Promise<number>((resolve) => {
        const check = () => {
          if (document.body.innerText.includes(label)) return resolve(performance.now() - started)

          requestAnimationFrame(check)
        }

        check()
      })
    }, number)

    await expect(current).toHaveText(`Page ${number} of 10`)

    return [...before, took]
  }, Promise.resolve([]))

  await info.attach("perf", {
    contentType: "application/json",
    body: JSON.stringify({ nextPageOverheadMs: Math.max(0, median(timings) - 150) }),
  })
})
