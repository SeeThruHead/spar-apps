import { Effect, Schema } from "effect"
import {
  For,
  Reactive,
  Show,
  UiState,
  compose,
  withEffect,
  withEffectProps,
  withStore,
  withUiState,
} from "spar"
import { changeText, matches, money } from "./domain.ts"
import type { Stock } from "./domain.ts"
import { StockStore } from "./StockStore.ts"

const withShown = withEffectProps(
  Effect.fnUntraced(function* (props: {
    readonly stocks: Reactive.Reactive<ReadonlyArray<Stock>>
    readonly filter: Reactive.Reactive<string>
    readonly loaded: Reactive.Reactive<boolean>
  }) {
    const pair = yield* Reactive.zip(props.stocks, props.filter)
    const shown = Reactive.map(pair, ([stocks, filter]) =>
      stocks.filter((stock) => matches(stock, filter)),
    )
    const count = Reactive.map(shown, (rows) => String(rows.length))
    const loadedPair = yield* Reactive.zip(props.loaded, shown)
    const none = Reactive.map(loadedPair, ([loaded, rows]) => loaded && rows.length === 0)

    return { shown, count, none }
  }),
)

export const Ticker = compose(
  withStore(StockStore, (store) => ({
    stocks: store.select.stocks,
    loaded: store.select.loaded,
    updates: Reactive.map(store.select.updates, String),
    status: Reactive.map(store.select.loaded, (loaded) => (loaded ? "Live" : "Loading stocks…")),
  })),
  withUiState("filter", Schema.String, ""),
  withShown,
  withEffect(() =>
    Effect.gen(function* () {
      const store = yield* StockStore
      yield* store.commands.opened()
    }),
  ),
)((props) => (
  <main class="ticker">
    <h1>Stock ticker</h1>
    <p>
      <output role="status" aria-label="Feed status">
        {props.status}
      </output>
    </p>
    <p>
      <output role="status" aria-label="Updates received">
        {props.updates}
      </output>
    </p>
    <p>
      <output role="status" aria-label="Rows shown">
        {props.count}
      </output>
    </p>
    <input
      type="text"
      aria-label="Filter"
      value={props.filter}
      onInput={(event) => UiState.set(props.filter, event.currentTarget.value)}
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
              <th scope="row">{Reactive.map(stock, (now) => now.symbol)}</th>
              <td>{Reactive.map(stock, (now) => now.name)}</td>
              <td>{Reactive.map(stock, (now) => money(now.price))}</td>
              <td>{Reactive.map(stock, changeText)}</td>
            </tr>
          )}
        </For>
      </tbody>
    </table>
    <Show when={props.none}>
      <p>No stocks match</p>
    </Show>
  </main>
))
