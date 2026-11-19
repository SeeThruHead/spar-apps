import { expect, test } from "../../kit/src/e2e.ts"
import type { Page } from "@playwright/test"

const column = (page: Page, name: string) => page.getByRole("region", { name, exact: true })

const cards = (page: Page, name: string) => column(page, name).getByRole("listitem")

const countOf = (page: Page, name: string) => page.getByRole("status", { name: `${name} count` })

const addCard = async (page: Page, title: string) => {
  await page.getByRole("form", { name: "Add card" }).getByRole("textbox", { name: "Title" }).fill(title)
  await page.getByRole("form", { name: "Add card" }).getByRole("button", { name: "Add card" }).click()
}

const moveRight = (page: Page, title: string) => page.getByRole("button", { name: `Move ${title} right` }).click()

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Board" })).toBeVisible()
})

test("starts with two cards in To do", async ({ page }) => {
  await expect(cards(page, "To do")).toHaveText([/Write the spec/, /Draw the screens/])
  await expect(countOf(page, "To do")).toHaveText("2")
  await expect(countOf(page, "Doing")).toHaveText("0")
  await expect(countOf(page, "Done")).toHaveText("0")
  await expect(column(page, "Doing").getByRole("heading", { level: 2, name: "Doing" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Move Write the spec left" })).toHaveCount(0)
})

test("adds a card to the end of To do and ignores a blank title", async ({ page }) => {
  await addCard(page, "Ship it")

  await expect(cards(page, "To do")).toHaveText([/Write the spec/, /Draw the screens/, /Ship it/])
  await expect(page.getByRole("form", { name: "Add card" }).getByRole("textbox", { name: "Title" })).toHaveValue("")

  await addCard(page, "   ")
  await expect(countOf(page, "To do")).toHaveText("3")
})

test("moves a card one column at a time, both ways", async ({ page }) => {
  await moveRight(page, "Write the spec")

  await expect(cards(page, "Doing")).toHaveText([/Write the spec/])
  await expect(countOf(page, "To do")).toHaveText("1")

  await moveRight(page, "Write the spec")
  await expect(cards(page, "Done")).toHaveText([/Write the spec/])
  await expect(page.getByRole("button", { name: "Move Write the spec right" })).toHaveCount(0)

  await page.getByRole("button", { name: "Move Write the spec left" }).click()
  await expect(cards(page, "Doing")).toHaveText([/Write the spec/])
})

test("refuses a third card in Doing and clears the alert after a move that works", async ({ page }) => {
  await addCard(page, "Ship it")
  await moveRight(page, "Write the spec")
  await moveRight(page, "Draw the screens")
  await moveRight(page, "Ship it")

  await expect(page.getByRole("alert").filter({ hasText: "Doing is full (2 cards)" })).toBeVisible()
  await expect(cards(page, "To do")).toHaveText([/Ship it/])
  await expect(countOf(page, "Doing")).toHaveText("2")

  await moveRight(page, "Write the spec")
  await expect(page.getByRole("alert").filter({ hasText: "Doing is full" })).toHaveCount(0)
  await expect(countOf(page, "Done")).toHaveText("1")
})

test("refuses a third card coming back from Done", async ({ page }) => {
  await addCard(page, "Ship it")
  await moveRight(page, "Write the spec")
  await moveRight(page, "Write the spec")
  await moveRight(page, "Draw the screens")
  await moveRight(page, "Ship it")
  await page.getByRole("button", { name: "Move Write the spec left" }).click()

  await expect(page.getByRole("alert").filter({ hasText: "Doing is full (2 cards)" })).toBeVisible()
  await expect(cards(page, "Done")).toHaveText([/Write the spec/])
})

test("refuses a second card with the same title", async ({ page }) => {
  await addCard(page, "Write the spec")

  await expect(page.getByRole("alert").filter({ hasText: "There is already a card called Write the spec" })).toBeVisible()
  await expect(countOf(page, "To do")).toHaveText("2")
})

test("removes a card", async ({ page }) => {
  await page.getByRole("button", { name: "Remove Draw the screens" }).click()

  await expect(cards(page, "To do")).toHaveText([/Write the spec/])
  await expect(countOf(page, "To do")).toHaveText("1")
})

test("a reload shows the same board", async ({ page }) => {
  await addCard(page, "Ship it")
  await moveRight(page, "Draw the screens")
  await moveRight(page, "Write the spec")
  await moveRight(page, "Write the spec")
  await expect(countOf(page, "Done")).toHaveText("1")
  await page.reload()

  await expect(cards(page, "To do")).toHaveText([/Ship it/])
  await expect(cards(page, "Doing")).toHaveText([/Draw the screens/])
  await expect(cards(page, "Done")).toHaveText([/Write the spec/])
  await expect(countOf(page, "To do")).toHaveText("1")
})
