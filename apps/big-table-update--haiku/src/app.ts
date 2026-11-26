import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import "./styles.css"
import { FeedStore } from "./FeedStore.ts"
import { StocksQuery } from "./StocksQuery.ts"
import { StockServer } from "./server/StockServer.ts"
import { Ticker } from "./Ticker.tsx"

export const Root = Ticker

export const layer = Layer.mergeAll(StocksQuery.live, FeedStore.layer).pipe(
  Layer.provideMerge(StockServer.layer),
  Layer.provide(SecureRandom.layerWebCrypto),
)
