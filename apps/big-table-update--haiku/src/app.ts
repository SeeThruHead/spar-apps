import { Layer } from "effect"
import { FeedStore } from "./FeedStore.ts"
import { StocksQuery } from "./StocksQuery.ts"
import { Ticker } from "./Ticker.ts"
import { Exchange } from "./server/Exchange.ts"
import { applyMove } from "./stocks.ts"
import "./styles.css"

export const Root = Ticker

export const layer = FeedStore.layer([
  StocksQuery.patchedBy(FeedStore.actions.priceMoved, () => undefined, (stocks, move) =>
    applyMove(stocks, move),
  ),
]).pipe(Layer.provideMerge(StocksQuery.live), Layer.provideMerge(Exchange.layer))
