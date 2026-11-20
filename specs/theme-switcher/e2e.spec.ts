import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const form = (page: Page) => page.getByRole("form", { name: "Preferences" })

const appearance = (page: Page) => page.getByRole("status", { name: "Current appearance" })

const radio = (page: Page, name: string) => page.getByRole("radio", { name, exact: true })

const slider = (page: Page) => page.getByRole("slider", { name: "Font size" })

const sample = (page: Page) => page.getByRole("list", { name: "Sample" })

const htmlAttr = (page: Page, name: string) => page.evaluate((n) => document.documentElement.getAttribute(n), name)

const bodyColors = (page: Page) =>
  page.evaluate(() => {
    const style = getComputedStyle(document.body)
    return { background: style.backgroundColor, text: style.color }
  })

const htmlFontSize = (page: Page) => page.evaluate(() => getComputedStyle(document.documentElement).fontSize)

const itemStyle = (page: Page, index: number) =>
  sample(page)
    .getByRole("listitem")
    .nth(index)
    .evaluate((node) => {
      const style = getComputedStyle(node)
      return { top: style.paddingTop, bottom: style.paddingBottom, fontSize: style.fontSize }
    })

const stored = (page: Page) =>
  page.evaluate(() => {
    const raw = localStorage.getItem("preferences")
    return raw === null ? null : JSON.parse(raw)
  })

const seed = async (page: Page, value: string) => {
  await page.evaluate((v) => localStorage.setItem("preferences", v), value)
  await page.reload()
  await expect(page.getByRole("heading", { level: 1, name: "Preferences" })).toBeVisible()
}

const LIGHT = { background: "rgb(255, 255, 255)", text: "rgb(26, 26, 26)" }
const DARK = { background: "rgb(18, 18, 18)", text: "rgb(238, 238, 238)" }

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" })
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Preferences" })).toBeVisible()
})

test("starts with the defaults on a light system", async ({ page }) => {
  await expect(form(page)).toBeVisible()
  await expect(appearance(page)).toHaveText("System (light), Comfortable, 16 px")
  await expect(radio(page, "System")).toBeChecked()
  await expect(radio(page, "Light")).not.toBeChecked()
  await expect(radio(page, "Dark")).not.toBeChecked()
  await expect(radio(page, "Comfortable")).toBeChecked()
  await expect(radio(page, "Compact")).not.toBeChecked()
  await expect(slider(page)).toHaveValue("16")
  await expect(slider(page)).toHaveAttribute("min", "12")
  await expect(slider(page)).toHaveAttribute("max", "24")
  await expect(page.getByRole("button", { name: "Reset to defaults" })).toBeVisible()
  await expect(sample(page).getByRole("listitem")).toHaveText(["Inbox", "Drafts", "Sent"])

  expect(await htmlAttr(page, "data-theme")).toBe("light")
  expect(await htmlAttr(page, "data-density")).toBe("comfortable")
  expect(await bodyColors(page)).toEqual(LIGHT)
  expect(await htmlFontSize(page)).toBe("16px")
  expect(await itemStyle(page, 0)).toEqual({ top: "12px", bottom: "12px", fontSize: "16px" })
})

test("the radio groups are named Theme and Density", async ({ page }) => {
  await expect(page.getByRole("group", { name: "Theme" }).getByRole("radio")).toHaveCount(3)
  await expect(page.getByRole("group", { name: "Density" }).getByRole("radio")).toHaveCount(2)
})

test("picking Dark turns the whole page dark at once", async ({ page }) => {
  await radio(page, "Dark").check()

  await expect(appearance(page)).toHaveText("Dark, Comfortable, 16 px")
  await expect(radio(page, "System")).not.toBeChecked()
  await expect.poll(() => htmlAttr(page, "data-theme")).toBe("dark")
  await expect.poll(() => bodyColors(page)).toEqual(DARK)

  await radio(page, "Light").check()

  await expect(appearance(page)).toHaveText("Light, Comfortable, 16 px")
  await expect.poll(() => htmlAttr(page, "data-theme")).toBe("light")
  await expect.poll(() => bodyColors(page)).toEqual(LIGHT)
})

test("System follows a dark system preference", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" })
  await page.reload()

  await expect(appearance(page)).toHaveText("System (dark), Comfortable, 16 px")
  await expect(radio(page, "System")).toBeChecked()
  await expect.poll(() => htmlAttr(page, "data-theme")).toBe("dark")
  await expect.poll(() => bodyColors(page)).toEqual(DARK)
})

test("System follows the system preference live, without a reload", async ({ page }) => {
  await page.evaluate(() => ((window as unknown as { __marker: number }).__marker = 1))

  await page.emulateMedia({ colorScheme: "dark" })
  await expect(appearance(page)).toHaveText("System (dark), Comfortable, 16 px")
  await expect.poll(() => htmlAttr(page, "data-theme")).toBe("dark")
  await expect.poll(() => bodyColors(page)).toEqual(DARK)

  await page.emulateMedia({ colorScheme: "light" })
  await expect(appearance(page)).toHaveText("System (light), Comfortable, 16 px")
  await expect.poll(() => htmlAttr(page, "data-theme")).toBe("light")
  await expect.poll(() => bodyColors(page)).toEqual(LIGHT)

  expect(await page.evaluate(() => (window as unknown as { __marker?: number }).__marker)).toBe(1)
})

test("an explicit theme ignores system changes", async ({ page }) => {
  await radio(page, "Light").check()
  await page.emulateMedia({ colorScheme: "dark" })
  await page.waitForTimeout(200)

  await expect(appearance(page)).toHaveText("Light, Comfortable, 16 px")
  expect(await htmlAttr(page, "data-theme")).toBe("light")
  expect(await bodyColors(page)).toEqual(LIGHT)

  await radio(page, "Dark").check()
  await page.emulateMedia({ colorScheme: "light" })
  await page.waitForTimeout(200)

  await expect(appearance(page)).toHaveText("Dark, Comfortable, 16 px")
  expect(await htmlAttr(page, "data-theme")).toBe("dark")
  expect(await bodyColors(page)).toEqual(DARK)

  await radio(page, "System").check()
  await expect(appearance(page)).toHaveText("System (light), Comfortable, 16 px")
  await expect.poll(() => htmlAttr(page, "data-theme")).toBe("light")
})

test("density changes the sample list spacing", async ({ page }) => {
  await radio(page, "Compact").check()

  await expect(appearance(page)).toHaveText("System (light), Compact, 16 px")
  await expect(radio(page, "Comfortable")).not.toBeChecked()
  await expect.poll(() => htmlAttr(page, "data-density")).toBe("compact")
  await expect.poll(() => itemStyle(page, 1)).toEqual({ top: "4px", bottom: "4px", fontSize: "16px" })

  await radio(page, "Comfortable").check()

  await expect(appearance(page)).toHaveText("System (light), Comfortable, 16 px")
  await expect.poll(() => htmlAttr(page, "data-density")).toBe("comfortable")
  await expect.poll(() => itemStyle(page, 2)).toEqual({ top: "12px", bottom: "12px", fontSize: "16px" })
})

test("the font size slider resizes the page", async ({ page }) => {
  await slider(page).fill("20")

  await expect(appearance(page)).toHaveText("System (light), Comfortable, 20 px")
  await expect.poll(() => htmlFontSize(page)).toBe("20px")
  await expect.poll(async () => (await itemStyle(page, 0)).fontSize).toBe("20px")
})

test("the slider responds to the keyboard", async ({ page }) => {
  await slider(page).focus()

  await page.keyboard.press("ArrowRight")
  await expect(slider(page)).toHaveValue("17")
  await expect(appearance(page)).toHaveText("System (light), Comfortable, 17 px")
  await expect.poll(() => htmlFontSize(page)).toBe("17px")

  await page.keyboard.press("ArrowLeft")
  await page.keyboard.press("ArrowLeft")
  await expect(slider(page)).toHaveValue("15")
  await expect(appearance(page)).toHaveText("System (light), Comfortable, 15 px")

  await page.keyboard.press("Home")
  await expect(slider(page)).toHaveValue("12")
  await expect(appearance(page)).toHaveText("System (light), Comfortable, 12 px")
  await expect.poll(() => htmlFontSize(page)).toBe("12px")

  await page.keyboard.press("End")
  await expect(slider(page)).toHaveValue("24")
  await expect(appearance(page)).toHaveText("System (light), Comfortable, 24 px")
  await expect.poll(() => htmlFontSize(page)).toBe("24px")
})

test("pressing Enter in the form does not reload or change anything", async ({ page }) => {
  await radio(page, "Dark").check()
  await page.evaluate(() => ((window as unknown as { __marker: number }).__marker = 1))

  await slider(page).focus()
  await page.keyboard.press("Enter")
  await radio(page, "Dark").focus()
  await page.keyboard.press("Enter")
  await page.waitForTimeout(200)

  expect(await page.evaluate(() => (window as unknown as { __marker?: number }).__marker)).toBe(1)
  await expect(appearance(page)).toHaveText("Dark, Comfortable, 16 px")
})

test("every change is stored under the preferences key", async ({ page }) => {
  await radio(page, "Dark").check()
  await expect.poll(() => stored(page)).toEqual({ theme: "dark", density: "comfortable", fontSize: 16 })

  await radio(page, "Compact").check()
  await expect.poll(() => stored(page)).toEqual({ theme: "dark", density: "compact", fontSize: 16 })

  await slider(page).fill("21")
  await expect.poll(() => stored(page)).toEqual({ theme: "dark", density: "compact", fontSize: 21 })
})

test("the choices come back after a reload", async ({ page }) => {
  await radio(page, "Dark").check()
  await radio(page, "Compact").check()
  await slider(page).fill("14")
  await expect(appearance(page)).toHaveText("Dark, Compact, 14 px")

  await page.reload()

  await expect(appearance(page)).toHaveText("Dark, Compact, 14 px")
  await expect(radio(page, "Dark")).toBeChecked()
  await expect(radio(page, "Compact")).toBeChecked()
  await expect(slider(page)).toHaveValue("14")
  expect(await htmlAttr(page, "data-theme")).toBe("dark")
  expect(await htmlAttr(page, "data-density")).toBe("compact")
  expect(await bodyColors(page)).toEqual(DARK)
  expect(await htmlFontSize(page)).toBe("14px")
  expect(await itemStyle(page, 0)).toEqual({ top: "4px", bottom: "4px", fontSize: "14px" })
})

test("a stored System choice still follows the system after a reload", async ({ page }) => {
  await slider(page).fill("18")
  await expect(appearance(page)).toHaveText("System (light), Comfortable, 18 px")

  await page.emulateMedia({ colorScheme: "dark" })
  await page.reload()

  await expect(appearance(page)).toHaveText("System (dark), Comfortable, 18 px")
  await expect(radio(page, "System")).toBeChecked()
  expect(await htmlAttr(page, "data-theme")).toBe("dark")
})

test("uses preferences written to storage before the page loads", async ({ page }) => {
  await seed(page, JSON.stringify({ theme: "dark", density: "compact", fontSize: 22 }))

  await expect(appearance(page)).toHaveText("Dark, Compact, 22 px")
  await expect(radio(page, "Dark")).toBeChecked()
  await expect(radio(page, "Compact")).toBeChecked()
  await expect(slider(page)).toHaveValue("22")
  expect(await htmlFontSize(page)).toBe("22px")
})

test("a field that is not allowed falls back to its default, the others are kept", async ({ page }) => {
  await seed(page, JSON.stringify({ theme: "purple", density: "compact", fontSize: 40 }))

  await expect(appearance(page)).toHaveText("System (light), Compact, 16 px")
  await expect(radio(page, "System")).toBeChecked()
  await expect(radio(page, "Compact")).toBeChecked()
  await expect(slider(page)).toHaveValue("16")

  await seed(page, JSON.stringify({ theme: "dark" }))

  await expect(appearance(page)).toHaveText("Dark, Comfortable, 16 px")
})

test("stored text that is not JSON gives the defaults", async ({ page }) => {
  await seed(page, "{not json")

  await expect(appearance(page)).toHaveText("System (light), Comfortable, 16 px")
  await expect(radio(page, "System")).toBeChecked()
  await expect(radio(page, "Comfortable")).toBeChecked()
  await expect(slider(page)).toHaveValue("16")
})

test("Reset to defaults restores, applies and stores the defaults", async ({ page }) => {
  await radio(page, "Dark").check()
  await radio(page, "Compact").check()
  await slider(page).fill("23")
  await expect(appearance(page)).toHaveText("Dark, Compact, 23 px")

  await page.getByRole("button", { name: "Reset to defaults" }).click()

  await expect(appearance(page)).toHaveText("System (light), Comfortable, 16 px")
  await expect(radio(page, "System")).toBeChecked()
  await expect(radio(page, "Comfortable")).toBeChecked()
  await expect(slider(page)).toHaveValue("16")
  await expect.poll(() => htmlAttr(page, "data-theme")).toBe("light")
  await expect.poll(() => bodyColors(page)).toEqual(LIGHT)
  await expect.poll(() => htmlFontSize(page)).toBe("16px")
  await expect.poll(() => stored(page)).toEqual({ theme: "system", density: "comfortable", fontSize: 16 })

  await page.reload()
  await expect(appearance(page)).toHaveText("System (light), Comfortable, 16 px")
})
