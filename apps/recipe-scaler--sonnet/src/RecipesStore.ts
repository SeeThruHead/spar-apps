import { Schema } from "effect"
import { Store } from "spar"
import {
  chosenIds,
  servingsById,
  servingsProblem,
  shoppingRows,
  withinServings,
} from "./recipes.ts"

const State = Schema.Struct({
  servings: Schema.Record(Schema.String, Schema.Int),
  chosen: Schema.Array(Schema.String),
})

type State = typeof State.Type

const initialState: State = { servings: {}, chosen: [] }

const SetServings = Schema.Struct({ id: Schema.String, servings: Schema.Int })

type SetServings = typeof SetServings.Type

const Step = Schema.Struct({ id: Schema.String, by: Schema.Int })

type Step = typeof Step.Type

const ShoppingRow = Schema.Struct({ name: Schema.String, amount: Schema.String })

export class RecipesStore extends Store.Tag<RecipesStore>()("recipes/Store", {
  state: State,
  initialState,
  actions: {
    servingsSet: Store.action(
      SetServings,
      (state: State, { id, servings }: SetServings): State => ({
        ...state,
        servings: { ...state.servings, [id]: servings },
      }),
      (_state: State, { servings }: SetServings) =>
        withinServings(servings) ? null : servingsProblem,
    ),
    stepped: Store.action(
      Step,
      (state: State, { id, by }: Step): State => ({
        ...state,
        servings: { ...state.servings, [id]: servingsById(state.servings, id) + by },
      }),
      (state: State, { id, by }: Step) =>
        withinServings(servingsById(state.servings, id) + by) ? null : servingsProblem,
    ),
    toggled: Store.action(
      Schema.String,
      (state: State, id: string): State => ({
        ...state,
        chosen: state.chosen.includes(id)
          ? state.chosen.filter((other) => other !== id)
          : [...state.chosen, id],
      }),
    ),
    cleared: Store.action(Schema.Void, (state: State): State => ({ ...state, chosen: [] })),
  },
  selectors: {
    servings: Store.selector(
      Schema.Record(Schema.String, Schema.Int),
      (state: State) => state.servings,
    ),
    chosen: Store.selector(Schema.Array(Schema.String), (state: State) => chosenIds(state.chosen)),
    shopping: Store.selector(Schema.Array(ShoppingRow), (state: State) =>
      shoppingRows(state.servings, state.chosen),
    ),
  },
}) {}
