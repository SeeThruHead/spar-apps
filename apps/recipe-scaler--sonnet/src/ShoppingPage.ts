import { Effect, Schema, pipe } from "effect"
import { Reactive, View } from "spar"
import { IngredientRow } from "./IngredientRow.ts"
import { RecipesStore } from "./RecipesStore.ts"
import { findRecipe, pancakes, servingsOf, servingsText } from "./recipes.ts"
import {
  ChosenRowView,
  NothingChosenView,
  ShoppingFilledView,
  ShoppingPageView,
} from "./Views.tsx"

const NothingChosen = View.connect(() => Effect.succeed({}))(NothingChosenView)

const ChosenRow = View.taking(
  { id: Schema.String },
  Effect.fnUntraced(function* ({ id }) {
    const store = yield* RecipesStore
    const recipe = findRecipe(id) ?? pancakes

    return {
      name: recipe.name,
      href: `/#/recipes/${recipe.id}`,
      text: Reactive.map(
        store.select.servings,
        (record) => `: ${servingsText(servingsOf(record, recipe))}`,
      ),
    }
  }),
)(ChosenRowView)

const ShoppingFilled = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* RecipesStore

    return {
      chosen: yield* pipe(
        store.select.chosen,
        Reactive.mapBy(
          (id: string) => id,
          ChosenRow,
          (_id, id) => ({ id }),
        ),
      ),
      rows: yield* pipe(
        store.select.shopping,
        Reactive.mapBy(
          (row: { readonly name: string; readonly amount: string }) => row.name,
          IngredientRow,
          (row, name) => ({ name, amount: Reactive.map(row, (now) => now.amount) }),
        ),
      ),
      onClear: store.commands.cleared(),
    }
  }),
)(ShoppingFilledView)

export const ShoppingPage = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* RecipesStore

    return {
      empty: yield* pipe(
        Reactive.map(store.select.chosen, (ids) => ids.length === 0),
        Reactive.when(NothingChosen, {}),
      ),
      filled: yield* pipe(
        Reactive.map(store.select.chosen, (ids) => ids.length > 0),
        Reactive.when(ShoppingFilled, {}),
      ),
    }
  }),
)(ShoppingPageView)
