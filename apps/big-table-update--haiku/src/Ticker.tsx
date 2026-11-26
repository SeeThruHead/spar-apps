import { Effect, Option, Schedule, Schema, Stream } from "effect"
import {
  For,
  Reactive,
  Show,
  UiState,
  compose,
  withEffect,
  withEffectProps,
  withHandlers,
  withStore,
  withUiState,
} from "spar"
import { priceFeed } from "./server/market.ts"
import { StocksQuery } from "./StocksQuery.ts"
import { TickerStore } from "./TickerStore.ts"
import type { Stock } from "./stocks.ts"

const decimals = (cents: number): string => {
  const sign = cents < 0 ? "-" : ""
  const size = Math.abs(cents)
  return `${sign}${Math.floor(size / 100)}.${String(size % 100).padStart(2, "0")}`
}

const changeOf = (stock: Stock): string => {
  const diff = stock.price - stock.start
  if (diff === 0) return "0.00"
  return diff > 0 ? `+${decimals(diff)}` : decimals(diff)
}

const visibleOf = (all: ReadonlyArray<Stock>, text: string): ReadonlyArray<Stock> => {
  const needle = text.trim().toLowerCase()
  if (needle === "") return all
  return all.filter(
    (stock) =>
      stock.symbol.toLowerCase().includes(needle) || stock.name.toLowerCase().includes(needle),
  )
}

const withShown = withEffectProps(
  Effect.fnUntraced(function* (props: {
    readonly stocks: Reactive.Reactive<ReadonlyArray<Stock>>
    readonly filter: Reactive.Reactive<string>
  }) {
    const pairs = yield* Reactive.zip(props.stocks, props.filter)
    const shown = Reactive.map(pairs, ([all, text]) => visibleOf(all, text))

    return {
      shown,
      rowCount: Reactive.map(shown, (rows) => String(rows.length)),
      noMatch: Reactive.map(
        pairs,
        ([all, text]) => all.length > 0 && visibleOf(all, text).length === 0,
      ),
    }
  }),
)

export const Ticker = compose(
  withStore(TickerStore, (store) => ({
    stocks: store.select.stocks,
    received: store.select.received,
    status: Reactive.map(store.select.loaded, (ready) => (ready ? "Live" : "Loading stocks…")),
    onLoaded: store.commands.loaded,
    onPriced: store.commands.priced,
  })),
  withUiState("filter", Schema.String, ""),
  withHandlers((props) => ({
    onFilter: (typed: string) => UiState.set(props.filter, typed),
  })),
  withShown,
  withEffect((props) =>
    Effect.gen(function* () {
      yield* StocksQuery.ask()
      const found = yield* Effect.repeat(
        Effect.map(StocksQuery.read(), (stocks) => Option.fromNullishOr(stocks)),
        { until: Option.isSome, schedule: Schedule.spaced("10 millis") },
      )
      yield* Option.match(found, {
        onNone: () => Effect.void,
        onSome: (stocks) => props.onLoaded(stocks),
      })
      yield* Stream.runForEach(priceFeed(), (update) => props.onPriced(update))
    }),
  ),
)((props) => (
  <main class="ticker">
    <h1>Stock ticker</h1>
    <p>
      <output role="status" aria-label="Feed status">
        {props.status}
      </output>{" "}
      <output role="status" aria-label="Updates received">
        {props.received}
      </output>{" "}
      <output role="status" aria-label="Rows shown">
        {props.rowCount}
      </output>
    </p>
    <p>
      <input
        type="text"
        aria-label="Filter"
        value={props.filter}
        onInput={(event) => props.onFilter(event.currentTarget.value)}
      />
    </p>
    <table aria-label="Stocks">
      <thead>
        <tr>
          <th role="columnheader" scope="col">
            Symbol
          </th>
          <th role="columnheader" scope="col">
            Name
          </th>
          <th role="columnheader" scope="col">
            Price
          </th>
          <th role="columnheader" scope="col">
            Change
          </th>
        </tr>
      </thead>
      <tbody>
        <For each={props.shown} by={(stock) => stock.symbol}>
          {(stock) => (
            <tr>
              <th role="rowheader" scope="row">
                {Reactive.map(stock, (now) => now.symbol)}
              </th>
              <td>{Reactive.map(stock, (now) => now.name)}</td>
              <td>{Reactive.map(stock, (now) => decimals(now.price))}</td>
              <td>{Reactive.map(stock, (now) => changeOf(now))}</td>
            </tr>
          )}
        </For>
      </tbody>
    </table>
    <Show when={props.noMatch}>
      <p>No stocks match</p>
    </Show>
  </main>
))
