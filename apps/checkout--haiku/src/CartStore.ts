import { Schema } from "effect"
import { Store } from "spar"
import { Line } from "./api.ts"

const State = Schema.Struct({
  lines: Schema.Array(Line),
  problem: Schema.String,
  placing: Schema.Boolean,
  placed: Schema.NullOr(Schema.Int),
})

type State = typeof State.Type

const initialState: State = {
  lines: [
    { name: "Notebook", price: 12, quantity: 1 },
    { name: "Pen", price: 3, quantity: 2 },
  ],
  problem: "",
  placing: false,
  placed: null,
}

const sumOf = (lines: ReadonlyArray<Line>): number =>
  lines.reduce((sum, line) => sum + line.price * line.quantity, 0)

const changed = (lines: ReadonlyArray<Line>, name: string, by: number): ReadonlyArray<Line> =>
  lines.flatMap((line) => {
    if (line.name !== name) return [line]
    const quantity = line.quantity + by
    return quantity > 0 ? [{ ...line, quantity }] : []
  })

export class CartStore extends Store.Tag<CartStore>()("checkout/Cart", {
  state: State,
  initialState,
  actions: {
    addedOne: Store.action(Schema.String, (state: State, name: string): State => ({
      ...state,
      lines: changed(state.lines, name, 1),
    })),
    removedOne: Store.action(Schema.String, (state: State, name: string): State => ({
      ...state,
      lines: changed(state.lines, name, -1),
    })),
    emptyCartTried: Store.action(Schema.Void, (state: State): State => ({
      ...state,
      problem: "Your cart is empty",
    })),
    orderStarted: Store.action(Schema.Void, (state: State): State => ({
      ...state,
      problem: "",
      placing: true,
    })),
    orderPlaced: Store.action(Schema.Int, (state: State, number: number): State => ({
      ...state,
      lines: [],
      problem: "",
      placing: false,
      placed: number,
    })),
  },
  selectors: {
    lines: Store.selector(Schema.Array(Line), (state: State) => state.lines),
    total: Store.selector(Schema.String, (state: State) => `$${sumOf(state.lines)}`),
    problem: Store.selector(Schema.String, (state: State) => state.problem),
    hasProblem: Store.selector(Schema.Boolean, (state: State) => state.problem !== ""),
    placing: Store.selector(Schema.Boolean, (state: State) => state.placing),
    placed: Store.selector(Schema.NullOr(Schema.Int), (state: State) => state.placed),
  },
}) {}
