import { Layer } from "effect"
import "./styles.css"
import { Market } from "./server/Market.ts"
import { Ticker } from "./Ticker.tsx"
import { TickerStore } from "./TickerStore.ts"

export const Root = Ticker

export const layer = TickerStore.layer.pipe(Layer.provideMerge(Market.layer))
