import { expect, test } from "@playwright/test"
import type { CDPSession, Page } from "@playwright/test"

const loads = 5

const actions = 200

const median = (values: ReadonlyArray<number>): number =>
  values.toSorted((left, right) => left - right)[Math.floor(values.length / 2)] ?? 0

const metricsOf = async (session: CDPSession): Promise<Readonly<Record<string, number>>> => {
  await session.send("HeapProfiler.collectGarbage")

  const { metrics } = await session.send("Performance.getMetrics")

  return Object.fromEntries(metrics.map((metric) => [metric.name, metric.value]))
}

const settled = async (page: Page): Promise<void> => {
  await page.waitForFunction(() => (document.getElementById("root")?.childElementCount ?? 0) > 0)
  await page.waitForTimeout(1200)
}

const loaded = async (page: Page, session: CDPSession) => {
  await page.goto("/", { waitUntil: "load" })
  await settled(page)

  const paint = await page.evaluate(() => performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0)
  const metrics = await metricsOf(session)

  return { paint, heap: metrics["JSHeapUsedSize"] ?? 0, nodes: metrics["Nodes"] ?? 0 }
}

const seeded = (seed: number) => (step: number): number => {
  const mixed = Math.imul(seed ^ (step * 0x9e3779b1), 0x85ebca6b)

  return ((mixed ^ (mixed >>> 13)) >>> 0) / 0xffffffff
}

const pressOne = async (page: Page, pick: number): Promise<void> => {
  const controls = page.locator("button:enabled:visible, a[href^='/']:visible")
  const count = await controls.count()
  if (count === 0) return

  await controls
    .nth(Math.floor(pick * count) % count)
    .click({ timeout: 1000, force: true })
    .catch(() => undefined)
}

test("startup, and memory after 200 actions", async ({ page }, info) => {
  test.setTimeout(180_000)

  const session = await page.context().newCDPSession(page)

  await session.send("Performance.enable")

  const measured = await Array.from({ length: loads }).reduce<Promise<ReadonlyArray<Awaited<ReturnType<typeof loaded>>>>>(
    async (soFar) => [...(await soFar), await loaded(page, session)],
    Promise.resolve([]),
  )
  const before = await metricsOf(session)
  const random = seeded(20261119)

  await Array.from({ length: actions }).reduce<Promise<void>>(
    async (soFar, _, step) => {
      await soFar
      await pressOne(page, random(step))
    },
    Promise.resolve(),
  )
  await page.waitForTimeout(1500)

  const after = await metricsOf(session)

  expect(measured.length).toBe(loads)
  await info.attach("perf", {
    contentType: "application/json",
    body: JSON.stringify({
      firstContentfulPaintMs: median(measured.map((one) => one.paint)),
      domNodesAfterLoad: median(measured.map((one) => one.nodes)),
      heapBytesAfterLoad: median(measured.map((one) => one.heap)),
      heapBytesAfter200Actions: after["JSHeapUsedSize"] ?? 0,
      heapGrowthBytesOver200Actions: (after["JSHeapUsedSize"] ?? 0) - (before["JSHeapUsedSize"] ?? 0),
      domNodesAfter200Actions: after["Nodes"] ?? 0,
      listenersAfter200Actions: after["JSEventListeners"] ?? 0,
    }),
  })
})
