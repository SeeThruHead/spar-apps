import { Effect } from "effect"
import { For, Props, Reactive, compose, withEffectProps, withProps, withStore } from "spar"
import { CartLine, CartStore } from "./CartStore.ts"

const CartRow = compose(
  withProps({ line: Props.Reactive(CartLine) }),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const store = yield* CartStore
      const now = yield* props.line.get

      return {
        name: now.name,
        quantity: Reactive.map(props.line, (current) => String(current.quantity)),
        onAdd: store.commands.added({ name: now.name }),
        onRemove: store.commands.removed({ name: now.name }),
      }
    }),
  ),
)((props) => (
  <li>
    <span>{props.name}</span>{" "}
    <output aria-label={`${props.name} quantity`}>{props.quantity}</output>{" "}
    <button type="button" onClick={props.onAdd}>
      {`Add one ${props.name}`}
    </button>{" "}
    <button type="button" onClick={props.onRemove}>
      {`Remove one ${props.name}`}
    </button>
  </li>
))

export const Cart = compose(
  withStore(CartStore, (store) => ({
    lines: store.select.lines,
    total: store.select.total,
  })),
)((props) => (
  <div>
    <ul aria-label="Cart">
      <For each={props.lines} by={(line) => line.name}>
        {(line) => <CartRow line={line} />}
      </For>
    </ul>
    <p>
      Total <output aria-label="Total">{Reactive.map(props.total, (sum) => `$${sum}`)}</output>
    </p>
  </div>
))
