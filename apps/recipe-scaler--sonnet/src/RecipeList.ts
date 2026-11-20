import { Effect, Schema, pipe } from "effect"
import { Reactive, View } from "spar"
import { RecipesStore } from "./RecipesStore.ts"
import { findRecipe, pancakes, recipes, servingsOf } from "./recipes.ts"
import type { Recipe } from "./recipes.ts"
import { RecipeListView, RecipeRowView } from "./Views.tsx"

const RecipeRow = View.taking(
  { id: Schema.String },
  Effect.fnUntraced(function* ({ id }) {
    const store = yield* RecipesStore
    const recipe = findRecipe(id) ?? pancakes

    return {
      name: recipe.name,
      href: `/#/recipes/${recipe.id}`,
      servings: Reactive.map(
        store.select.servings,
        (record) => `Servings: ${servingsOf(record, recipe)}`,
      ),
    }
  }),
)(RecipeRowView)

export const RecipeList = View.connect(
  Effect.fnUntraced(function* () {
    return {
      rows: yield* pipe(
        Reactive.succeed(recipes),
        Reactive.mapBy(
          (recipe: Recipe) => recipe.id,
          RecipeRow,
          (_recipe, id) => ({ id }),
        ),
      ),
    }
  }),
)(RecipeListView)
