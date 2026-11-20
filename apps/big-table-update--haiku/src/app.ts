import { Layer } from "effect"
import "./styles.css"
import { ListingQuery } from "./ListingQuery.ts"
import { Server } from "./server/Server.ts"
import { TickerStore } from "./TickerStore.ts"
import { TickerPage } from "./Ticker.tsx"

export const Root = TickerPage

export const layer = Layer.mergeAll(TickerStore.layer(), ListingQuery.live).pipe(
  Layer.provideMerge(Server.layer),
)
