import { expect, test } from "../../kit/src/e2e.ts"
import type { Locator, Page } from "@playwright/test"

const ingredients = (page: Page) => page.getByRole("table", { name: "Ingredients" })

const shopping = (page: Page) => page.getByRole("table", { name: "Shopping list" })

const servings = (page: Page) => page.getByRole("spinbutton", { name: "Servings" })

const onList = (page: Page) => page.getByRole("checkbox", { name: "On shopping list" })

const servingsAlert = (page: Page) =>
  page.getByRole("alert").filter({ hasText: "Servings must be a whole number from 1 to 24" }).first()

/** Checks the body rows of a two-column table, in order. */
const expectRows = async (table: Locator, rows: Array<[string, string]>) => {
  await expect(table.getByRole("row")).toHaveCount(rows.length + 1)
  for (const [index, [name, amount]] of rows.entries()) {
    await expect(table.getByRole("row").nth(index + 1).getByRole("cell")).toHaveText([name, amount])
  }
}

const openRecipe = async (page: Page, id: string, name: string) => {
  await page.goto(`/#/recipes/${id}`)
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible()
}

const openShopping = async (page: Page) => {
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Shopping list" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Shopping list" })).toBeVisible()
}

test("the recipe list shows the three recipes with their servings", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Recipes" })).toBeVisible()

  const list = page.getByRole("list", { name: "Recipes" })
  const items = list.getByRole("listitem")

  await expect(items).toHaveCount(3)
  await expect(items.nth(0).getByRole("link")).toHaveText("Pancakes")
  await expect(items.nth(0)).toContainText("Servings: 4")
  await expect(items.nth(1).getByRole("link")).toHaveText("Bread")
  await expect(items.nth(1)).toContainText("Servings: 8")
  await expect(items.nth(2).getByRole("link")).toHaveText("Tomato soup")
  await expect(items.nth(2)).toContainText("Servings: 4")
})

test("links move between screens and back works", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("list", { name: "Recipes" }).getByRole("link", { name: "Bread" }).click()
  await expect(page).toHaveURL(/#\/recipes\/bread$/)
  await expect(page.getByRole("heading", { level: 1, name: "Bread" })).toBeVisible()

  await openShopping(page)
  await expect(page).toHaveURL(/#\/shopping$/)

  await page.goBack()
  await expect(page.getByRole("heading", { level: 1, name: "Bread" })).toBeVisible()

  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Recipes" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Recipes" })).toBeVisible()
})

test("an unknown recipe shows Recipe not found", async ({ page }) => {
  await page.goto("/#/recipes/waffles")
  await expect(page.getByRole("heading", { level: 1, name: "Recipe not found" })).toBeVisible()
  await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Recipes" })).toBeVisible()
})

test("a recipe shows its original amounts", async ({ page }) => {
  await openRecipe(page, "pancakes", "Pancakes")

  await expect(page.getByText("Original recipe serves 4")).toBeVisible()
  await expect(servings(page)).toHaveValue("4")
  await expect(onList(page)).not.toBeChecked()
  await expect(ingredients(page).getByRole("columnheader")).toHaveText(["Ingredient", "Amount"])
  await expectRows(ingredients(page), [
    ["Flour", "250 g"],
    ["Milk", "500 ml"],
    ["Eggs", "2"],
    ["Butter", "50 g"],
    ["Sugar", "25 g"],
  ])
})

test("doubling servings converts 1000 ml to 1 l", async ({ page }) => {
  await openRecipe(page, "pancakes", "Pancakes")
  await servings(page).fill("8")

  await expectRows(ingredients(page), [
    ["Flour", "500 g"],
    ["Milk", "1 l"],
    ["Eggs", "4"],
    ["Butter", "100 g"],
    ["Sugar", "50 g"],
  ])
})

test("scaling converts to kg and l with decimals", async ({ page }) => {
  await openRecipe(page, "pancakes", "Pancakes")

  await servings(page).fill("10")
  await expectRows(ingredients(page), [
    ["Flour", "625 g"],
    ["Milk", "1.25 l"],
    ["Eggs", "5"],
    ["Butter", "125 g"],
    ["Sugar", "63 g"],
  ])

  await servings(page).fill("16")
  await expectRows(ingredients(page), [
    ["Flour", "1 kg"],
    ["Milk", "2 l"],
    ["Eggs", "8"],
    ["Butter", "200 g"],
    ["Sugar", "100 g"],
  ])
})

test("bread at 24 servings shows 1.5 kg and 1.05 l", async ({ page }) => {
  await openRecipe(page, "bread", "Bread")
  await expect(page.getByText("Original recipe serves 8")).toBeVisible()

  await servings(page).fill("24")
  await expectRows(ingredients(page), [
    ["Flour", "1.5 kg"],
    ["Water", "1.05 l"],
    ["Salt", "30 g"],
    ["Yeast", "21 g"],
  ])
  await expect(page.getByRole("button", { name: "More servings" })).toBeDisabled()
})

test("Fewer servings steps down to 1, rounding halves up, then is disabled", async ({ page }) => {
  await openRecipe(page, "pancakes", "Pancakes")
  const fewer = page.getByRole("button", { name: "Fewer servings" })

  await fewer.click()
  await fewer.click()
  await fewer.click()

  await expect(servings(page)).toHaveValue("1")
  await expect(fewer).toBeDisabled()
  await expectRows(ingredients(page), [
    ["Flour", "63 g"],
    ["Milk", "125 ml"],
    ["Eggs", "0.5"],
    ["Butter", "13 g"],
    ["Sugar", "6 g"],
  ])

  await page.getByRole("button", { name: "More servings" }).click()
  await expect(servings(page)).toHaveValue("2")
  await expect(fewer).toBeEnabled()
})

test("counts show up to two decimals", async ({ page }) => {
  await openRecipe(page, "tomato-soup", "Tomato soup")
  await servings(page).fill("1")

  await expectRows(ingredients(page), [
    ["Tomatoes", "200 g"],
    ["Onion", "0.25"],
    ["Stock", "188 ml"],
    ["Butter", "8 g"],
    ["Salt", "1 g"],
  ])

  await servings(page).fill("6")
  await expect(ingredients(page).getByRole("row").nth(1).getByRole("cell")).toHaveText(["Tomatoes", "1.2 kg"])
  await expect(ingredients(page).getByRole("row").nth(2).getByRole("cell")).toHaveText(["Onion", "1.5"])
})

test("invalid servings show an alert and keep the last valid amounts", async ({ page }) => {
  await openRecipe(page, "pancakes", "Pancakes")
  await servings(page).fill("8")
  await expect(ingredients(page).getByRole("row").nth(2).getByRole("cell")).toHaveText(["Milk", "1 l"])

  for (const bad of ["0", "25", "2.5", ""]) {
    await servings(page).fill(bad)
    await expect(servingsAlert(page)).toBeVisible()
    await expect(ingredients(page).getByRole("row").nth(2).getByRole("cell")).toHaveText(["Milk", "1 l"])
  }

  await page.getByRole("button", { name: "More servings" }).click()
  await expect(servings(page)).toHaveValue("9")
  await expect(servingsAlert(page)).toBeHidden()

  await servings(page).fill("30")
  await expect(servingsAlert(page)).toBeVisible()
  await servings(page).fill("12")
  await expect(servingsAlert(page)).toBeHidden()
  await expect(ingredients(page).getByRole("row").nth(2).getByRole("cell")).toHaveText(["Milk", "1.5 l"])
})

test("an invalid value does not reach the recipe list", async ({ page }) => {
  await openRecipe(page, "pancakes", "Pancakes")
  await servings(page).fill("6")
  await servings(page).fill("0")
  await expect(servingsAlert(page)).toBeVisible()

  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Recipes" }).click()
  const pancakes = page.getByRole("list", { name: "Recipes" }).getByRole("listitem").nth(0)
  await expect(pancakes).toContainText("Servings: 6")
})

test("each recipe keeps its own servings", async ({ page }) => {
  await openRecipe(page, "pancakes", "Pancakes")
  await servings(page).fill("12")

  await openRecipe(page, "bread", "Bread")
  await expect(servings(page)).toHaveValue("8")

  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Recipes" }).click()
  const items = page.getByRole("list", { name: "Recipes" }).getByRole("listitem")
  await expect(items.nth(0)).toContainText("Servings: 12")
  await expect(items.nth(1)).toContainText("Servings: 8")
  await expect(items.nth(2)).toContainText("Servings: 4")
})

test("an empty shopping list says so", async ({ page }) => {
  await page.goto("/#/shopping")
  await expect(page.getByRole("heading", { level: 1, name: "Shopping list" })).toBeVisible()
  await expect(page.getByText("No recipes chosen yet.")).toBeVisible()
  await expect(shopping(page)).toHaveCount(0)
  await expect(page.getByRole("button", { name: "Clear shopping list" })).toHaveCount(0)
})

test("the shopping list sums all three recipes, sorted by name", async ({ page }) => {
  await openRecipe(page, "tomato-soup", "Tomato soup")
  await onList(page).check()
  await openRecipe(page, "pancakes", "Pancakes")
  await onList(page).check()
  await openRecipe(page, "bread", "Bread")
  await onList(page).check()

  await openShopping(page)
  await expect(page.getByRole("list", { name: "Chosen recipes" }).getByRole("listitem")).toHaveText([
    "Pancakes: 4 servings",
    "Bread: 8 servings",
    "Tomato soup: 4 servings",
  ])
  await expect(shopping(page).getByRole("columnheader")).toHaveText(["Ingredient", "Amount"])
  await expectRows(shopping(page), [
    ["Butter", "80 g"],
    ["Eggs", "2"],
    ["Flour", "750 g"],
    ["Milk", "500 ml"],
    ["Onion", "1"],
    ["Salt", "15 g"],
    ["Stock", "750 ml"],
    ["Sugar", "25 g"],
    ["Tomatoes", "800 g"],
    ["Water", "350 ml"],
    ["Yeast", "7 g"],
  ])
})

test("summed amounts convert to kg when the total reaches 1000 g", async ({ page }) => {
  await openRecipe(page, "pancakes", "Pancakes")
  await servings(page).fill("8")
  await onList(page).check()
  await openRecipe(page, "bread", "Bread")
  await onList(page).check()

  await openShopping(page)
  await expectRows(shopping(page), [
    ["Butter", "100 g"],
    ["Eggs", "4"],
    ["Flour", "1 kg"],
    ["Milk", "1 l"],
    ["Salt", "10 g"],
    ["Sugar", "50 g"],
    ["Water", "350 ml"],
    ["Yeast", "7 g"],
  ])
})

test("the shopping list follows servings changed later", async ({ page }) => {
  await openRecipe(page, "pancakes", "Pancakes")
  await onList(page).check()
  await servings(page).fill("12")
  await openRecipe(page, "bread", "Bread")
  await onList(page).check()
  await servings(page).fill("12")

  await openShopping(page)
  await expect(page.getByRole("list", { name: "Chosen recipes" }).getByRole("listitem")).toHaveText([
    "Pancakes: 12 servings",
    "Bread: 12 servings",
  ])
  await expectRows(shopping(page), [
    ["Butter", "150 g"],
    ["Eggs", "6"],
    ["Flour", "1.5 kg"],
    ["Milk", "1.5 l"],
    ["Salt", "15 g"],
    ["Sugar", "75 g"],
    ["Water", "525 ml"],
    ["Yeast", "11 g"],
  ])
})

test("totals are summed exactly before rounding", async ({ page }) => {
  await openRecipe(page, "pancakes", "Pancakes")
  await servings(page).fill("1")
  await onList(page).check()
  await openRecipe(page, "tomato-soup", "Tomato soup")
  await servings(page).fill("1")
  await onList(page).check()

  await openShopping(page)
  await expect(page.getByRole("list", { name: "Chosen recipes" }).getByRole("listitem")).toHaveText([
    "Pancakes: 1 serving",
    "Tomato soup: 1 serving",
  ])
  await expectRows(shopping(page), [
    ["Butter", "20 g"],
    ["Eggs", "0.5"],
    ["Flour", "63 g"],
    ["Milk", "125 ml"],
    ["Onion", "0.25"],
    ["Salt", "1 g"],
    ["Stock", "188 ml"],
    ["Sugar", "6 g"],
    ["Tomatoes", "200 g"],
  ])
})

test("unchecking takes a recipe off and the list links back to recipes", async ({ page }) => {
  await openRecipe(page, "pancakes", "Pancakes")
  await onList(page).check()
  await openRecipe(page, "bread", "Bread")
  await onList(page).check()
  await onList(page).uncheck()

  await openShopping(page)
  const chosen = page.getByRole("list", { name: "Chosen recipes" })
  await expect(chosen.getByRole("listitem")).toHaveText(["Pancakes: 4 servings"])
  await expect(shopping(page).getByRole("row")).toHaveCount(6)

  await chosen.getByRole("link", { name: "Pancakes" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Pancakes" })).toBeVisible()
  await expect(onList(page)).toBeChecked()
})

test("Clear shopping list empties it but keeps servings", async ({ page }) => {
  await openRecipe(page, "pancakes", "Pancakes")
  await servings(page).fill("8")
  await onList(page).check()

  await openShopping(page)
  await page.getByRole("button", { name: "Clear shopping list" }).click()
  await expect(page.getByText("No recipes chosen yet.")).toBeVisible()
  await expect(shopping(page)).toHaveCount(0)

  await openRecipe(page, "pancakes", "Pancakes")
  await expect(onList(page)).not.toBeChecked()
  await expect(servings(page)).toHaveValue("8")
})

test("servings and the shopping list survive a reload", async ({ page }) => {
  await openRecipe(page, "pancakes", "Pancakes")
  await servings(page).fill("8")
  await onList(page).check()
  await openRecipe(page, "tomato-soup", "Tomato soup")
  await servings(page).fill("6")
  await servings(page).fill("0")
  await expect(servingsAlert(page)).toBeVisible()

  await page.reload()
  await expect(page.getByRole("heading", { level: 1, name: "Tomato soup" })).toBeVisible()
  await expect(servings(page)).toHaveValue("6")
  await expect(servingsAlert(page)).toBeHidden()
  await expect(onList(page)).not.toBeChecked()

  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1, name: "Recipes" })).toBeVisible()
  await page.reload()
  const items = page.getByRole("list", { name: "Recipes" }).getByRole("listitem")
  await expect(items.nth(0)).toContainText("Servings: 8")
  await expect(items.nth(2)).toContainText("Servings: 6")

  await openShopping(page)
  await expect(page.getByRole("list", { name: "Chosen recipes" }).getByRole("listitem")).toHaveText([
    "Pancakes: 8 servings",
  ])
  await expect(shopping(page).getByRole("row").nth(4).getByRole("cell")).toHaveText(["Milk", "1 l"])
})
