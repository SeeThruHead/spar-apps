import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const people = (page: Page) => page.getByRole("list", { name: "People" })

const calls = (page: Page) => page.getByRole("status", { name: "Server calls" })

const nameButton = (page: Page, name: string) => people(page).getByRole("button", { name, exact: true })

const card = (page: Page, name: string) => page.getByRole("dialog", { name: `${name} card`, exact: true })

const heading = (page: Page) => page.getByRole("heading", { level: 1, name: "People" })

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(heading(page)).toBeVisible()
})

test("shows 200 people in id order and no server calls at the start", async ({ page }) => {
  await expect(calls(page)).toHaveText("0")
  await expect(people(page).getByRole("listitem")).toHaveCount(200)
  await expect(people(page).getByRole("listitem").nth(0)).toHaveText("Ada Abbott")
  await expect(people(page).getByRole("listitem").nth(1)).toHaveText("Alan Abbott")
  await expect(people(page).getByRole("listitem").nth(19)).toHaveText("Vint Abbott")
  await expect(people(page).getByRole("listitem").nth(20)).toHaveText("Ada Baker")
  await expect(people(page).getByRole("listitem").nth(46)).toHaveText("Frances Carter")
  await expect(people(page).getByRole("listitem").nth(149)).toHaveText("Ivan Hughes")
  await expect(people(page).getByRole("listitem").nth(199)).toHaveText("Vint Jensen")
  await expect(people(page).getByRole("button")).toHaveCount(200)
  await expect(page.getByRole("dialog")).toHaveCount(0)
})

test("hovering a name opens its card, shows Loading… then the details", async ({ page }) => {
  await nameButton(page, "Ada Abbott").hover()

  const c = card(page, "Ada Abbott")

  await expect(c).toBeVisible()
  await expect(c).toHaveText("Loading…")
  await expect(calls(page)).toHaveText("1")

  await expect(c.getByRole("heading", { level: 2, name: "Ada Abbott" })).toBeVisible()
  await expect(c).toContainText("Email: ada.abbott@example.test")
  await expect(c).toContainText("Team: Engineering")
  await expect(c).toContainText("Office: Room 101")
  await expect(c).not.toContainText("Loading…")
  await expect(calls(page)).toHaveText("1")
})

test("cards show the right details for other people", async ({ page }) => {
  await nameButton(page, "Ivan Hughes").hover()

  const ivan = card(page, "Ivan Hughes")

  await expect(ivan.getByRole("heading", { level: 2, name: "Ivan Hughes" })).toBeVisible()
  await expect(ivan).toContainText("Email: ivan.hughes@example.test")
  await expect(ivan).toContainText("Team: Sales")
  await expect(ivan).toContainText("Office: Room 250")

  await nameButton(page, "Vint Jensen").hover()

  const vint = card(page, "Vint Jensen")

  await expect(vint.getByRole("heading", { level: 2, name: "Vint Jensen" })).toBeVisible()
  await expect(vint).toContainText("Email: vint.jensen@example.test")
  await expect(vint).toContainText("Team: Design")
  await expect(vint).toContainText("Office: Room 300")
  await expect(ivan).toHaveCount(0)
  await expect(page.getByRole("dialog")).toHaveCount(1)
  await expect(calls(page)).toHaveText("2")
})

test("moving the pointer off the name closes the card", async ({ page }) => {
  await nameButton(page, "Barbara Abbott").hover()

  const c = card(page, "Barbara Abbott")

  await expect(c).toContainText("Team: Sales")
  await expect(c).toContainText("Office: Room 103")

  await heading(page).hover()
  await expect(page.getByRole("dialog")).toHaveCount(0)
})

test("leaving before the answer arrives keeps the card closed", async ({ page }) => {
  await nameButton(page, "Grace Abbott").hover()
  await expect(card(page, "Grace Abbott")).toBeVisible()
  await heading(page).hover()
  await expect(page.getByRole("dialog")).toHaveCount(0)

  await page.waitForTimeout(600)
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await expect(calls(page)).toHaveText("1")
})

test("moving quickly to another name shows only the new person's details", async ({ page }) => {
  await nameButton(page, "Ada Abbott").hover()
  await nameButton(page, "Alan Abbott").hover()

  const alan = card(page, "Alan Abbott")

  await expect(alan).toBeVisible()
  await expect(alan.getByRole("heading", { level: 2, name: "Alan Abbott" })).toBeVisible()
  await expect(alan).toContainText("Email: alan.abbott@example.test")
  await expect(alan).toContainText("Team: Design")
  await expect(alan).toContainText("Office: Room 102")

  await page.waitForTimeout(600)
  await expect(page.getByRole("dialog")).toHaveCount(1)
  await expect(alan).not.toContainText("Ada Abbott")
  await expect(alan).not.toContainText("Room 101")
  await expect(card(page, "Ada Abbott")).toHaveCount(0)
  await expect(calls(page)).toHaveText("2")
})

test("keyboard focus opens the card and losing focus closes it", async ({ page }) => {
  const button = nameButton(page, "Frances Carter")

  await button.focus()

  const c = card(page, "Frances Carter")

  await expect(c).toBeVisible()
  await expect(c.getByRole("heading", { level: 2, name: "Frances Carter" })).toBeVisible()
  await expect(c).toContainText("Email: frances.carter@example.test")
  await expect(c).toContainText("Team: Design")
  await expect(c).toContainText("Office: Room 147")
  await expect(calls(page)).toHaveText("1")

  await button.blur()
  await expect(page.getByRole("dialog")).toHaveCount(0)
})
