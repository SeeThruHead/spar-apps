import { Layer } from "effect"
import { feed, StocksStore } from "./StocksStore.ts"
import { Server } from "./server/Server.ts"
import { Ticker } from "./Ticker.tsx"
import "./styles.css"

export const Root = Ticker

export const layer = StocksStore.layer([feed]).pipe(Layer.provide(Server.layer))
