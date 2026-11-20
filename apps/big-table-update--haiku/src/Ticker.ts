import { Effect, Schema, pipe } from "effect"
import { Reactive, UiState, View } from "spar"
import { FeedStore } from "./FeedStore.ts"
import { Exchange } from "./server/Exchange.ts"
import { StockRowView } from "./StockRowView.tsx"
import { StocksQuery } from "./StocksQuery.ts"
import { TickerView } from "./TickerView.tsx"
import { formatChange, formatPrice, matching } from "./stocks.ts"
import type { Stock } from "./stocks.ts"

export const Ticker = View.connect(
  Effect.fnUntraced(function* () {
    const exchange = yield* Exchange
    const feed = yield* FeedStore
    const stocks = yield* StocksQuery.ask()
    const filter = yield* UiState.make("filter", Schema.String, "")

    yield* Effect.forkScoped(exchange.feed((move) => feed.commands.priceMoved(move)))

    const visible = yield* Reactive.zip(stocks.value, filter)
    const shown = Reactive.map(visible, ([listed, text]) => matching(listed ?? [], text))

    return {
      feedStatus: Reactive.map(stocks.status, (status) =>
        status === "loaded" ? "Live" : "Loading stocks…",
      ),
      updates: Reactive.map(feed.select.updates, String),
      rowsShown: Reactive.map(shown, (listed) => String(listed.length)),
      onFilter: (text: string) => UiState.set(filter, text),
      rows: yield* pipe(
        shown,
        Reactive.mapBy(
          (stock: Stock) => stock.symbol,
          StockRowView,
          (stock, symbol) => ({
            symbol,
            name: Reactive.map(stock, (now) => now.name),
            price: Reactive.map(stock, (now) => formatPrice(now.cents)),
            change: Reactive.map(stock, (now) => formatChange(now.cents - now.start)),
          }),
        ),
      ),
      noMatch: Reactive.map(visible, ([listed, text]) =>
        listed && matching(listed, text).length === 0 ? "No stocks match" : "",
      ),
    }
  }),
)(TickerView)
