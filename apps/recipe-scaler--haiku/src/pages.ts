import { Effect, Schema, pipe } from "effect"
import { Events, Props, Reactive, UiState, View } from "spar"
import {
  chosenOf,
  formatAmount,
  Recipe,
  Screen,
  recipes,
  screenFromHash,
  servingsFrom,
  servingsOf,
  totalsFor,
} from "./recipes.ts"
import type { Chosen, Line } from "./recipes.ts"
import { RecipesStore } from "./RecipesStore.ts"
import {
  ChosenRowView,
  ChosenView,
  IngredientRowView,
  MissingView,
  NoticeView,
  RecipeListView,
  RecipePageView,
  RecipeRowView,
  ServingsAlertView,
  ShellView,
  ShoppingView,
  TotalRowView,
} from "./views.tsx"

const RecipeList = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* RecipesStore

    return {
      rows: yield* pipe(
        Reactive.succeed(recipes),
        Reactive.mapBy(
          (recipe: Recipe) => recipe.id,
          RecipeRowView,
          (recipe, id) => ({
            id,
            name: Reactive.map(recipe, (now) => now.name),
            label: Reactive.map(store.select.servings, (all) => `Servings: ${servingsOf(all, id)}`),
          }),
        ),
      ),
    }
  }),
)(RecipeListView)

const RecipePage = View.taking(
  {
    id: Schema.String,
    recipe: Props.Reactive(Recipe),
    servings: Props.Reactive(Schema.Finite),
  },
  Effect.fnUntraced(function* ({ id, recipe, servings }) {
    const store = yield* RecipesStore
    const typed = yield* UiState.make("typed", Schema.NullOr(Schema.String), null)
    const shownPair = yield* Reactive.zip(typed, servings)
    const sized = yield* Reactive.zip(recipe, servings)
    const invalid = Reactive.map(typed, (text) => text !== null && servingsFrom(text) === null)
    const onList = Reactive.map(store.select.shopping, (ids) => ids.includes(id))
    const lines = Reactive.map(sized, ([found, count]) =>
      found.ingredients.map(
        (ingredient): Line => ({
          name: ingredient.name,
          amount: formatAmount(ingredient.unit, (ingredient.amount * count) / found.serves),
        }),
      ),
    )

    const onTyped = (text: string) => {
      const next = servingsFrom(text)
      return next === null
        ? UiState.set(typed, text)
        : [UiState.set(typed, text), store.commands.servingsSet({ id, servings: next })]
    }

    return {
      name: Reactive.map(recipe, (now) => now.name),
      serves: Reactive.map(recipe, (now) => `Original recipe serves ${now.serves}`),
      shown: Reactive.map(shownPair, ([text, now]) => text ?? String(now)),
      alert: yield* pipe(
        invalid,
        Reactive.when(ServingsAlertView, {
          message: "Servings must be a whole number from 1 to 24",
        }),
      ),
      atMin: Reactive.map(servings, (now) => now <= 1),
      atMax: Reactive.map(servings, (now) => now >= 24),
      onList,
      rows: yield* pipe(
        lines,
        Reactive.mapBy(
          (line: Line) => line.name,
          IngredientRowView,
          (line) => ({
            name: Reactive.map(line, (now) => now.name),
            amount: Reactive.map(line, (now) => now.amount),
          }),
        ),
      ),
      onTyped,
      onFewer: [UiState.set(typed, null), store.commands.servingsStepped({ id, by: -1 })],
      onMore: [UiState.set(typed, null), store.commands.servingsStepped({ id, by: 1 })],
      onToggle: (on: boolean) => store.commands.shoppingToggled({ id, on }),
    }
  }),
)(RecipePageView)

const ChosenPart = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* RecipesStore
    const both = yield* Reactive.zip(store.select.shopping, store.select.servings)
    const chosen = Reactive.map(both, ([ids, all]) => chosenOf(ids, all))

    return {
      chosen: yield* pipe(
        chosen,
        Reactive.mapBy(
          (item: Chosen) => item.recipe.id,
          ChosenRowView,
          (item, id) => ({
            href: `/#/recipes/${id}`,
            name: Reactive.map(item, (now) => now.recipe.name),
            rest: Reactive.map(
              item,
              (now) => `: ${now.servings} ${now.servings === 1 ? "serving" : "servings"}`,
            ),
          }),
        ),
      ),
      totals: yield* pipe(
        Reactive.map(both, ([ids, all]) => totalsFor(chosenOf(ids, all))),
        Reactive.mapBy(
          (line: Line) => line.name,
          TotalRowView,
          (line) => ({
            name: Reactive.map(line, (now) => now.name),
            amount: Reactive.map(line, (now) => now.amount),
          }),
        ),
      ),
      onClear: store.commands.shoppingCleared(),
    }
  }),
)(ChosenView)

const ShoppingScreen = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* RecipesStore

    return {
      none: yield* pipe(
        Reactive.map(store.select.shopping, (ids) => ids.length === 0),
        Reactive.when(NoticeView, { text: "No recipes chosen yet." }),
      ),
      chosen: yield* pipe(
        Reactive.map(store.select.shopping, (ids) => ids.length > 0),
        Reactive.when(ChosenPart, {}),
      ),
    }
  }),
)(ShoppingView)

export const Shell = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* RecipesStore
    const screen = yield* UiState.make("screen", Screen, screenFromHash(window.location.hash))

    yield* Events.onWindow("hashchange", () =>
      UiState.set(screen, screenFromHash(window.location.hash)),
    )

    return {
      list: yield* pipe(
        Reactive.map(screen, (now) => now.page === "recipes"),
        Reactive.when(RecipeList, {}),
      ),
      recipe: yield* pipe(
        Reactive.map(screen, (now) =>
          now.page === "recipe" ? recipes.filter((found) => found.id === now.id) : [],
        ),
        Reactive.mapBy(
          (item: Recipe) => item.id,
          RecipePage,
          (item, id) => ({
            id,
            recipe: item,
            servings: Reactive.map(store.select.servings, (all) => servingsOf(all, id)),
          }),
        ),
      ),
      shopping: yield* pipe(
        Reactive.map(screen, (now) => now.page === "shopping"),
        Reactive.when(ShoppingScreen, {}),
      ),
      missing: yield* pipe(
        Reactive.map(
          screen,
          (now) => now.page === "recipe" && !recipes.some((found) => found.id === now.id),
        ),
        Reactive.when(MissingView, { title: "Recipe not found" }),
      ),
    }
  }),
)(ShellView)
