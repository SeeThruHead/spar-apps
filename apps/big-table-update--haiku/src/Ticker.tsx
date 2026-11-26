import { Effect, Schema, Stream } from "effect"
import { AsyncResult } from "effect/reactivity"
import {
  For,
  Reactive,
  Show,
  UiState,
  compose,
  withEffect,
  withEffectProps,
  withHandlers,
  withQuery,
  withStore,
  withUiState,
} from "spar"
import { FeedStore } from "./FeedStore.ts"
import { StocksQuery } from "./StocksQuery.ts"
import { StockServer } from "./server/StockServer.ts"
import { changeOf, money, priced, visible } from "./stocks.ts"
import type { Table } from "./stocks.ts"

export const Ticker = compose(
  withQuery("stocks", StocksQuery, () => undefined),
  withUiState("filter", Schema.String, ""),
  withHandlers((props) => ({
    onFilter: (typed: string) => UiState.set(props.filter, typed),
  })),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const pair = yield* Reactive.zip(props.stocks.result, props.filter)
      const table = Reactive.map(
        pair,
        ([result, text]): Table =>
          AsyncResult.match(result, {
            onInitial: (): Table => ({ rows: [], loaded: false }),
            onFailure: (): Table => ({ rows: [], loaded: false }),
            onSuccess: ({ value }): Table => ({ rows: visible(value, text), loaded: true }),
          }),
      )

      return {
        feedStatus: Reactive.map(props.stocks.result, (result) =>
          AsyncResult.match(result, {
            onInitial: () => "Loading stocks…",
            onFailure: () => "The stocks could not be loaded",
            onSuccess: () => "Live",
          }),
        ),
        rows: Reactive.map(table, (now) => now.rows),
        rowCount: Reactive.map(table, (now) => String(now.rows.length)),
        noMatch: Reactive.map(table, (now) => now.loaded && now.rows.length === 0),
      }
    }),
  ),
  withEffect((props) =>
    Effect.asVoid(
      Effect.forkScoped(
        Effect.gen(function* () {
          const server = yield* StockServer
          const feed = yield* FeedStore

          yield* props.stocks.result.changes.pipe(
            Stream.filter((result) => AsyncResult.isSuccess(result)),
            Stream.take(1),
            Stream.runDrain,
          )
          yield* server.feed((update) =>
            Effect.andThen(
              StocksQuery.patch(undefined, (stocks) => priced(stocks, update)),
              feed.commands.received(),
            ),
          )
        }),
      ),
    ),
  ),
  withStore(FeedStore, (store) => ({ updates: store.select.updates })),
)((props) => (
  <main>
    <h1>Stock ticker</h1>
    <p>
      <span role="status" aria-label="Feed status">
        {props.feedStatus}
      </span>{" "}
      <span role="status" aria-label="Updates received">
        {props.updates}
      </span>{" "}
      <span role="status" aria-label="Rows shown">
        {props.rowCount}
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
          <th scope="col">Symbol</th>
          <th scope="col">Name</th>
          <th scope="col">Price</th>
          <th scope="col">Change</th>
        </tr>
      </thead>
      <tbody>
        <For each={props.rows} by={(stock) => stock.symbol}>
          {(stock) => (
            <tr>
              <th role="rowheader" scope="row">
                {Reactive.map(stock, (now) => now.symbol)}
              </th>
              <td>{Reactive.map(stock, (now) => now.name)}</td>
              <td>{Reactive.map(stock, (now) => money(now.price))}</td>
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
