import { Effect, Schema } from "effect"
import { For, Reactive, Show, UiState, compose, withEffect, withStore } from "spar"
import { TickerStore } from "./TickerStore.ts"
import { changeText, cents } from "./stocks.ts"

const withFilter = Effect.fnUntraced(function* () {
  const store = yield* TickerStore
  const filter = yield* UiState.make("filter", Schema.String, "")

  return {
    filter,
    onFilter: (typed: string) => [UiState.set(filter, typed), store.commands.filterChanged(typed)],
  }
})

export const Ticker = compose(
  withStore(TickerStore, (store) => ({
    status: store.select.status,
    updates: store.select.updates,
    count: store.select.count,
    shown: store.select.shown,
    noMatch: store.select.noMatch,
    opened: store.commands.opened(),
  })),
  withFilter,
  withEffect((props) => props.opened),
)((props) => (
  <section>
    <h1>Stock ticker</h1>
    <p>
      <span role="status" aria-label="Feed status">
        {props.status}
      </span>{" "}
      <span role="status" aria-label="Updates received">
        {props.updates}
      </span>{" "}
      <span role="status" aria-label="Rows shown">
        {props.count}
      </span>
    </p>
    <p>
      <label>
        Filter{" "}
        <input
          type="text"
          aria-label="Filter"
          value={props.filter}
          onInput={(event) => props.onFilter(event.currentTarget.value)}
        />
      </label>
    </p>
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
              <td>{Reactive.map(stock, (now) => cents(now.price))}</td>
              <td>{Reactive.map(stock, (now) => changeText(now.price - now.startPrice))}</td>
            </tr>
          )}
        </For>
      </tbody>
    </table>
    <Show when={props.noMatch}>
      <p>No stocks match</p>
    </Show>
  </section>
))
