import { Schema } from "effect"
import { Store } from "spar"
import { clampServings } from "./recipes.ts"

const Servings = Schema.Record(Schema.String, Schema.Finite)

const State = Schema.Struct({
  servings: Servings,
  shopping: Schema.Array(Schema.String),
})

type State = typeof State.Type

const initialState: State = {
  servings: { pancakes: 4, bread: 8, "tomato-soup": 4 },
  shopping: [],
}

export class RecipesStore extends Store.Tag<RecipesStore>()("recipes/RecipesStore", {
  state: State,
  initialState,
  actions: {
    servingsSet: Store.action(
      Schema.Struct({ id: Schema.String, servings: Schema.Finite }),
      (state: State, { id, servings }): State => ({
        ...state,
        servings: { ...state.servings, [id]: servings },
      }),
    ),
    servingsStepped: Store.action(
      Schema.Struct({ id: Schema.String, by: Schema.Finite }),
      (state: State, { id, by }): State => ({
        ...state,
        servings: { ...state.servings, [id]: clampServings((state.servings[id] ?? 0) + by) },
      }),
    ),
    shoppingToggled: Store.action(
      Schema.Struct({ id: Schema.String, on: Schema.Boolean }),
      (state: State, { id, on }): State => ({
        ...state,
        shopping: on
          ? [...state.shopping.filter((chosen) => chosen !== id), id]
          : state.shopping.filter((chosen) => chosen !== id),
      }),
    ),
    shoppingCleared: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, shopping: [] }),
    ),
  },
  selectors: {
    servings: Store.selector(Servings, (state: State) => state.servings),
    shopping: Store.selector(Schema.Array(Schema.String), (state: State) => state.shopping),
  },
}) {}
