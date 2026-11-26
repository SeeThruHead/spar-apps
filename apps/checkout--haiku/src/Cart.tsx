import { For, Reactive, compose, withStore } from "spar"
import { CartStore } from "./CartStore.ts"

export const Cart = compose(
  withStore(CartStore, (store) => ({
    lines: store.select.lines,
    total: store.select.total,
    onAdd: (name: string) => store.commands.addedOne(name),
    onRemove: (name: string) => store.commands.removedOne(name),
  })),
)((props) => (
  <div>
    <ul aria-label="Cart">
      <For each={props.lines} by={(line) => line.name}>
        {(line, name) => (
          <li>
            <span>{Reactive.map(line, (now) => now.name)}</span>{" "}
            <output aria-label={`${name} quantity`}>
              {Reactive.map(line, (now) => String(now.quantity))}
            </output>{" "}
            <button type="button" onClick={props.onAdd(name)}>
              Add one {name}
            </button>{" "}
            <button type="button" onClick={props.onRemove(name)}>
              Remove one {name}
            </button>
          </li>
        )}
      </For>
    </ul>
    <p>
      Total <output aria-label="Total">{props.total}</output>
    </p>
  </div>
))
