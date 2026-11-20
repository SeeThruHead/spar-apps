export type Unit = "g" | "ml" | "count"

export type Ingredient = {
  readonly name: string
  readonly amount: number
  readonly unit: Unit
}

export type Recipe = {
  readonly id: string
  readonly name: string
  readonly serves: number
  readonly ingredients: ReadonlyArray<Ingredient>
}

export type ShoppingRow = { readonly name: string; readonly amount: string }

export const pancakes: Recipe = {
  id: "pancakes",
  name: "Pancakes",
  serves: 4,
  ingredients: [
    { name: "Flour", amount: 250, unit: "g" },
    { name: "Milk", amount: 500, unit: "ml" },
    { name: "Eggs", amount: 2, unit: "count" },
    { name: "Butter", amount: 50, unit: "g" },
    { name: "Sugar", amount: 25, unit: "g" },
  ],
}

export const bread: Recipe = {
  id: "bread",
  name: "Bread",
  serves: 8,
  ingredients: [
    { name: "Flour", amount: 500, unit: "g" },
    { name: "Water", amount: 350, unit: "ml" },
    { name: "Salt", amount: 10, unit: "g" },
    { name: "Yeast", amount: 7, unit: "g" },
  ],
}

export const tomatoSoup: Recipe = {
  id: "tomato-soup",
  name: "Tomato soup",
  serves: 4,
  ingredients: [
    { name: "Tomatoes", amount: 800, unit: "g" },
    { name: "Onion", amount: 1, unit: "count" },
    { name: "Stock", amount: 750, unit: "ml" },
    { name: "Butter", amount: 30, unit: "g" },
    { name: "Salt", amount: 5, unit: "g" },
  ],
}

export const recipes: ReadonlyArray<Recipe> = [pancakes, bread, tomatoSoup]

export const findRecipe = (id: string): Recipe | undefined =>
  recipes.find((recipe) => recipe.id === id)

export const minServings = 1

export const maxServings = 24

export const servingsProblem = "Servings must be a whole number from 1 to 24"

export const withinServings = (servings: number): boolean =>
  Number.isInteger(servings) && servings >= minServings && servings <= maxServings

export const parseServings = (text: string): number | null => {
  const trimmed = text.trim()
  const parsed = /^[0-9]+$/.test(trimmed) ? Number(trimmed) : Number.NaN

  return withinServings(parsed) ? parsed : null
}

export const servingsOf = (record: Readonly<Record<string, number>>, recipe: Recipe): number =>
  record[recipe.id] ?? recipe.serves

export const servingsById = (record: Readonly<Record<string, number>>, id: string): number =>
  record[id] ?? findRecipe(id)?.serves ?? minServings

export const exactAmount = (amount: number, servings: number, serves: number): number =>
  (amount * servings) / serves

const epsilon = 1e-9

const scaled = (exact: number, small: string, big: string): string => {
  const rounded = Math.round(exact + epsilon)

  return rounded >= 1000 ? `${Math.round(rounded / 10) / 100} ${big}` : `${rounded} ${small}`
}

export const formatAmount = (exact: number, unit: Unit): string => {
  if (unit === "g") return scaled(exact, "g", "kg")
  if (unit === "ml") return scaled(exact, "ml", "l")

  return String(Math.round(exact * 100 + epsilon) / 100)
}

export const amountFor = (recipe: Recipe, name: string, servings: number): string => {
  const found = recipe.ingredients.find((ingredient) => ingredient.name === name)

  return found === undefined
    ? ""
    : formatAmount(exactAmount(found.amount, servings, recipe.serves), found.unit)
}

export const chosenIds = (chosen: ReadonlyArray<string>): ReadonlyArray<string> =>
  recipes.filter((recipe) => chosen.includes(recipe.id)).map((recipe) => recipe.id)

export const shoppingRows = (
  record: Readonly<Record<string, number>>,
  chosen: ReadonlyArray<string>,
): ReadonlyArray<ShoppingRow> => {
  const lines = recipes
    .filter((recipe) => chosen.includes(recipe.id))
    .flatMap((recipe) =>
      recipe.ingredients.map((ingredient) => ({
        name: ingredient.name,
        unit: ingredient.unit,
        exact: exactAmount(ingredient.amount, servingsOf(record, recipe), recipe.serves),
      })),
    )
  const names = [...new Set(lines.map((line) => line.name))].sort((a, b) => a.localeCompare(b))

  return names.map((name) => {
    const mine = lines.filter((line) => line.name === name)
    const total = mine.reduce((sum, line) => sum + line.exact, 0)

    return { name, amount: formatAmount(total, mine[0]?.unit ?? "count") }
  })
}

export const servingsText = (servings: number): string =>
  servings === 1 ? "1 serving" : `${servings} servings`
