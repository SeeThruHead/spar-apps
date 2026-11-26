import { Effect, Schema } from "effect"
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
import { Market } from "./server/Market.ts"
import { Row, TickerStore } from "./TickerStore.ts"

const matching = (all: ReadonlyArray<Row>, typed: string): ReadonlyArray<Row> => {
  const wanted = typed.trim().toLowerCase()

  return wanted === ""
    ? all
    : all.filter(
        (row) =>
          row.symbol.toLowerCase().includes(wanted) || row.name.toLowerCase().includes(wanted),
      )
}

const money = (cents: number): string => (cents / 100).toFixed(2)

const changeOf = (cents: number): string => {
  const sign = cents > 0 ? "+" : cents < 0 ? "-" : ""

  return `${sign}${(Math.abs(cents) / 100).toFixed(2)}`
}

const runFeed = Effect.fnUntraced(function* () {
  const store = yield* TickerStore
  const market = yield* Market

  yield* store.tasks.load()

  return yield* market.feed((update) => store.commands.priceChanged(update))
})

export const Ticker = compose(
  withStore(TickerStore, (store) => ({
    status: Reactive.map(store.select.live, (live) => (live ? "Live" : "Loading stocks…")),
    updates: Reactive.map(store.select.updates, String),
    stocks: store.select.stocks,
  })),
  withUiState("filter", Schema.String, ""),
  withHandlers((props) => ({
    onFilter: (typed: string) => UiState.set(props.filter, typed),
  })),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const pair = yield* Reactive.zip(props.stocks, props.filter)
      const view = Reactive.map(pair, ([all, typed]) => {
        const rows = matching(all, typed)

        return { rows, none: all.length > 0 && rows.length === 0 }
      })

      return {
        shown: Reactive.map(view, (now) => now.rows),
        count: Reactive.map(view, (now) => String(now.rows.length)),
        none: Reactive.map(view, (now) => now.none),
      }
    }),
  ),
  withEffect(runFeed),
)((props) => (
  <main class="ticker">
    <h1>Stock ticker</h1>
    <p role="status" aria-label="Feed status">
      {props.status}
    </p>
    <p>
      Updates received{" "}
      <span role="status" aria-label="Updates received">
        {props.updates}
      </span>
    </p>
    <p>
      Rows shown{" "}
      <span role="status" aria-label="Rows shown">
        {props.count}
      </span>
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
          <th scope="col" role="columnheader">
            Symbol
          </th>
          <th scope="col" role="columnheader">
            Name
          </th>
          <th scope="col" role="columnheader">
            Price
          </th>
          <th scope="col" role="columnheader">
            Change
          </th>
        </tr>
      </thead>
      <tbody>
        <For each={props.shown} by={(row) => row.symbol}>
          {(row) => (
            <tr>
              <th scope="row" role="rowheader">
                {Reactive.map(row, (now) => now.symbol)}
              </th>
              <td>{Reactive.map(row, (now) => now.name)}</td>
              <td>{Reactive.map(row, (now) => money(now.priceCents))}</td>
              <td>{Reactive.map(row, (now) => changeOf(now.priceCents - now.startCents))}</td>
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
