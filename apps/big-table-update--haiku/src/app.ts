import { Layer } from "effect"
import "./styles.css"
import { Ticker } from "./Ticker.tsx"
import { Market } from "./server/Market.ts"
import { TickerStore, feeds } from "./TickerStore.ts"

export const Root = Ticker

export const layer = TickerStore.layer([feeds]).pipe(Layer.provide(Market.layer))
