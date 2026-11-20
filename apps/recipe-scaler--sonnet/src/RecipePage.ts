import { Effect, Schema, pipe } from "effect"
import { Reactive, UiState, View } from "spar"
import { IngredientRow } from "./IngredientRow.ts"
import { RecipesStore } from "./RecipesStore.ts"
import {
  amountFor,
  findRecipe,
  maxServings,
  minServings,
  pancakes,
  parseServings,
  servingsOf,
  servingsProblem,
} from "./recipes.ts"
import type { Ingredient } from "./recipes.ts"
import { ProblemView, RecipePageView } from "./Views.tsx"

const Problem = View.connect(() => Effect.succeed({ text: servingsProblem }))(ProblemView)

export const RecipePage = View.taking(
  { id: Schema.String },
  Effect.fnUntraced(function* ({ id }) {
    const store = yield* RecipesStore
    const recipe = findRecipe(id) ?? pancakes
    const draft = yield* UiState.make("servings draft", Schema.NullOr(Schema.String), null)
    const servings = Reactive.map(store.select.servings, (record) => servingsOf(record, recipe))
    const both = yield* Reactive.zip(draft, servings)
    const invalid = Reactive.map(draft, (text) => text !== null && parseServings(text) === null)

    const commit = (text: string) => {
      const parsed = parseServings(text)

      return parsed === null ? [] : store.commands.servingsSet({ id: recipe.id, servings: parsed })
    }

    return {
      name: recipe.name,
      original: `Original recipe serves ${recipe.serves}`,
      value: Reactive.map(both, ([text, current]) => text ?? String(current)),
      problem: yield* pipe(invalid, Reactive.when(Problem, {})),
      onInput: (text: string) => [UiState.set(draft, text), commit(text)],
      onFewer: [store.commands.stepped({ id: recipe.id, by: -1 }), UiState.set(draft, null)],
      onMore: [store.commands.stepped({ id: recipe.id, by: 1 }), UiState.set(draft, null)],
      atMin: Reactive.map(servings, (current) => current <= minServings),
      atMax: Reactive.map(servings, (current) => current >= maxServings),
      rows: yield* pipe(
        Reactive.succeed(recipe.ingredients),
        Reactive.mapBy(
          (ingredient: Ingredient) => ingredient.name,
          IngredientRow,
          (_ingredient, name) => ({
            name,
            amount: Reactive.map(servings, (current) => amountFor(recipe, name, current)),
          }),
        ),
      ),
      listed: Reactive.map(store.select.chosen, (ids) => ids.includes(recipe.id)),
      onToggle: store.commands.toggled(recipe.id),
    }
  }),
)(RecipePageView)
