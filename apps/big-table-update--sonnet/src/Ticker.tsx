import { Effect, Schema } from "effect"
import {
  For,
  Reactive,
  Show,
  UiState,
  compose,
  withEffect,
  withHandlers,
  withStore,
  withUiState,
} from "spar"
import { StocksStore } from "./StocksStore.ts"
import { changeText, matching, priceText } from "./Stock.ts"
import type { Stock } from "./Stock.ts"

const withShown = (props: {
  readonly stocks: Reactive.Reactive<ReadonlyArray<Stock>>
  readonly filter: Reactive.Reactive<string>
}) =>
  Effect.gen(function* () {
    const pair = yield* Reactive.zip(props.stocks, props.filter)
    const result = Reactive.map(pair, ([all, text]) => {
      const rows = matching(all, text)

      return { rows, empty: all.length > 0 && rows.length === 0 }
    })

    return {
      shown: Reactive.map(result, (found) => found.rows),
      count: Reactive.map(result, (found) => found.rows.length),
      empty: Reactive.map(result, (found) => found.empty),
    }
  })

const withStart = withEffect(() =>
  Effect.gen(function* () {
    const store = yield* StocksStore

    yield* store.commands.started()
  }),
)

export const Ticker = compose(
  withStore(StocksStore, (store) => ({
    stocks: store.select.stocks,
    status: store.select.status,
    updates: store.select.updates,
  })),
  withUiState("filter", Schema.String, ""),
  withHandlers((props) => ({
    onFilter: (typed: string) => UiState.set(props.filter, typed),
  })),
  withShown,
  withStart,
)((props) => (
  <main>
    <h1>Stock ticker</h1>
    <p>
      <span role="status" aria-label="Feed status">
        {props.status}
      </span>
    </p>
    <p>
      <span role="status" aria-label="Updates received">
        {props.updates}
      </span>
    </p>
    <p>
      <span role="status" aria-label="Rows shown">
        {props.count}
      </span>
    </p>
    <input
      type="text"
      aria-label="Filter"
      value={props.filter}
      onInput={(event) => props.onFilter(event.currentTarget.value)}
    />
    <table aria-label="Stocks">
      <thead>
        <tr>
          <th scope="col">Symbol</th>
          <th scope="col">Name</th>
          <th scope="col">Price</th>
          <th scope="col">Change</th>
        </tr>
      </thead>
      <tbody>
        <For each={props.shown} by={(stock) => stock.symbol}>
          {(stock) => (
            <tr>
              <th scope="row" role="rowheader">
                {Reactive.map(stock, (now) => now.symbol)}
              </th>
              <td>{Reactive.map(stock, (now) => now.name)}</td>
              <td>{Reactive.map(stock, priceText)}</td>
              <td>{Reactive.map(stock, changeText)}</td>
            </tr>
          )}
        </For>
      </tbody>
    </table>
    <Show when={props.empty}>
      <p>No stocks match</p>
    </Show>
  </main>
))
