import { Schema } from "effect"

export const Unit = Schema.Literals(["g", "ml", ""])

export type Unit = typeof Unit.Type

export const Ingredient = Schema.Struct({
  name: Schema.String,
  amount: Schema.Finite,
  unit: Unit,
})

export const Recipe = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  serves: Schema.Finite,
  ingredients: Schema.Array(Ingredient),
})

export type Recipe = typeof Recipe.Type

export const Screen = Schema.Struct({
  page: Schema.Literals(["recipes", "recipe", "shopping"]),
  id: Schema.String,
})

export type Screen = typeof Screen.Type

export type Line = { readonly name: string; readonly amount: string }

export type Chosen = { readonly recipe: Recipe; readonly servings: number }

export const recipes: ReadonlyArray<Recipe> = [
  {
    id: "pancakes",
    name: "Pancakes",
    serves: 4,
    ingredients: [
      { name: "Flour", amount: 250, unit: "g" },
      { name: "Milk", amount: 500, unit: "ml" },
      { name: "Eggs", amount: 2, unit: "" },
      { name: "Butter", amount: 50, unit: "g" },
      { name: "Sugar", amount: 25, unit: "g" },
    ],
  },
  {
    id: "bread",
    name: "Bread",
    serves: 8,
    ingredients: [
      { name: "Flour", amount: 500, unit: "g" },
      { name: "Water", amount: 350, unit: "ml" },
      { name: "Salt", amount: 10, unit: "g" },
      { name: "Yeast", amount: 7, unit: "g" },
    ],
  },
  {
    id: "tomato-soup",
    name: "Tomato soup",
    serves: 4,
    ingredients: [
      { name: "Tomatoes", amount: 800, unit: "g" },
      { name: "Onion", amount: 1, unit: "" },
      { name: "Stock", amount: 750, unit: "ml" },
      { name: "Butter", amount: 30, unit: "g" },
      { name: "Salt", amount: 5, unit: "g" },
    ],
  },
]

export const screenFromHash = (hash: string): Screen => {
  const path = hash.startsWith("#") ? hash.slice(1) : hash
  if (path === "/shopping") {
    return { page: "shopping", id: "" }
  }
  const match = /^\/recipes\/([^/]+)$/.exec(path)
  if (match === null) {
    return { page: "recipes", id: "" }
  }
  return { page: "recipe", id: match[1] ?? "" }
}

export const clampServings = (count: number): number => Math.min(24, Math.max(1, count))

export const servingsFrom = (text: string): number | null => {
  const digits = text.trim()
  if (!/^\d+$/.test(digits)) {
    return null
  }
  const count = Number(digits)
  return count >= 1 && count <= 24 ? count : null
}

export const servingsOf = (all: Readonly<Record<string, number>>, id: string): number =>
  all[id] ?? 0

const roundTo = (value: number, places: number): number => {
  const scale = 10 ** places
  return Math.round(value * scale) / scale
}

export const formatAmount = (unit: Unit, value: number): string => {
  if (unit === "") {
    return String(roundTo(value, 2))
  }
  const whole = Math.round(value)
  if (whole >= 1000) {
    return `${roundTo(whole / 1000, 2)} ${unit === "g" ? "kg" : "l"}`
  }
  return `${whole} ${unit}`
}

export const chosenOf = (
  ids: ReadonlyArray<string>,
  all: Readonly<Record<string, number>>,
): ReadonlyArray<Chosen> =>
  recipes
    .filter((recipe) => ids.includes(recipe.id))
    .map((recipe) => ({ recipe, servings: servingsOf(all, recipe.id) }))

export const totalsFor = (chosen: ReadonlyArray<Chosen>): ReadonlyArray<Line> => {
  const parts = chosen.flatMap(({ recipe, servings }) =>
    recipe.ingredients.map((ingredient) => ({
      name: ingredient.name,
      unit: ingredient.unit,
      value: (ingredient.amount * servings) / recipe.serves,
    })),
  )
  const names = Array.from(new Set(parts.map((part) => part.name))).sort((a, b) =>
    a.localeCompare(b),
  )
  return names.map((name) => {
    const own = parts.filter((part) => part.name === name)
    const total = own.reduce((sum, part) => sum + part.value, 0)
    return { name, amount: formatAmount(own[0]?.unit ?? "", total) }
  })
}
