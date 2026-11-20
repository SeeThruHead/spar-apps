import "./styles.css"
import { Layer } from "effect"
import { Server } from "./server/Server.ts"
import { runFeed, StockStore } from "./StockStore.ts"
import { Ticker } from "./Ticker.tsx"

export const Root = Ticker

export const layer = StockStore.layer([runFeed]).pipe(Layer.provide(Server.layer))
