import { expect, test } from "@playwright/test"

const median = (values: ReadonlyArray<number>): number =>
  values.toSorted((left, right) => left - right)[Math.floor(values.length / 2)] ?? 0

test("time to navigate between two documents five levels deep, beyond the server's 300 ms", async ({ page }, info) => {
  await page.goto("/c/acme/d/eng/t/core/m/ada/doc/onboarding")

  const heading = page.getByRole("region", { name: "Document", exact: true }).getByRole("heading")

  await expect(heading).toHaveText("Onboarding")

  const timings = await ["Travel", "Onboarding", "Travel", "Onboarding", "Travel"].reduce<Promise<ReadonlyArray<number>>>(
    async (soFar, name) => {
      const before = await soFar
      const took = await page.evaluate(async (wanted) => {
        const started = performance.now()
        const link = Array.from(document.querySelectorAll("a")).find((one) => one.textContent?.trim() === wanted)
        const shown = () =>
          Array.from(document.querySelectorAll('[aria-label="Document"] h1, [aria-label="Document"] h2, [aria-label="Document"] h3, [aria-label="Document"] h4, [aria-label="Document"] h5, [aria-label="Document"] h6')).some(
            (one) => one.textContent?.trim() === wanted,
          )

        link?.click()

        return new Promise<number>((resolve) => {
          const check = () => {
            if (shown()) return resolve(performance.now() - started)

            requestAnimationFrame(check)
          }

          check()
        })
      }, name)

      await expect(heading).toHaveText(name)

      return [...before, took]
    },
    Promise.resolve([]),
  )

  await info.attach("perf", {
    contentType: "application/json",
    body: JSON.stringify({ deepNavigationMs: median(timings), firstDeepNavigationMs: timings[0] ?? 0 }),
  })
})
