import { Layer } from "effect"
import "./styles.css"
import { OrderPage } from "./OrderPage.ts"
import { OrderQuery } from "./OrderQuery.ts"
import { OrderStore, cancelOnServer, followStatus } from "./OrderStore.ts"
import { OrderServer } from "./server/OrderServer.ts"

export const Root = OrderPage

export const layer = Layer.mergeAll(
  Layer.provide(OrderStore.layer([followStatus, cancelOnServer]), OrderServer.layer),
  Layer.provide(OrderQuery.live, OrderServer.layer),
)
