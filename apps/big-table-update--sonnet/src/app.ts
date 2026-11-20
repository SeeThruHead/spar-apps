import "./styles.css"
import { Layer } from "effect"
import { Server } from "./server/Server.ts"
import { StockPage } from "./StockPage.ts"
import { StockStore, loadsAndFeeds } from "./StockStore.ts"

export const Root = StockPage

export const layer = StockStore.layer([loadsAndFeeds]).pipe(Layer.provide(Server.layer))
