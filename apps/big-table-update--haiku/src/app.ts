import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import "./styles.css"
import { StocksQuery } from "./StocksQuery.ts"
import { TickerStore } from "./TickerStore.ts"
import { Ticker } from "./Ticker.tsx"

export const Root = Ticker

export const layer = Layer.merge(TickerStore.layer, StocksQuery.live).pipe(
  Layer.provide(SecureRandom.layerWebCrypto),
)
