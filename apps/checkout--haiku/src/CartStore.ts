import { Schema } from "effect"
import { Store } from "spar"

export const CartLine = Schema.Struct({
  name: Schema.String,
  price: Schema.Int,
  quantity: Schema.Int,
})

export type CartLine = typeof CartLine.Type

const State = Schema.Struct({
  lines: Schema.Array(CartLine),
  lastOrder: Schema.NullOr(Schema.Int),
})

type State = typeof State.Type

const initialState: State = {
  lines: [
    { name: "Notebook", price: 12, quantity: 1 },
    { name: "Pen", price: 3, quantity: 2 },
  ],
  lastOrder: null,
}

const oneMore = (line: CartLine): CartLine => ({ ...line, quantity: line.quantity + 1 })

const oneFewer = (line: CartLine): ReadonlyArray<CartLine> =>
  line.quantity > 1 ? [{ ...line, quantity: line.quantity - 1 }] : []

const Named = Schema.Struct({ name: Schema.String })

export class CartStore extends Store.Tag<CartStore>()("checkout/Cart", {
  state: State,
  initialState,
  actions: {
    added: Store.action(Named, (state: State, { name }): State => ({
      ...state,
      lines: state.lines.map((line) => (line.name === name ? oneMore(line) : line)),
    })),
    removed: Store.action(Named, (state: State, { name }): State => ({
      ...state,
      lines: state.lines.flatMap((line) => (line.name === name ? oneFewer(line) : [line])),
    })),
    placed: Store.action(
      Schema.Struct({ number: Schema.Int }),
      (_state: State, { number }): State => ({
        lines: [],
        lastOrder: number,
      }),
    ),
  },
  selectors: {
    lines: Store.selector(Schema.Array(CartLine), (state: State) => state.lines),
    total: Store.selector(Schema.Int, (state: State) =>
      state.lines.reduce((sum, line) => sum + line.price * line.quantity, 0),
    ),
    lastOrder: Store.selector(Schema.NullOr(Schema.Int), (state: State) => state.lastOrder),
  },
}) {}
