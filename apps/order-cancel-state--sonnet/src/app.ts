import { Layer } from "effect"
import { OrderStore, cancel, follow } from "./OrderStore.ts"
import { OrderPage } from "./OrderPage.ts"
import { Server } from "./server/Server.ts"
import "./styles.css"

export const Root = OrderPage

export const layer = OrderStore.layer([follow, cancel]).pipe(Layer.provide(Server.layer))
