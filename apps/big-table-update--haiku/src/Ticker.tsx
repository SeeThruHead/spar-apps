import { Effect, Schema, Stream } from "effect"
import {
  For,
  Reactive,
  Show,
  UiState,
  compose,
  withEffect,
  withEffectProps,
  withQuery,
  withStore,
  withUiState,
} from "spar"
import type { Listing } from "./server/Server.ts"
import { Server } from "./server/Server.ts"
import { ListingQuery } from "./ListingQuery.ts"
import { changeText, matchesOf, money } from "./stocks.ts"
import { TickerStore } from "./TickerStore.ts"

const isLoaded = (found: ReadonlyArray<Listing> | null): found is ReadonlyArray<Listing> =>
  found !== null

export const TickerPage = compose(
  withQuery("listing", ListingQuery, () => undefined),
  withStore(TickerStore, (store) => ({
    stocks: store.select.stocks,
    loaded: store.select.loaded,
    updateCount: store.select.updates,
  })),
  withUiState("filter", Schema.String, ""),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const shown = yield* Reactive.zip(props.stocks, props.filter)
      const matches = Reactive.map(shown, ([stocks, text]) => matchesOf(stocks, text))

      return {
        rows: Reactive.map(matches, (found) => found.rows),
        noneMatch: Reactive.map(matches, (found) => found.noneMatch),
        shownCount: Reactive.map(matches, (found) => String(found.rows.length)),
        status: Reactive.map(props.loaded, (ready) => (ready ? "Live" : "Loading stocks…")),
        updatesText: Reactive.map(props.updateCount, (count) => String(count)),
        onFilter: (typed: string) => UiState.set(props.filter, typed),
      }
    }),
  ),
  withEffect((props) =>
    Effect.gen(function* () {
      const store = yield* TickerStore
      const server = yield* Effect.service(Server)

      yield* props.listing.value.changes.pipe(
        Stream.filter(isLoaded),
        Stream.take(1),
        Stream.runForEach((listing) =>
          Effect.andThen(
            store.commands.loaded(listing),
            Stream.runForEach(server.prices, (update) => store.commands.priceUpdated(update)),
          ),
        ),
      )
    }),
  ),
)((props) => (
  <main class="ticker">
    <h1>Stock ticker</h1>
    <p>
      <span role="status" aria-label="Feed status">
        {props.status}
      </span>{" "}
      <span role="status" aria-label="Updates received">
        {props.updatesText}
      </span>{" "}
      <span role="status" aria-label="Rows shown">
        {props.shownCount}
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
        <For each={props.rows} by={(stock) => stock.symbol}>
          {(stock) => (
            <tr>
              <th role="rowheader" scope="row">
                {Reactive.map(stock, (now) => now.symbol)}
              </th>
              <td>{Reactive.map(stock, (now) => now.name)}</td>
              <td>{Reactive.map(stock, (now) => money(now.price))}</td>
              <td>{Reactive.map(stock, (now) => changeText(now.price - now.startPrice))}</td>
            </tr>
          )}
        </For>
      </tbody>
    </table>
    <Show when={props.noneMatch}>
      <p>No stocks match</p>
    </Show>
  </main>
))
