import { expect, test } from "../../kit/src/e2e.ts"

const whenShown = () =>
  new Promise<Readonly<Record<string, number>>>((resolve) => {
    const wanted: ReadonlyArray<readonly [string, string]> = [
      ["Profile", "Signed in as Ada Lovelace"],
      ["Notifications", "4 unread"],
      ["Billing", "Team plan"],
      ["Activity", "Deployed api"],
      ["Team", "Core team"],
    ]
    const regionText = (name: string): string =>
      Array.from(document.querySelectorAll('[role="region"], section[aria-label], section[aria-labelledby]'))
        .filter((region) => {
          const label = region.getAttribute("aria-label") ?? document.getElementById(region.getAttribute("aria-labelledby") ?? "")?.textContent ?? ""

          return label.trim() === name
        })
        .map((region) => region.textContent ?? "")
        .join(" ")
    const check = (seen: Readonly<Record<string, number>>) => {
      const now = performance.now()
      const next = Object.fromEntries([
        ...Object.entries(seen),
        ...wanted.filter(([name, text]) => seen[name] === undefined && regionText(name).includes(text)).map(([name]) => [name, now]),
      ])
      if (Object.keys(next).length === wanted.length) return resolve(next)

      requestAnimationFrame(() => check(next))
    }

    check({})
  })

test("the independent panels arrive with the person, and the team one round trip later", async ({ page }) => {
  await page.goto("/", { waitUntil: "commit" })
  await page.waitForFunction(() => document.getElementById("root") !== null)

  const shown = await page.evaluate(whenShown)
  const scriptArrived = await page.evaluate(() =>
    Math.max(
      0,
      ...performance
        .getEntriesByType("resource")
        .filter((entry) => entry.name.endsWith(".js"))
        .map((entry) => (entry instanceof PerformanceResourceTiming ? entry.responseEnd : 0)),
    ),
  )
  const profile = shown["Profile"] ?? 0

  expect(Math.max(shown["Notifications"] ?? 0, shown["Billing"] ?? 0, shown["Activity"] ?? 0) - profile).toBeLessThan(150)
  expect((shown["Team"] ?? 0) - profile).toBeLessThan(450)
  expect(profile - scriptArrived).toBeLessThan(600)
  expect((shown["Team"] ?? 0) - scriptArrived).toBeLessThan(950)
})
