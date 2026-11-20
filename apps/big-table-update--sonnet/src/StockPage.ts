import { Effect, pipe } from "effect"
import { Reactive, View } from "spar"
import { StockStore } from "./StockStore.ts"
import { StockPageView, StockRowView } from "./StockView.tsx"
import { changeOf, money } from "./stocks.ts"
import type { Stock } from "./stocks.ts"

export const StockPage = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* StockStore

    yield* store.commands.opened()

    return {
      status: store.select.status,
      updates: store.select.updates,
      count: store.select.count,
      none: store.select.none,
      onFilter: store.commands.filterChanged,
      rows: yield* pipe(
        store.select.visible,
        Reactive.mapBy(
          (stock: Stock) => stock.symbol,
          StockRowView,
          (stock, symbol) => ({
            symbol,
            name: Reactive.map(stock, (now) => now.name),
            price: Reactive.map(stock, (now) => money(now.price)),
            change: Reactive.map(stock, changeOf),
          }),
        ),
      ),
    }
  }),
)(StockPageView)
