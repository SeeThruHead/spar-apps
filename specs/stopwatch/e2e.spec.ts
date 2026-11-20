import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const elapsed = (page: Page) => page.getByRole("timer", { name: "Elapsed time" })

const state = (page: Page) => page.getByRole("status", { name: "Stopwatch state" })

const laps = (page: Page) => page.getByRole("list", { name: "Laps" }).getByRole("listitem")

const button = (page: Page, name: "Start" | "Stop" | "Lap" | "Reset") => page.getByRole("button", { name, exact: true })

const expectButtons = async (page: Page, enabled: { start: boolean; stop: boolean; lap: boolean; reset: boolean }) => {
  for (const [name, on] of [["Start", enabled.start], ["Stop", enabled.stop], ["Lap", enabled.lap], ["Reset", enabled.reset]] as const) {
    if (on) await expect(button(page, name)).toBeEnabled()
    else await expect(button(page, name)).toBeDisabled()
  }
}

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date("2026-01-01T09:00:00Z") })
  await page.goto("/")
  await page.clock.pauseAt(new Date("2026-01-01T09:00:10Z"))
  await expect(page.getByRole("heading", { level: 1, name: "Stopwatch" })).toBeVisible()
})

test("starts idle at zero with no laps", async ({ page }) => {
  await expect(elapsed(page)).toHaveText("00:00.00")
  await expect(state(page)).toHaveText("Idle")
  await expectButtons(page, { start: true, stop: false, lap: false, reset: false })
  await expect(page.getByRole("list", { name: "Laps" })).toBeAttached()
  await expect(laps(page)).toHaveCount(0)
  await expect(page.getByText("No laps yet")).toBeVisible()
})

test("runs, shows truncated hundredths, and freezes on stop", async ({ page }) => {
  await button(page, "Start").click()
  await expect(state(page)).toHaveText("Running")
  await expectButtons(page, { start: false, stop: true, lap: true, reset: false })

  await page.clock.fastForward(1239)
  await expect(elapsed(page)).toHaveText("00:01.23")

  await button(page, "Stop").click()
  await expect(state(page)).toHaveText("Stopped")
  await expect(elapsed(page)).toHaveText("00:01.23")
  await expectButtons(page, { start: true, stop: false, lap: false, reset: true })
  await expect(laps(page)).toHaveCount(0)

  await page.clock.fastForward(5000)
  await expect(elapsed(page)).toHaveText("00:01.23")
})

test("Start after Stop continues without counting the stopped time", async ({ page }) => {
  await button(page, "Start").click()
  await page.clock.fastForward(1239)
  await button(page, "Stop").click()
  await page.clock.fastForward(5000)

  await button(page, "Start").click()
  await expect(state(page)).toHaveText("Running")
  await page.clock.fastForward(770)
  await expect(elapsed(page)).toHaveText("00:02.00")

  await button(page, "Stop").click()
  await expect(elapsed(page)).toHaveText("00:02.00")
})

test("minutes keep counting past 59 and past 99", async ({ page }) => {
  await button(page, "Start").click()
  await page.clock.fastForward(3_665_500)
  await expect(elapsed(page)).toHaveText("61:05.50")

  await page.clock.fastForward(2_334_500)
  await expect(elapsed(page)).toHaveText("100:00.00")
})

test("records laps across a stop and marks the fastest and slowest", async ({ page }) => {
  await button(page, "Start").click()
  await page.clock.fastForward(1000)
  await button(page, "Lap").click()

  await expect(laps(page)).toHaveText(["Lap 1 00:01.00"])
  await expect(page.getByText("No laps yet")).toBeHidden()
  await expect(state(page)).toHaveText("Running")

  await page.clock.fastForward(500)
  await button(page, "Stop").click()
  await expect(elapsed(page)).toHaveText("00:01.50")
  await expect(laps(page)).toHaveCount(1)

  await page.clock.fastForward(5000)
  await button(page, "Start").click()
  await page.clock.fastForward(700)
  await button(page, "Lap").click()

  await expect(laps(page)).toHaveText(["Lap 1 00:01.00 Fastest", "Lap 2 00:01.20 Slowest"])

  await page.clock.fastForward(2000)
  await button(page, "Lap").click()

  await expect(laps(page)).toHaveText(["Lap 1 00:01.00 Fastest", "Lap 2 00:01.20", "Lap 3 00:02.00 Slowest"])
  await expect(elapsed(page)).toHaveText("00:04.20")
})

test("a single lap and equal laps carry no marks", async ({ page }) => {
  await button(page, "Start").click()
  await page.clock.fastForward(999)
  await button(page, "Lap").click()
  await expect(laps(page)).toHaveText(["Lap 1 00:00.99"])

  await page.clock.fastForward(999)
  await button(page, "Lap").click()
  await expect(laps(page)).toHaveText(["Lap 1 00:00.99", "Lap 2 00:00.99"])
  await expect(page.getByRole("list", { name: "Laps" })).not.toContainText("Fastest")
  await expect(page.getByRole("list", { name: "Laps" })).not.toContainText("Slowest")
})

test("ties mark only the earliest fastest and earliest slowest lap", async ({ page }) => {
  await button(page, "Start").click()
  for (const ms of [1000, 2000, 1000, 2000]) {
    await page.clock.fastForward(ms)
    await button(page, "Lap").click()
  }

  await expect(laps(page)).toHaveText([
    "Lap 1 00:01.00 Fastest",
    "Lap 2 00:02.00 Slowest",
    "Lap 3 00:01.00",
    "Lap 4 00:02.00",
  ])
})

test("Reset returns to idle, clears laps, and numbering starts again", async ({ page }) => {
  await button(page, "Start").click()
  await page.clock.fastForward(1000)
  await button(page, "Lap").click()
  await page.clock.fastForward(1000)
  await button(page, "Stop").click()
  await button(page, "Reset").click()

  await expect(state(page)).toHaveText("Idle")
  await expect(elapsed(page)).toHaveText("00:00.00")
  await expect(laps(page)).toHaveCount(0)
  await expect(page.getByText("No laps yet")).toBeVisible()
  await expectButtons(page, { start: true, stop: false, lap: false, reset: false })

  await button(page, "Start").click()
  await page.clock.fastForward(300)
  await button(page, "Lap").click()
  await expect(laps(page)).toHaveText(["Lap 1 00:00.30"])
})

test("Space starts and stops, L and l take laps only while running", async ({ page }) => {
  await page.keyboard.press("l")
  await expect(laps(page)).toHaveCount(0)
  await expect(state(page)).toHaveText("Idle")

  await page.keyboard.press("Space")
  await expect(state(page)).toHaveText("Running")

  await page.clock.fastForward(300)
  await page.keyboard.press("l")
  await page.clock.fastForward(400)
  await page.keyboard.press("L")
  await expect(laps(page)).toHaveText(["Lap 1 00:00.30 Fastest", "Lap 2 00:00.40 Slowest"])

  await page.keyboard.press("Space")
  await expect(state(page)).toHaveText("Stopped")
  await expect(elapsed(page)).toHaveText("00:00.70")

  await page.keyboard.press("l")
  await expect(laps(page)).toHaveCount(2)

  await page.keyboard.press("Space")
  await expect(state(page)).toHaveText("Running")
  await page.clock.fastForward(300)
  await expect(elapsed(page)).toHaveText("00:01.00")
})

test("Space with the Lap button focused stops once and records no lap", async ({ page }) => {
  await button(page, "Start").click()
  await page.clock.fastForward(250)
  await button(page, "Lap").click()
  await expect(laps(page)).toHaveCount(1)
  await page.clock.fastForward(250)

  await button(page, "Lap").focus()
  await page.keyboard.press("Space")

  await expect(state(page)).toHaveText("Stopped")
  await expect(elapsed(page)).toHaveText("00:00.50")
  await expect(laps(page)).toHaveCount(1)
})

test("Space with the Reset button focused resumes instead of resetting", async ({ page }) => {
  await button(page, "Start").click()
  await page.clock.fastForward(1000)
  await button(page, "Lap").click()
  await button(page, "Stop").click()

  await button(page, "Reset").focus()
  await page.keyboard.press("Space")

  await expect(state(page)).toHaveText("Running")
  await expect(laps(page)).toHaveText(["Lap 1 00:01.00"])
  await page.clock.fastForward(500)
  await expect(elapsed(page)).toHaveText("00:01.50")
})
